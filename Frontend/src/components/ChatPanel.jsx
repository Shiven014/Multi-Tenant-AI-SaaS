import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion, AnimatePresence } from "framer-motion";
import {
    Send,
    Sparkles,
    Zap,
    Copy,
    Check,
    ChevronDown,
    ChevronUp,
    Menu,
    BookOpen,
    Loader2,
} from "lucide-react";
import { toast } from "sonner";
import axiosClient from "../api/axiosClient";

const STARTER_PROMPTS = [
    "Summarize these docs",
    "Key policies & rules",
    "Dates & action items",
];

function MessageBubble({ msg }) {
    const [showSources, setShowSources] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(msg.content);
        setCopied(true);
        toast.success("Copied to clipboard");
        setTimeout(() => setCopied(false), 1800);
    };

    if (msg.role === "user") {
        return (
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-end"
            >
                <div className="max-w-[82%] rounded-2xl rounded-tr-sm px-4 py-2.5 bg-indigo-600 text-white text-sm shadow-sm">
                    {msg.content}
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-3"
        >
            <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center shrink-0 mt-0.5 text-indigo-600 dark:text-indigo-400">
                <Sparkles className="w-4 h-4" />
            </div>

            <div className="flex-1 min-w-0 space-y-2">
                <div className="rounded-2xl rounded-tl-sm px-4 py-3.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800">
                    <div className="text-sm leading-relaxed text-zinc-800 dark:text-zinc-200 space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-zinc-200/70 dark:[&_code]:bg-zinc-800 [&_pre]:p-3 [&_pre]:rounded-lg [&_pre]:bg-zinc-950 [&_pre]:text-zinc-100 [&_pre]:overflow-x-auto [&_strong]:font-semibold">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                        </ReactMarkdown>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 px-1">
                    {msg.cached && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                            <Zap className="w-3 h-3" />
                            Instant (Cached)
                        </span>
                    )}

                    <button
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                        {copied ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                        ) : (
                            <Copy className="w-3 h-3" />
                        )}
                        {copied ? "Copied" : "Copy"}
                    </button>

                    {msg.sources?.length > 0 && (
                        <button
                            onClick={() => setShowSources((prev) => !prev)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors cursor-pointer"
                        >
                            <BookOpen className="w-3 h-3" />
                            {msg.sources.length} Sources
                            {showSources ? (
                                <ChevronUp className="w-3 h-3" />
                            ) : (
                                <ChevronDown className="w-3 h-3" />
                            )}
                        </button>
                    )}
                </div>

                <AnimatePresence>
                    {showSources && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="space-y-2 pt-1">
                                {msg.sources.map((src, i) => (
                                    <div
                                        key={i}
                                        className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 text-xs"
                                    >
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="font-medium text-zinc-700 dark:text-zinc-300">
                                                Source #{i + 1}
                                            </span>
                                            {typeof src.score === "number" && (
                                                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                                                    {(src.score * 100).toFixed(1)}% match
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-4">
                                            {src.text}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
}

export default function ChatPanel({ onOpenSidebar, onRateLimitUpdate }) {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    const sendQuestion = async (text) => {
        const question = text.trim();
        if (!question || loading) return;

        setInput("");
        setMessages((prev) => [...prev, { role: "user", content: question }]);
        setLoading(true);

        try {
            const res = await axiosClient.post("/chat", { question });

            const limit = Number(res.headers["x-ratelimit-limit"]);
            const remaining = Number(res.headers["x-ratelimit-remaining"]);
            if (!Number.isNaN(limit) && !Number.isNaN(remaining)) {
                onRateLimitUpdate({ limit, remaining });
            }

            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: res.data.answer,
                    sources: res.data.sources || [],
                    cached: Boolean(res.data.cached),
                },
            ]);
        } catch (error) {
            const status = error.response?.status;
            const msg =
                status === 429
                    ? "Rate limit reached. Please wait a moment before asking again."
                    : error.response?.data?.message || "Failed to generate answer.";
            toast.error(msg);
            setMessages((prev) => [
                ...prev,
                { role: "assistant", content: `⚠️ ${msg}`, sources: [], cached: false },
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
            {/* Header */}
            <header className="h-15 px-5 flex items-center justify-between border-b border-zinc-200/80 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onOpenSidebar}
                        className="lg:hidden p-2 rounded-lg text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            Document Chat
                        </h1>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                            Private workspace
                        </p>
                    </div>
                </div>
            </header>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6">
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center max-w-md mx-auto text-center space-y-5">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                            <Sparkles className="w-6 h-6" />
                        </div>
                        <div className="space-y-1.5">
                            <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                                Ask anything about your docs
                            </h2>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400">
                                Get cited answers straight from your uploaded PDFs.
                            </p>
                        </div>

                        {/* Compact horizontal pill buttons */}
                        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                            {STARTER_PROMPTS.map((prompt, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => sendQuestion(prompt)}
                                    className="px-3.5 py-2 rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 hover:border-indigo-400 dark:hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-all cursor-pointer"
                                >
                                    {prompt}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="max-w-2xl mx-auto space-y-6">
                        {messages.map((msg, i) => (
                            <MessageBubble key={i} msg={msg} />
                        ))}
                        {loading && (
                            <div className="flex items-center gap-3 text-sm text-zinc-500 dark:text-zinc-400">
                                <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                                    <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                                </div>
                                Searching your documents...
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>
                )}
            </div>

            {/* Composer */}
            <div className="p-4 sm:px-8 border-t border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/30">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        sendQuestion(input);
                    }}
                    className="max-w-2xl mx-auto flex items-center gap-2 p-1.5 pl-4 rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus-within:ring-2 focus-within:ring-indigo-500/30 focus-within:border-indigo-500 transition-all shadow-xs"
                >
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask a question..."
                        disabled={loading}
                        className="flex-1 bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none py-2"
                    />
                    <button
                        type="submit"
                        disabled={loading || !input.trim()}
                        className="w-9 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white flex items-center justify-center transition-all shrink-0 cursor-pointer"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </form>
            </div>
        </div>
    );
}