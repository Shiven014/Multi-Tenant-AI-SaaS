import { useRef, useState } from "react";
import {
    Layers,
    UploadCloud,
    FileText,
    LogOut,
    Loader2,
    X,
    CheckCircle2,
    Gauge,
} from "lucide-react";
import { toast } from "sonner";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

export default function Sidebar({
    isOpen,
    onClose,
    rateLimit,
    uploadedDocs,
    onDocUploaded,
}) {
    const { user, logout } = useAuth();
    const fileInputRef = useRef(null);
    const [dragging, setDragging] = useState(false);
    const [uploading, setUploading] = useState(false);

    const handleUpload = async (file) => {
        if (!file) return;
        if (file.type !== "application/pdf") {
            toast.error("Only PDF files are supported.");
            return;
        }

        const formData = new FormData();
        formData.append("file", file);

        setUploading(true);
        const toastId = toast.loading(`Processing "${file.name}"...`);

        try {
            await axiosClient.post("/docs/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            toast.success(`"${file.name}" is ready to search.`, { id: toastId });
            onDocUploaded({
                name: file.name,
                size: (file.size / 1024).toFixed(1) + " KB",
                uploadedAt: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                }),
            });
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to upload PDF.",
                { id: toastId }
            );
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    const onDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        handleUpload(e.dataTransfer.files?.[0]);
    };

    const remaining = rateLimit?.remaining ?? 20;
    const limit = rateLimit?.limit ?? 20;
    const quotaPercent = Math.max(0, Math.min(100, (remaining / limit) * 100));

    return (
        <>
            {isOpen && (
                <div
                    onClick={onClose}
                    className="fixed inset-0 z-30 bg-black/50 backdrop-blur-xs lg:hidden"
                />
            )}

            <aside
                className={`fixed lg:static inset-y-3 left-3 z-40 w-[85vw] max-w-sm lg:w-[35%] lg:max-w-[360px] flex flex-col bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-sm transition-transform duration-200 overflow-hidden ${isOpen ? "translate-x-0" : "-translate-x-[110%] lg:translate-x-0"
                    }`}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 h-15 border-b border-zinc-200/80 dark:border-zinc-800">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm">
                            <Layers className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-semibold text-sm tracking-tight text-zinc-900 dark:text-zinc-100">
                            DocuMind AI
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <ThemeToggle />
                        <button
                            onClick={onClose}
                            className="lg:hidden p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 overflow-y-auto space-y-6">
                    {/* Bigger, taller Drag & Drop Zone */}
                    <div>
                        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-3">
                            Upload Documents
                        </p>
                        <div
                            onDragOver={(e) => {
                                e.preventDefault();
                                setDragging(true);
                            }}
                            onDragLeave={() => setDragging(false)}
                            onDrop={onDrop}
                            onClick={() => !uploading && fileInputRef.current?.click()}
                            className={`border-2 border-dashed rounded-2xl py-10 px-6 text-center cursor-pointer transition-all ${dragging
                                    ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/10 scale-[1.01]"
                                    : "border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 dark:hover:border-indigo-500 bg-zinc-50/80 dark:bg-zinc-950/50"
                                }`}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="application/pdf"
                                className="hidden"
                                onChange={(e) => handleUpload(e.target.files?.[0])}
                            />
                            {uploading ? (
                                <div className="flex flex-col items-center gap-3">
                                    <Loader2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin" />
                                    <div>
                                        <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                                            Processing PDF...
                                        </p>
                                        <p className="text-xs text-zinc-500 mt-0.5">
                                            This only takes a few seconds
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-2.5">
                                    <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-500/15 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                        <UploadCloud className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                            Drop your PDF here
                                        </p>
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                                            or click to browse · Ready to search in seconds
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Uploaded Files */}
                    <div>
                        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-3">
                            Uploaded Files
                        </p>
                        {uploadedDocs.length === 0 ? (
                            <p className="text-xs text-zinc-400 dark:text-zinc-500 px-1">
                                PDFs you upload this session will appear here.
                            </p>
                        ) : (
                            <ul className="space-y-2">
                                {uploadedDocs.map((doc, idx) => (
                                    <li
                                        key={idx}
                                        className="flex items-start gap-2.5 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800"
                                    >
                                        <FileText className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200 truncate">
                                                {doc.name}
                                            </p>
                                            <p className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
                                                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                                                {doc.size} · {doc.uploadedAt}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-zinc-200/80 dark:border-zinc-800 space-y-3 bg-zinc-50/50 dark:bg-zinc-950/30">
                    <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800">
                        <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 font-medium">
                                <Gauge className="w-3.5 h-3.5 text-indigo-500" />
                                Query Quota
                            </span>
                            <span className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
                                {remaining}/{limit}
                            </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-300 ${remaining <= 3 ? "bg-rose-500" : "bg-indigo-500"
                                    }`}
                                style={{ width: `${quotaPercent}%` }}
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 px-1">
                        <div className="min-w-0">
                            <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                                {user?.name || "Signed out"}
                            </p>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                                {user?.email || "—"}
                            </p>
                        </div>
                        <button
                            onClick={logout}
                            title="Sign out"
                            className="p-2 rounded-xl text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}