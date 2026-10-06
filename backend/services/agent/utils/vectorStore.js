import { QdrantVectorStore } from "@langchain/qdrant";
import { embeddings } from "./embedding.js"; // embeeding model

// creating the vectorDB using qdrant vector store and langchain

const qdrantConfig = (collectionName) => ({
    url: process.env.QDRANT_URL,
    apiKey: process.env.QDRANT_API_KEY,
    collectionName
});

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

// best-effort cleanup before re-embedding a new file into a collection name
// that may already exist (fromDocuments only creates-if-missing, it never
// overwrites, so re-uploads would otherwise mix old and new document chunks)
export const deleteCollectionIfExists = async(collectionName)=>{
    try {
        const store = new QdrantVectorStore(embeddings, qdrantConfig(collectionName));
        await store.client.deleteCollection(collectionName);
    } catch (err) {
        console.error("Qdrant collection cleanup error:", err.message || err);
    }
};
