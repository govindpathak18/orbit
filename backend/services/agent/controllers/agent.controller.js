import redis from "../../../shared/redis/redis.js";
import { graph } from "../grpah/supervisor.graph.js";
import { addMessage } from "../utils/memory.js";
import axios from "axios"

const chatServiceUrl = process.env.CHAT_SERVICE_URL || process.env.CHAT_SERVICE;

export const chat = async (req, res, next) => {
  const controller = new AbortController();
  const abortOnDisconnect = () => controller.abort();
  const abortIfResponseClosed = () => {
    if (!res.writableEnded) {
      controller.abort();
    }
  };

  try {
    req.once("aborted", abortOnDisconnect);
    res.once("close", abortIfResponseClosed);

    // get user prompt
    const {
      prompt,
      conversationId,
      agent
    } = req.body;


    // add a new message(prompt)
    await addMessage(
      conversationId,
      "user",
      prompt
    );
    if (controller.signal.aborted) return;

    // calls save-message route to save the message(prompt)
    await axios.post(`${chatServiceUrl}/api/chat/save-message`, {
      conversationId,
      role: "user",
      content: prompt
    }, { signal: controller.signal });
    if (controller.signal.aborted) return;


    // invoke grpah
    const result = await graph.invoke({
      prompt,
      conversationId,
      userId: req.headers["x-user-id"],
      agent,
      file: req.file
    }, { signal: controller.signal });
    if (controller.signal.aborted) return;


    // adds the ai response(result) message
    await addMessage(
      conversationId,
      "assistant",
      result.response
    );

    //saves the result message
    await axios.post(
      `${chatServiceUrl}/api/chat/save-message`,
      {
        conversationId,
        role: "assistant",
        content: result.response,
        images: result.images,
        artifacts: result.artifacts || []
      },
      { signal: controller.signal }
    )


    return res.json({
      success: true,
      answer: result.response,
      images: result.images,
      artifacts: result.artifacts || []
    });

  } catch (error) {
    if (controller.signal.aborted) return;
    // pass the error to the global error handler
    next(error)
  } finally {
    req.off("aborted", abortOnDisconnect);
    res.off("close", abortIfResponseClosed);
  }

}