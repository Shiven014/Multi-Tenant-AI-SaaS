import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Layers, ShieldCheck, Zap, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "../components/ThemeToggle";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await axiosClient.post("/auth/login", { email, password });
            login(res.data.token, res.data.user);
            toast.success("Welcome back!");
            navigate("/dashboard");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Invalid email or password"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen grid lg:grid-cols-2 bg-zinc-50 dark:bg-zinc-950 transition-colors">
            {/* Left Brand Showcase */}
            <div className="hidden lg:flex flex-col justify-between p-12 bg-zinc-900 text-zinc-100 border-r border-zinc-800 relative overflow-hidden">
                <div className="flex items-center gap-2.5 z-10">
                    <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20">
                        <Layers className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-semibold text-lg tracking-tight">
                        DocuMind AI
                    </span>
                </div>

                <div className="space-y-8 max-w-md z-10">
                    <h1 className="text-4xl font-semibold tracking-tight leading-tight">
                        Chat with your company knowledge, securely.
                    </h1>
                    <p className="text-zinc-400 text-base leading-relaxed">
                        Enterprise-grade Retrieval Augmented Generation built with strict
                        multi-tenant isolation, 3072-d vector search, and instant Redis
                        caching.
                    </p>

                    <div className="space-y-4 pt-2">
                        <div className="flex items-center gap-3 text-sm text-zinc-300">
                            <div className="w-8 h-8 rounded-lg bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center text-indigo-400">
                                <ShieldCheck className="w-4 h-4" />
                            </div>
                            <span>Strict tenant-level vector search isolation</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-zinc-300">
                            <div className="w-8 h-8 rounded-lg bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center text-emerald-400">
                                <Zap className="w-4 h-4" />
                            </div>
                            <span>Sub-second cached answers via Upstash Redis</span>
                        </div>
                    </div>
                </div>

                <p className="text-xs text-zinc-500 z-10">
                    © {new Date().getFullYear()} DocuMind AI · Multi-Tenant RAG SaaS
                </p>

                {/* Subtle ambient glow */}
                <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
            </div>

            {/* Right Login Form */}
            <div className="flex flex-col justify-between p-6 sm:p-10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 lg:hidden">
                        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                            <Layers className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                            DocuMind AI
                        </span>
                    </div>
                    <div className="ml-auto">
                        <ThemeToggle />
                    </div>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="w-full max-w-sm mx-auto my-auto"
                >
                    <div className="mb-8">
                        <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                            Sign in to your workspace
                        </h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5">
                            Enter your credentials to access your organization&apos;s docs.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                                Work Email
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@company.com"
                                className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                                Password
                            </label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all text-sm"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-medium text-sm transition-all shadow-sm cursor-pointer"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign in
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="text-center text-sm text-zinc-500 dark:text-zinc-400 mt-6">
                        New organization?{" "}
                        <Link
                            to="/register"
                            className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                            Create a workspace
                        </Link>
                    </p>
                </motion.div>

                <div className="h-6" />
            </div>
        </div>
    );
}