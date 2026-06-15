import React, { useState, useEffect, useRef } from "react";
import { collection, addDoc, getDocs, doc, setDoc } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { useFirebase } from "./FirebaseProvider";
import { MessageSquare, Send, Brain, ShieldAlert, Cpu, RefreshCw, Sparkles, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import Markdown from "react-markdown";

export const AgentReviewChat: React.FC = () => {
  const { user, profile } = useFirebase();
  const [messages, setMessages] = useState<any[]>([
    {
      role: "assistant",
      text: "Welcome to ShipSafe AI. Paste your database rules, code extracts, or env config here. I will evaluate potential risk exposure, hidden mock files, or authorization holes.",
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [currentMode, setCurrentMode] = useState<"fast" | "pro">("fast"); // fast = lite, pro = high reasoning
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to bottom whenever messages list grows
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessageToGemini = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    const userMessageText = inputText;
    setInputText("");
    
    // Append user message immediately
    const updatedMessages = [
      ...messages,
      { role: "user", text: userMessageText, timestamp: new Date().toLocaleTimeString() }
    ];
    setMessages(updatedMessages);
    setLoading(true);

    // Pick correct model name
    const modelName = currentMode === "fast" ? "gemini-3.1-flash-lite" : "gemini-3.1-pro-preview";
    const systemInstruction = "You are ShipSafe AI, the world's most rigorous vibe-coding deployment safety auditor. " +
      "Analyze the user's software architecture, Firestore rules, API configurations, or agent files. " +
      "Identify security traps, mock integrations, RLS logic gaps, and branch rollback flaws. " +
      "Provide complete, clean, production-ready code remedies directly. Be concise, objective, and authoritative.";

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map(m => ({ role: m.role, text: m.text })),
          model: modelName,
          systemInstruction,
        }),
      });

      const data = await response.json();
      
      if (response.ok && data.text) {
        const finalMessages = [
          ...updatedMessages,
          { role: "assistant", text: data.text, timestamp: new Date().toLocaleTimeString() }
        ];
        setMessages(finalMessages);

        // Keep a snapshot inside Firestore if user is active
        if (user) {
          try {
            const chatsRef = collection(db, "users", user.uid, "chats");
            await addDoc(chatsRef, {
              title: userMessageText.substring(0, 40) + "...",
              messages: finalMessages,
              modelUsed: modelName,
              createdAt: new Date().toISOString()
            });
          } catch (dbErr) {
            handleFirestoreError(dbErr, OperationType.WRITE, `users/${user.uid}/chats`);
          }
        }
      } else {
        const errMsg = data.error || "Gemini endpoint rejected the payload.";
        setMessages([
          ...updatedMessages,
          { role: "assistant", text: `⚠️ Error resolved from LLM: ${errMsg}`, timestamp: new Date().toLocaleTimeString() }
        ]);
      }
    } catch (err: any) {
      console.error("Chat dispatch exception:", err);
      setMessages([
        ...updatedMessages,
        { role: "assistant", text: `❌ Backend Dispatch Failure. Make sure your GEMINI_API_KEY is configured under Settings > Secrets.`, timestamp: new Date().toLocaleTimeString() }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        text: "Session cleared. What code extracts or RLS schema should we inspect next?",
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6 px-4" id="agent-review-messenger">
      <div className="bg-zinc-900/40 backdrop-blur-md rounded-2xl border border-zinc-850 overflow-hidden flex flex-col h-[600px]">
        
        {/* TOP COMPONENT HEADER */}
        <div className="bg-zinc-950 px-6 py-4 border-b border-zinc-850 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/10">
              <MessageSquare className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-sm font-sans font-medium text-zinc-100">Live Agent Guardian Chat</h3>
              <p className="text-[10px] text-zinc-500 uppercase font-mono">Verify logic with Gemini models</p>
            </div>
          </div>

          {/* Core toggle between low-latency and advanced reasoning controls */}
          <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800">
            <button
              id="chat-toggle-fast"
              onClick={() => setCurrentMode("fast")}
              className={`px-3 py-1.5 rounded-md text-[10px] font-mono uppercase flex items-center gap-1 transition-colors cursor-pointer ${
                currentMode === "fast"
                  ? "bg-emerald-500/10 text-emerald-400 font-semibold"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              Low-Latency
            </button>
            <button
              id="chat-toggle-pro"
              onClick={() => setCurrentMode("pro")}
              className={`px-3 py-1.5 rounded-md text-[10px] font-mono uppercase flex items-center gap-1 transition-colors cursor-pointer ${
                currentMode === "pro"
                  ? "bg-amber-500/10 text-amber-500 font-semibold"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Brain className="w-3.5 h-3.5" />
              Deep Thinking
            </button>
          </div>
        </div>

        {/* ACTIVE OPTION NOTICE BROWSER */}
        <div className="bg-zinc-950/20 px-6 py-2 border-b border-zinc-900 flex justify-between items-center text-[10px] font-mono">
          {currentMode === "fast" ? (
            <span className="text-emerald-400/80 flex items-center gap-1">
              🚀 Running <b>gemini-3.1-flash-lite</b> for direct, low-latency code answers.
            </span>
          ) : (
            <span className="text-amber-500/90 flex items-center gap-1">
              🧠 running <b>gemini-3.1-pro-preview</b> with ThinkingLevel.HIGH enabled (Deep Security Review).
            </span>
          )}
          <button onClick={clearChat} className="text-zinc-600 hover:text-zinc-400 transition-colors cursor-pointer">
            Reset Chat
          </button>
        </div>

        {/* CHAT THREAD PORTAL */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-zinc-950/40">
          {messages.map((msg, index) => {
            const isAI = msg.role === "assistant";
            return (
              <div
                key={index}
                className={`flex gap-3 max-w-[85%] ${isAI ? "self-start" : "self-end ml-auto flex-row-reverse"}`}
              >
                {/* Visual sender icon */}
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border uppercase text-[10px] font-mono font-bold ${
                  isAI 
                    ? "bg-zinc-900 border-emerald-500/15 text-emerald-400 font-semibold"
                    : "bg-zinc-800 border-zinc-750 text-zinc-300"
                }`}>
                  {isAI ? "S" : "U"}
                </div>

                <div className="space-y-1">
                  <div className={`p-4 rounded-xl text-xs md:text-sm leading-relaxed ${
                    isAI 
                      ? "bg-zinc-900/60 border border-zinc-900 text-zinc-300 markdown-body" 
                      : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-200"
                  }`}>
                    {isAI ? (
                      <Markdown>{msg.text}</Markdown>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    )}
                  </div>
                  <span className="block text-[8px] font-mono text-zinc-600 text-right uppercase">
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}
          {loading && (
            <div className="flex gap-3 max-w-[80%] self-start items-center">
              <div className="w-7 h-7 rounded-full bg-zinc-900 border border-zinc-850 flex items-center justify-center">
                <Loader2 className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
              </div>
              <span className="text-[10px] font-mono text-zinc-500 animate-pulse">
                {currentMode === "pro" ? "Evaluating systems with deep reasoning..." : "Consulting ShipSafe KB..."}
              </span>
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        {/* CHAT INPUT AREA */}
        <form onSubmit={sendMessageToGemini} className="bg-zinc-950 p-4 border-t border-zinc-850 flex items-center gap-3">
          <input
            id="chat-message-input"
            type="text"
            placeholder={
              currentMode === "pro" 
                ? "Paste your code blocks or ask complex cloud threat audits..." 
                : "Ask immediate launch checks or general guardrail tips..."
            }
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={loading}
            className="flex-1 bg-zinc-900 text-zinc-100 placeholder-zinc-650 rounded-lg px-4 py-3 text-xs md:text-sm border border-zinc-805/40 focus:outline-none focus:border-emerald-500/40 transition-colors"
          />
          <button
            id="submit-chat-btn"
            type="submit"
            disabled={loading || !inputText.trim()}
            className="bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 disabled:bg-zinc-800 disabled:text-zinc-650 text-zinc-950 p-3 rounded-lg transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
};
