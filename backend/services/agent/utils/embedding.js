import "dotenv/config";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const getRetryDelay = (error) => {
    const message = error.message || "";
    const retryDelayMatch = message.match(/retry in (\d+(?:\.\d+)?)s/i);

    return retryDelayMatch
        ? Math.ceil(Number(retryDelayMatch[1]) * 1000)
        : 31_000;
};

class ValidatingGoogleGenerativeAIEmbeddings extends GoogleGenerativeAIEmbeddings {
    constructor(fields) {
        super(fields);
        this.maxBatchSize = 32;
    }

    async _embedDocumentsContent(documents) {
        const vectors = [];

        for (let start = 0; start < documents.length; start += this.maxBatchSize) {
            const batch = documents.slice(start, start + this.maxBatchSize);
            let response;
            let retries = 0;

            while (!response) {
                try {
                    response = await this.client.batchEmbedContents({
                        requests: batch.map((document) => this._convertToContent(document))
                    });
                } catch (error) {
                    const message = error.message || "";
                    const isRateLimit =
                        message.includes("429") ||
                        message.includes("RESOURCE_EXHAUSTED");

                    if (!isRateLimit || retries >= 3) {
                        throw error;
                    }

                    retries += 1;
                    const retryDelay = getRetryDelay(error);
                    console.warn(`Google embeddings rate limited; retrying in ${Math.ceil(retryDelay / 1000)} seconds (attempt ${retries}/3).`);
                    await sleep(retryDelay);
                }
            }

            if (!Array.isArray(response.embeddings) || response.embeddings.length !== batch.length) {
                throw new Error("Google embeddings returned an unexpected number of vectors");
            }

            for (const [index, embedding] of response.embeddings.entries()) {
                if (!Array.isArray(embedding.values) || embedding.values.length === 0) {
                    throw new Error(`Google embeddings returned an empty vector for document ${start + index + 1}`);
                }

                vectors.push(embedding.values);
            }
        }

        return vectors;
    }
}

// embeddings model
export const embeddings = new ValidatingGoogleGenerativeAIEmbeddings({
    apiKey: process.env.GOOGLE_API_KEY,
    model: "gemini-embedding-001"
});