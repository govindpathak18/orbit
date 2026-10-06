// fetch conversations from the backend API

import api from "../utils/axios";

export const getConversations = async () => {
   const response = await api.get("/api/chat/get-conversations");
   return response.data;
};

// update the title of a conversation
export const updateConversation = async (conversationId, title) => {
   const response = await api.post("/api/chat/update-conversation", { conversationId, title});
   return response.data;
};

export const createConversation = async () => {
   const response = await api.post("/api/chat/create-conversation", {});
   return response.data;
};

export const deleteConversation = async (conversationId) => {
   const response = await api.delete(`/api/chat/delete-conversation/${conversationId}`);
   return response.data;
};