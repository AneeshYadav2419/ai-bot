"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import Navbar from "./Navbar";

interface EmbedClientProps {
  ownerId: string;
  email?: string;
  appUrl: string;
}

const INSTALL_STEPS = [
  {
    title: "Copy the embed script",
    desc: "Use the Copy button above to copy the complete script tag including your owner ID.",
  },
  {
    title: "Paste it before </body>",
    desc: "Add the snippet right before the closing body tag on every page where you want the widget to appear.",
  },
  {
    title: "Reload your website",
    desc: "Refresh your page and the floating customer support launcher will appear in the bottom-right corner.",
  },
];

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy fallback
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function EmbedClient({ ownerId, email, appUrl }: EmbedClientProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(true);

  const normalizedBaseUrl = appUrl.replace(/\/+$/, "");
  const embedCode = `<script src="${normalizedBaseUrl}/chatBox.js" data-owner-id="${ownerId}"></script>`;

  const handleCopyCode = async () => {
    setCopyError(null);
    const ok = await copyText(embedCode);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      setCopyError("Could not copy automatically. Please select and copy the code manually.");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <Navbar email={email} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">
              Embed Chat Widget
            </h1>
            <p className="text-sm text-zinc-600 mt-1">
              Add your AI customer support assistant to any website in seconds.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm font-medium text-zinc-800 hover:bg-zinc-100 hover:border-zinc-400 transition-colors shrink-0"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back to Dashboard
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-6"
        >
          <section className="bg-white rounded-2xl border border-zinc-200 shadow-xs p-6 sm:p-8">
            <h2 className="text-base font-semibold text-zinc-950">
              Installation Script
            </h2>
            <p className="text-sm text-zinc-600 mt-1 mb-4">
              Copy and paste this snippet right before the closing{" "}
              <code className="px-1.5 py-0.5 rounded bg-zinc-100 border border-zinc-200 text-xs font-mono text-zinc-800">
                &lt;/body&gt;
              </code>{" "}
              tag of your website.
            </p>

            <div className="relative bg-zinc-950 text-zinc-100 rounded-xl border border-zinc-800 overflow-hidden">
              <pre className="p-4 sm:p-5 pr-24 text-xs sm:text-sm font-mono overflow-x-auto leading-relaxed">
                <code>{embedCode}</code>
              </pre>
              <button
                type="button"
                onClick={handleCopyCode}
                className="absolute top-3 right-3 inline-flex items-center gap-1.5 bg-white text-zinc-950 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              >
                {copied ? (
                  <>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Copied
                  </>
                ) : (
                  <>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    Copy
                  </>
                )}
              </button>
            </div>

            {copyError && (
              <p role="alert" className="mt-2.5 text-xs text-red-600">
                {copyError}
              </p>
            )}

            <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-4">
              {INSTALL_STEPS.map((step, index) => (
                <div
                  key={step.title}
                  className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4"
                >
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-zinc-950 text-white text-xs font-semibold">
                    {index + 1}
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-zinc-950">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-600 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-zinc-200 shadow-xs p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
              <div>
                <h2 className="text-base font-semibold text-zinc-950">Live Preview</h2>
                <p className="text-sm text-zinc-600 mt-0.5">
                  Preview how the widget appears in the corner of your website. Click the launcher to toggle.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen((prev) => !prev)}
                className="self-start sm:self-auto px-3 py-1.5 rounded-lg border border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition-colors"
              >
                {previewOpen ? "Minimize preview" : "Open preview"}
              </button>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 px-4 h-10 bg-zinc-100 border-b border-zinc-200">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span className="ml-3 flex-1 max-w-xs rounded-md bg-white border border-zinc-200 px-3 py-0.5 text-[11px] text-zinc-500 truncate">
                  https://yourwebsite.com
                </span>
              </div>

              <div className="relative h-80 sm:h-96 p-6 bg-zinc-50/40">
                <div className="max-w-sm space-y-3 select-none" aria-hidden="true">
                  <div className="h-5 w-44 rounded bg-zinc-200/80" />
                  <div className="h-3 w-full rounded bg-zinc-200/60" />
                  <div className="h-3 w-5/6 rounded bg-zinc-200/60" />
                  <div className="h-3 w-2/3 rounded bg-zinc-200/60" />
                  <div className="pt-2 flex gap-2">
                    <div className="h-8 w-24 rounded-lg bg-zinc-200/90" />
                    <div className="h-8 w-20 rounded-lg bg-zinc-100 border border-zinc-200" />
                  </div>
                </div>

                {previewOpen && (
                  <div className="absolute bottom-20 right-4 sm:right-6 w-[270px] sm:w-[300px] bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden">
                    <div className="bg-zinc-950 text-white px-4 py-3 flex justify-between items-center">
                      <div>
                        <p className="text-xs font-semibold leading-tight">Customer Support</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">AI Assistant · Online</p>
                      </div>
                      <button
                        type="button"
                        aria-label="Close preview chat"
                        onClick={() => setPreviewOpen(false)}
                        className="text-zinc-400 hover:text-white transition-colors p-0.5"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>
                    <div className="p-3.5 space-y-2.5 bg-zinc-50">
                      <div className="bg-white border border-zinc-200 text-zinc-800 text-xs px-3 py-2 rounded-xl rounded-bl-sm w-fit max-w-[85%] shadow-xs">
                        Hi! How can I help you today?
                      </div>
                      <div className="bg-zinc-950 text-white text-xs px-3 py-2 rounded-xl rounded-br-sm ml-auto w-fit max-w-[85%]">
                        What is your return policy?
                      </div>
                      <div className="bg-white border border-zinc-200 text-zinc-800 text-xs px-3 py-2 rounded-xl rounded-bl-sm w-fit max-w-[85%] shadow-xs">
                        We offer 7-day returns on unused items. Reach out anytime!
                      </div>
                    </div>
                    <div className="px-3 py-2 bg-white border-t border-zinc-200 flex items-center gap-2">
                      <div className="flex-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-[11px] text-zinc-400">
                        Type your message...
                      </div>
                      <span className="rounded-lg bg-zinc-950 text-white px-2.5 py-1.5 text-[11px] font-medium">
                        Send
                      </span>
                    </div>
                  </div>
                )}

                <motion.button
                  type="button"
                  aria-label="Toggle widget preview"
                  onClick={() => setPreviewOpen((prev) => !prev)}
                  animate={{ y: [0, -4, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                  className="absolute bottom-4 right-4 sm:right-6 w-12 h-12 rounded-full bg-zinc-950 text-white flex items-center justify-center shadow-xl hover:bg-zinc-800 transition-colors"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </motion.button>
              </div>
            </div>
          </section>
        </motion.div>
      </main>
    </div>
  );
}
