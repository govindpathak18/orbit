import { ChevronDown, ChevronUp, MessageSquare } from "lucide-react";
import { useSelector } from "react-redux";

export default function Navbar({ composerVisible, onToggleComposer }) {
  const { selectedConversation } = useSelector(state => state.conversation);
  const { messages } = useSelector(state => state.message);
  return (
    <div className="h-14 flex items-center justify-between px-5 border-b border-white/[0.06] surface">
      {/* Replaced explicit hex background with `surface` (theme variable) */}

      {/* Left — chat title */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
          <MessageSquare size={13} className="text-indigo-400" />
        </div>
        <h2 className="text-[14px] font-semibold text-slate-100 tracking-tight">
          {selectedConversation?.title}
        </h2>
        <span className="text-[10px] font-medium text-slate-600 bg-white/[0.04] border border-white/[0.06] px-2 py-0.5 rounded-full">
          {messages.length} Messages
        </span>
      </div>

      {/* Right — actions */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleComposer}
          aria-expanded={composerVisible}
          aria-label={composerVisible ? "Hide message composer" : "Show message composer"}
          title={composerVisible ? "Hide message composer" : "Show message composer"}
          className="inline-flex items-center gap-2 rounded-xl bg-white/[0.04] border border-white/[0.08] px-3 py-2 text-slate-400 hover:text-slate-200 transition-colors duration-150"
        >
          {composerVisible ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          <span className="text-[12px]">{composerVisible ? "Hide input" : "Show input"}</span>
        </button>
      </div>

    </div>
  );
}