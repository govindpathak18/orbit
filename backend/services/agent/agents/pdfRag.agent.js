// for creating a RAG (Retrieval-Augmented Generation) agent
// that can process PDF files and answer questions based on the content of the uploaded PDF.
// supports multi-turn follow-up questions about the same PDF within a
// conversation: the first upload embeds the PDF into a Qdrant collection
// keyed by conversationId and remembers it in Redis, so later turns don't
// need the file re-attached -- they just reconnect to the same collection.

import fs from "fs";
import { PDFParse } from "pdf-parse";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import {
  createVectorStore,
  getExistingVectorStore,
  collectionExists,
  deleteCollectionIfExists
} from "../utils/vectorStore.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getModel } from "../utils/model.js";
import redis from "../../../shared/redis/redis.js";

// how long a conversation's active-PDF pointer survives without being reused
const POINTER_TTL_SECONDS = 60 * 60 * 24; // 24h

const NO_PDF_MESSAGE = "Please attach a PDF file to ask questions about it.";

const getQdrantEndpoint = () => {
  try {
    const url = new URL(process.env.QDRANT_URL);
    return `${url.protocol}//${url.host}`;
  } catch {
    return "invalid or missing QDRANT_URL";
  }
};

const getErrorDetails = (error) => {
  const details = [];
  let current = error;

  while (current && details.length < 4) {
    details.push({
      message: current.message || String(current),
      code: current.code,
    });
    current = current.cause;
  }

  return details;
};

export const pdfRagAgent = async (state) => {

  const collectionName = `pdf-${state.conversationId}`;
  const pointerKey = `pdf-context:${state.conversationId}`;

  // the "PDF Q&A" tab can be selected with an image attached by mistake --
  // the router trusts the explicit tab choice before ever checking file type
  if (state.file && state.file.mimetype !== "application/pdf") {
    return {
      ...state,
      response: "Please attach a PDF file (not an image) to ask questions about it.",
    };
  }

  let stage = "initialization";

  try {
    let vectorStore;

    if (state.file) {
      stage = "PDF parsing";
      // get the buffer of the file/pdf uploaded by the user
      const buffer = fs.readFileSync(state.file.path);

      // parse the PDF file to extract text content
      const pdf = new PDFParse({ data: buffer });
      let text;
      try {
        const result = await pdf.getText();
        text = result.text;
      } finally {
        await pdf.destroy();
      }

      if (!text?.trim()) {
        return {
          ...state,
          response: "I couldn't extract selectable text from this PDF. Please use a text-based PDF or OCR it first.",
        };
      }

      // ** create chunks of text from the extracted text using RecursiveCharacterTextSplitter from langchain
      const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,
        chunkOverlap: 200 // to avoid losing context between chunks
      });

      // create documents of the chunks
      stage = "PDF chunking";
      const docs = await splitter.createDocuments([text]); // array of chunks

      // Replace the previous PDF only after confirming this upload has text.
      stage = "Qdrant indexing";
      if (!process.env.GOOGLE_API_KEY) {
        throw new Error("GOOGLE_API_KEY is not configured for PDF embeddings");
      }
      if (!process.env.QDRANT_URL) {
        throw new Error("QDRANT_URL is not configured");
      }
      stage = "Checking Qdrant connection";
      await deleteCollectionIfExists(collectionName);

      // ** store the documents in a vector store (Qdrant) for similarity search
      stage = "Embedding and indexing PDF";
      vectorStore = await createVectorStore(collectionName, docs); // automatically creates the collection if it doesn't exist

      // only remember this PDF once it's actually been embedded successfully
      await redis.set(
        pointerKey,
        JSON.stringify({ collectionName, fileName: state.file.originalname }),
        "EX",
        POINTER_TTL_SECONDS
      );
    } else {
      // no file this turn -- try to resume a previously uploaded PDF for this conversation
      stage = "Loading saved PDF index";
      const pointerRaw = await redis.get(pointerKey);

      if (!pointerRaw) {
        return {
          ...state,
          response: NO_PDF_MESSAGE,
        };
      }

      const pointer = JSON.parse(pointerRaw);

      // fromExistingCollection silently creates an empty collection instead
      // of throwing when one is gone (e.g. Qdrant free-tier auto-expiry),
      // so check first rather than let it answer from zero context
      const exists = await collectionExists(pointer.collectionName);

      if (!exists) {
        await redis.del(pointerKey);
        return {
          ...state,
          response: NO_PDF_MESSAGE,
        };
      }

      vectorStore = await getExistingVectorStore(pointer.collectionName);

      // keep this conversation's PDF context warm while it's actively being used
      await redis.expire(pointerKey, POINTER_TTL_SECONDS);
    }

    // perform similarity search on the vector store to find relevant documents based on the user's prompt
    stage = "Searching the PDF index";
    const relevantDocs = await vectorStore.similaritySearch(
      state.prompt,
      5 // retrieve top 5 relevant documents
    );

    // create a context string from the relevant documents to provide to the LLM
    const context = relevantDocs
      .map(doc => doc.pageContent)
      .join("\n\n");

    const llm = getModel("pdf-rag");

    const messages = [
      new SystemMessage(`

You are orbit PDF Assistant.

Rules:

- Answer ONLY from the uploaded PDF.

- Never make up information.

- If the answer is not present in the PDF, reply:

"I couldn't find this information in the uploaded PDF."

- Use Markdown formatting.

`),

      new HumanMessage(`
Context:

${context}

Question:

${state.prompt}

`)
    ];

    // invoke the llm with the context and the user's prompt to generate a response
    stage = "Generating the answer";
    if (!process.env.GROQ_API_KEY) {
      throw new Error("GROQ_API_KEY is not configured for PDF answers");
    }
    const response = await llm.invoke(messages);

    return {
      ...state,
      response: response.content
    };

  } catch (error) {
    const errorMessage = error.message || String(error);
    const quotaExceeded =
      errorMessage.includes("429") ||
      errorMessage.includes("RESOURCE_EXHAUSTED");

    console.error("PDF RAG failed:", {
      stage,
      qdrantEndpoint: getQdrantEndpoint(),
      errors: getErrorDetails(error),
    });
    return {
      ...state,
      response: quotaExceeded
        ? "Google's PDF embedding quota is temporarily exceeded. Please wait a minute and try again, or enable billing/increase the Gemini API quota."
        : `PDF Q&A failed during ${stage.toLowerCase()}. Check the orbit-agent logs for the cause, then try again.`,
    };
  } finally {
    // clean up the temp uploaded file -- nothing to clean up on the reuse path
    if (state.file) {
      try {
        fs.unlinkSync(state.file.path);
      } catch (err) {
        console.error("PDF RAG temp file cleanup error:", err.message || err);
      }
    }
  }
};
