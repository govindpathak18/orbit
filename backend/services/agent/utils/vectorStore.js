import { QdrantVectorStore } from "@langchain/qdrant";
import { embeddings } from "./embedding.js"; // embeeding model

// creating the vectorDB using qdrant vector store and langchain

const qdrantConfig = (collectionName) => ({
    url: getQdrantUrl(),
    apiKey: process.env.QDRANT_API_KEY,
    collectionName
});

const getQdrantUrl = () => {
    if (!process.env.QDRANT_URL) {
        throw new Error("QDRANT_URL is not configured");
    }

    return process.env.QDRANT_URL;
};

export const createVectorStore = async(collectionName,docs)=>{
    return await QdrantVectorStore.fromDocuments(
        docs,
        embeddings,
        qdrantConfig(collectionName)
    );
};

// reconnect to an already-populated collection (e.g. for a multi-turn
// follow-up question) without re-parsing/re-embedding the source document
export const getExistingVectorStore = async(collectionName)=>{
    return await QdrantVectorStore.fromExistingCollection(
        embeddings,
        qdrantConfig(collectionName)
    );
};

// fromExistingCollection silently creates an empty collection instead of
// throwing when one doesn't exist, so callers must check this first
export const collectionExists = async(collectionName)=>{
    const store = new QdrantVectorStore(embeddings, qdrantConfig(collectionName));
    const { collections } = await store.client.getCollections();
    return collections.some((c) => c.name === collectionName);
};

// Remove the existing collection before re-embedding a replacement PDF.
export const deleteCollectionIfExists = async(collectionName)=>{
    const store = new QdrantVectorStore(embeddings, qdrantConfig(collectionName));
    const { collections } = await store.client.getCollections();

    if (collections.some((collection) => collection.name === collectionName)) {
        await store.client.deleteCollection(collectionName);
    }
};
