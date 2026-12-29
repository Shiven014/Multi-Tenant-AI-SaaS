import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Layers, Building2, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "../components/ThemeToggle";

export default function Register() {
  const [formData, setFormData] = useState({
    companyName: "",
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axiosClient.post("/auth/register", formData);
      if (res.data.token) {
        login(res.data.token, res.data.user);
        toast.success("Workspace created! Welcome aboard.");
        navigate("/dashboard");
      } else {
        toast.success("Account created! Please sign in.");
        navigate("/login");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to create workspace",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-zinc-50 transition-colors lg:grid-cols-2 dark:bg-zinc-950">
      {/* Left Brand Showcase */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-zinc-800 bg-zinc-900 p-12 text-zinc-100 lg:flex">
        <div className="z-10 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-600/20">
            <Layers className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            DocuMind AI
          </span>
        </div>

        <div className="z-10 max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-400">
            <Building2 className="h-3.5 w-3.5" />
            Isolated Multi-Tenant Workspaces
          </div>
          <h1 className="text-4xl leading-tight font-semibold tracking-tight">
            Your team&apos;s private AI knowledge base.
          </h1>
          <p className="text-base leading-relaxed text-zinc-400">
            Every organization gets its own isolated vector index namespace,
            document store, and rate-limited Redis cache.
          </p>
        </div>

        <p className="z-10 text-xs text-zinc-500">
          © {new Date().getFullYear()} DocuMind AI · Multi-Tenant RAG SaaS
        </p>

        <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
      </div>

      {/* Right Register Form */}
      <div className="flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
              <Layers className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              DocuMind AI
            </span>
          </div>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="mx-auto my-auto w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Create your workspace
            </h2>
            <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
              Set up your organization and start indexing PDFs in seconds.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Company / Workspace Name
              </label>
              <input name="companyName" type="text" required value={formData.companyName} onChange={handleChange} placeholder="Acme Corp" className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 transition-all placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/40 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Full Name
              </label>
              <input name="name" type="text" required value={formData.name} onChange={handleChange} placeholder="Alex Sharma" className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 transition-all placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/40 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Work Email
              </label>
              <input name="email" type="email" required value={formData.email} onChange={handleChange} placeholder="alex@acmecorp.com" className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 transition-all placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/40 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Password
              </label>
              <input name="password" type="password" required minLength={6} value={formData.password} onChange={handleChange} placeholder="••••••••" className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 transition-all placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/40 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500" />
            </div>

            <button type="submit" disabled={loading} className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-indigo-500 disabled:opacity-60">
              {loading ? (

                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating workspace...
                </>
              ) : (

                <>
                  Create workspace
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
            Already have a workspace?{" "}
            <Link to="/login" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
              Sign in
            </Link>
          </p>
        </motion.div>

        <div className="h-6" />
      </div>
    </div>
  );
}