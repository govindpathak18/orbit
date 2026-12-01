import api from "../utils/axios";


export const sendPrompt =async(payload, signal)=>{
  //data === formdata(conversationId,prompt,agent,file)
 const { data } = await api.post( "/api/agent/chat",payload, { signal });
 // console.log(data)
 return data;
};

export const exportConversationPdf = async (conversationId, title) => {
  const { data } = await api.post("/api/agent/export-pdf", {
    conversationId,
    title
  });

  return data;

};