"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import Navbar from "./Navbar";

interface HomeClientProps {
  email?: string;
  authError?: string;
}

const FEATURES = [
  {
    title: "Plug & Play",
    desc: "Embed the lightweight chat widget on any website with a single script tag — no build step required.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    title: "Admin Controlled",
    desc: "Define your business profile, policies, and FAQs so the AI answers accurately from your own knowledge base.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    title: "Always Online",
    desc: "Give your visitors instant, consistent customer support 24/7 with clear handoff to your support email.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
];

const STEPS = [
  {
    step: "01",
    title: "Configure your knowledge base",
    desc: "Add your business name, support email, FAQs, shipping policies, and refund details.",
  },
  {
    step: "02",
    title: "Copy your embed snippet",
    desc: "Grab your unique script tag from the Embed page and paste it before </body>.",
  },
  {
    step: "03",
    title: "Go live instantly",
    desc: "Visitors get immediate, brand-accurate responses powered by Gemini AI.",
  },
];

export default function HomeClient({ email, authError }: HomeClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    if (loading) return;
    setLoading(true);
    window.location.href = "/api/auth/login";
  };

  const scrollToFeatures = () => {
    document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-white via-zinc-50/60 to-zinc-50 text-zinc-900">
      <Navbar email={email} />

      <main className="flex-1">
        {authError && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
            <div
              role="alert"
              className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{authError}</span>
            </div>
          </div>
        )}

        <section className="pt-20 pb-24 sm:pt-28 sm:pb-32 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 shadow-xs mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Powered by Gemini AI
              </span>

              <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.12] text-zinc-950">
                AI Customer Support Built for Modern Websites
              </h1>

              <p className="mt-5 text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
                Add a tailored AI chatbot to your website in minutes. Give your
                customers instant, reliable answers grounded in your own business
                knowledge.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {email ? (
                  <button
                    type="button"
                    onClick={() => router.push("/dashboard")}
                    className="px-6 py-3 rounded-xl bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800 transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
                  >
                    Go to Dashboard
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleLogin}
                    disabled={loading}
                    className="px-6 py-3 rounded-xl bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800 transition-colors shadow-sm disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
                  >
                    {loading ? "Redirecting..." : "Get Started"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={scrollToFeatures}
                  className="px-6 py-3 rounded-xl border border-zinc-300 bg-white text-zinc-700 text-sm font-medium hover:bg-zinc-50 hover:border-zinc-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
                >
                  Learn More
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="relative"
            >
              <div className="rounded-2xl bg-white shadow-xl border border-zinc-200 overflow-hidden">
                <div className="bg-zinc-950 text-white px-5 py-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold leading-tight">Customer Support</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      AI Assistant · Online
                    </p>
                  </div>
                  <span className="text-xs text-zinc-400 border border-zinc-800 rounded-md px-2 py-0.5">
                    Live Preview
                  </span>
                </div>

                <div className="p-5 space-y-3.5 bg-zinc-50/70">
                  <div className="bg-white border border-zinc-200 text-zinc-800 rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm max-w-[85%] shadow-xs">
                    Hi! How can I help you today?
                  </div>
                  <div className="bg-zinc-950 text-white rounded-2xl rounded-br-sm px-4 py-2.5 text-sm ml-auto w-fit max-w-[85%]">
                    Do you offer cash on delivery?
                  </div>
                  <div className="bg-white border border-zinc-200 text-zinc-800 rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm max-w-[85%] shadow-xs">
                    Yes, cash on delivery is available on eligible orders with delivery in 3–5 business days.
                  </div>
                </div>

                <div className="px-4 py-3 bg-white border-t border-zinc-200 flex items-center gap-2">
                  <div className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-400">
                    Type your message...
                  </div>
                  <div className="rounded-lg bg-zinc-950 text-white px-3.5 py-2 text-xs font-medium">
                    Send
                  </div>
                </div>
              </div>

              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ repeat: Infinity, duration: 3.2, ease: "easeInOut" }}
                aria-hidden="true"
                className="hidden sm:flex absolute -bottom-5 -right-4 w-12 h-12 rounded-full bg-zinc-950 text-white items-center justify-center shadow-xl border border-zinc-800"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </motion.div>
            </motion.div>
          </div>
        </section>

        <section
          id="features"
          className="bg-white py-20 sm:py-24 px-4 sm:px-6 border-t border-zinc-200"
        >
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.4 }}
              className="text-center max-w-2xl mx-auto"
            >
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">
                Why Businesses Choose SupportAI
              </h2>
              <p className="mt-3 text-sm sm:text-base text-zinc-600">
                Everything you need to launch a reliable, knowledge-backed support assistant without complex infrastructure.
              </p>
            </motion.div>

            <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
              {FEATURES.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.35, delay: index * 0.08 }}
                  className="bg-zinc-50/70 rounded-2xl p-6 sm:p-7 border border-zinc-200 hover:border-zinc-300 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-zinc-200 text-zinc-900 flex items-center justify-center shadow-xs mb-5">
                    {feature.icon}
                  </div>
                  <h3 className="text-base font-semibold text-zinc-950">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
                    {feature.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 px-4 sm:px-6 border-t border-zinc-200 bg-zinc-50">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">
                Up and running in three steps
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="bg-white rounded-2xl p-6 border border-zinc-200 shadow-xs"
                >
                  <span className="text-xs font-mono font-semibold text-zinc-400">
                    {item.step}
                  </span>
                  <h3 className="mt-2 text-base font-semibold text-zinc-950">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 bg-white py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-zinc-500">
          <p>&copy; {new Date().getFullYear()} SupportAI. All rights reserved.</p>
          <p className="text-xs text-zinc-400">Enterprise-ready AI support widget</p>
        </div>
      </footer>
    </div>
  );
}
