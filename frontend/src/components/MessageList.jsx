// This component reads
//  messages from the Redux store and displays them in a scrollable list.
//  It also shows a loading indicator when messages are being fetched or generated.
//  The component automatically scrolls to the bottom when new messages are added or when the loading state changes.:
// selectedConversation

// Then it maps over messages and renders one MessageBubble per message.

import MessageBubble from "./MessageBubble";

import { useDispatch, useSelector } from "react-redux";
import { getMessages } from "../features/message.api";
import { setArtifacts, setMessages } from "../redux/messageSlice";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";


// NeuralPulse component for the pulsing animation -> loading animation
function NeuralPulse() {
  return (
    <div className="relative w-9 h-9 flex items-center justify-center shrink-0">
      {[0, 0.45, 0.9].map((delay, i) => (

        <motion.span
          key={i}
          className="absolute inset-0 rounded-full border border-cyan-400/30"
          initial={{ scale: 0.3, opacity: 0.55 }}
          animate={{ scale: 1.7, opacity: 0 }}
          transition={{ duration: 1.8, repeat: Infinity, delay, ease: "easeOut", }}
        />
      ))}

      <motion.span
        className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-cyan-300 to-violet-400"
        style={{ boxShadow: "0 0 14px rgba(125,211,252,0.55)" }}
        animate={{ scale: [1, 1.25, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

// texts while loading
const THINKING_LABELS = ["Thinking", "Analyzing", "Reasoning", "Generating"];

// GeneratingIndicator component for the loading indicator with animated text
function GeneratingIndicator() {
  const [labelIndex, setLabelIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setLabelIndex((prev) => (prev + 1) % THINKING_LABELS.length);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  const label = THINKING_LABELS[labelIndex];

  return (
    <div className="flex items-center gap-3 max-w-[72%] py-1">
      <NeuralPulse />
      <div className="flex overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={label}
            className="flex"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {label.split("").map((ch, i) => (
              <motion.span
                key={i}
                className="text-[13px] font-medium tracking-wide text-slate-400"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.07, }}
              >
                {ch}
              </motion.span>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// ______________________________________________________________________________


export default function MessageList() {

  // for auto scroll
  const bottomRef = useRef(null);

  const { messages, isLoading } = useSelector(state => state.message);

  const { selectedConversation } = useSelector(state => state.conversation);

  const dispatch = useDispatch();

  // auto scroll to bottom when messages change or loading state changes
  useEffect(() => {
    requestAnimationFrame(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    });
  }, [messages.length, isLoading]);

  // fetch messages when selected conversation changes
  useEffect(() => {
    if (!selectedConversation || selectedConversation.title === "New Chat") return;

    const get = async () => {
      try {
        const data = await getMessages(selectedConversation._id);
        dispatch(setMessages(data));
        const latestArtifactMessage = [...data]
          .reverse()
          .find(msg => msg.artifacts && msg.artifacts.length > 0);

        if (latestArtifactMessage) {
          dispatch(
            setArtifacts(latestArtifactMessage.artifacts)
          );
        }
      } catch (error) {
        console.error("Failed to load messages:", error);
        dispatch(setMessages([]));
      }
    };
    get();
  }, [selectedConversation?._id]);

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {messages.length === 0 && !isLoading ? (
        <div className="h-full flex flex-col items-center justify-center gap-4 text-center">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[20px] font-semibold text-slate-200 tracking-tight">orbit</h1>
            <h3 className="text-[15px] font-semibold text-slate-400 tracking-tight">How can I assist you?</h3>
            <p className="text-[13px] text-slate-600 max-w-[260px] leading-relaxed">Ask me anything — code, ideas, explanations, or just a quick question.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 mt-1">
            {["Write a Netflix clone", "Explain Javascript", "Build a dashboard"].map((s) => (
              <button
                key={s}
                className="text-[12px] text-slate-400 bg-white/[0.04] border border-white/[0.07] px-3.5 py-1.5 rounded-lg hover:bg-white/[0.08] hover:text-slate-200 transition-colors duration-150 cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 max-w-[300px] leading-relaxed">
            Tip: press the “New Chat” button or select an existing conversation to begin.
          </p>
        </div>
      ) : (
        <>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              <MessageBubble role={msg.role} content={msg.content} images={msg?.images || []} file={msg?.file} />
            </motion.div>
          ))}

          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <GeneratingIndicator />
            </motion.div>
          )}

        </>
      )}
      <div ref={bottomRef} />
    </div>
  );
}