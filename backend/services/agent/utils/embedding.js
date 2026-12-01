import "dotenv/config";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

class ValidatingGoogleGenerativeAIEmbeddings extends GoogleGenerativeAIEmbeddings {
    async _embedDocumentsContent(documents) {
        const vectors = [];

        for (let start = 0; start < documents.length; start += this.maxBatchSize) {
            const batch = documents.slice(start, start + this.maxBatchSize);
            const response = await this.client.batchEmbedContents({
                requests: batch.map((document) => this._convertToContent(document))
            });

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