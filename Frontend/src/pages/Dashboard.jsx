import { useState } from "react";
import Sidebar from "../components/Sidebar";
import ChatPanel from "../components/ChatPanel";

export default function Dashboard() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [rateLimit, setRateLimit] = useState({ limit: 20, remaining: 20 });
    const [uploadedDocs, setUploadedDocs] = useState([]);

    return (
        <div className="flex h-screen gap-4 p-3 sm:p-4 overflow-hidden bg-zinc-100 dark:bg-zinc-950 transition-colors">
            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                rateLimit={rateLimit}
                uploadedDocs={uploadedDocs}
                onDocUploaded={(doc) => setUploadedDocs((prev) => [doc, ...prev])}
            />
            <ChatPanel
                onOpenSidebar={() => setSidebarOpen(true)}
                onRateLimitUpdate={setRateLimit}
            />
        </div>
    );
}