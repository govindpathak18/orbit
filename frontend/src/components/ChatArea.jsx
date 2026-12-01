// The main chat area where the user can see the conversation and input messages

import { useEffect, useRef, useState } from "react";
import AIBanner from "./AiBanner";
import ChatInput from "./ChatInput";
// import MessageBubble from "./MessageBubble";
import MessageList from "./MessageList";
import Navbar from "./Navbar";


function ChatArea() {
  const [composerVisible, setComposerVisible] = useState(true);
  const [composerHeight, setComposerHeight] = useState(230);
  const [composerMaxHeight, setComposerMaxHeight] = useState(160);
  const [isResizingComposer, setIsResizingComposer] = useState(false);
  const composerResizeRef = useRef(null);
  const chatAreaRef = useRef(null);
  const [banner,setBanner]=useState({
    open:false,
    title:"",
    message:""
});

  useEffect(() => {
    const updateComposerMaxHeight = () => {
      const areaHeight = chatAreaRef.current?.parentElement?.clientHeight || window.innerHeight;
      const maxHeight = Math.max(160, Math.round(areaHeight * 0.7));

      setComposerMaxHeight(maxHeight);
      setComposerHeight((height) => Math.min(height, maxHeight));
    };

    updateComposerMaxHeight();
    window.addEventListener("resize", updateComposerMaxHeight);
    return () => window.removeEventListener("resize", updateComposerMaxHeight);
  }, []);

  return (
    <div className="flex-1 flex flex-col min-w-0">

      <Navbar
        composerVisible={composerVisible}
        onToggleComposer={() => setComposerVisible((visible) => !visible)}
      />

      <MessageList />
      <AIBanner

   open={banner.open}

   title={banner.title}

   message={banner.message}

   onClose={()=>

      setBanner({
         ...banner,
         open:false
      })

   }

/>

      <div
        ref={chatAreaRef}
        className={`shrink-0 flex flex-col ${composerVisible ? "" : "hidden"}`}
        style={{ height: `${composerHeight}px` }}
      >
        <div
          role="separator"
          tabIndex={0}
          aria-label="Resize message composer"
          aria-orientation="horizontal"
          aria-valuenow={composerHeight}
          aria-valuemin={160}
          aria-valuemax={composerMaxHeight}
          onPointerDown={(event) => {
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            composerResizeRef.current = {
              startY: event.clientY,
              startHeight: composerHeight,
            };
            setIsResizingComposer(true);
          }}
          onPointerMove={(event) => {
            if (!composerResizeRef.current) return;

            const nextHeight = composerResizeRef.current.startHeight
              + composerResizeRef.current.startY
              - event.clientY;

            setComposerHeight(Math.min(composerMaxHeight, Math.max(160, nextHeight)));
          }}
          onPointerUp={() => {
            composerResizeRef.current = null;
            setIsResizingComposer(false);
          }}
          onPointerCancel={() => {
            composerResizeRef.current = null;
            setIsResizingComposer(false);
          }}
          onKeyDown={(event) => {
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();

            const adjustment = event.key === "ArrowUp" ? 16 : -16;
            setComposerHeight((height) => Math.min(composerMaxHeight, Math.max(160, height + adjustment)));
          }}
          className={`h-2 shrink-0 cursor-row-resize touch-none flex items-center justify-center
            ${isResizingComposer ? "bg-indigo-500/20" : "hover:bg-white/[0.04]"}`}
        >
          <span className={`h-1 w-10 rounded-full ${isResizingComposer ? "bg-indigo-400" : "bg-slate-600"}`} />
        </div>
        <div className="min-h-0 flex-1">
          <ChatInput setBanner={setBanner} />
        </div>
      </div>

    </div>
  );
}

export default ChatArea;