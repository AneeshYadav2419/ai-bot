"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { motion } from "motion/react";
import { SETTINGS_LIMITS, validateSettingsInput } from "@/lib/validation";
import Navbar from "./Navbar";

interface DashboardClientProps {
  ownerId: string;
  email?: string;
}

interface SettingsSnapshot {
  businessName: string;
  supportEmail: string;
  knowledge: string;
}

interface SettingsResponse {
  businessName?: string;
  supportEmail?: string;
  knowledge?: string;
  updatedAt?: string;
}

const EMPTY_SETTINGS: SettingsSnapshot = {
  businessName: "",
  supportEmail: "",
  knowledge: "",
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const serverMessage = (error.response?.data as { message?: unknown } | undefined)
      ?.message;
    if (typeof serverMessage === "string" && serverMessage.trim().length > 0) {
      return serverMessage;
    }
  }
  return fallback;
}

export default function DashboardClient({ ownerId, email }: DashboardClientProps) {
  const [businessName, setBusinessName] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [knowledge, setKnowledge] = useState("");
  const [initialSnapshot, setInitialSnapshot] =
    useState<SettingsSnapshot>(EMPTY_SETTINGS);
  const [hasExistingSettings, setHasExistingSettings] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [ownerCopied, setOwnerCopied] = useState(false);

  const isDirty =
    businessName !== initialSnapshot.businessName ||
    supportEmail !== initialSnapshot.supportEmail ||
    knowledge !== initialSnapshot.knowledge;

  const loadSettings = useCallback(async () => {
    setFetching(true);
    setFetchError(null);
    try {
      const response = await axios.post<SettingsResponse | null>(
        "/api/settings/get",
        { ownerId }
      );
      const data = response.data;
      const nextSnapshot: SettingsSnapshot = {
        businessName: data?.businessName ?? "",
        supportEmail: data?.supportEmail ?? "",
        knowledge: data?.knowledge ?? "",
      };
      setBusinessName(nextSnapshot.businessName);
      setSupportEmail(nextSnapshot.supportEmail);
      setKnowledge(nextSnapshot.knowledge);
      setInitialSnapshot(nextSnapshot);
      setHasExistingSettings(Boolean(data));
      setLastUpdated(data?.updatedAt ?? null);
    } catch (error) {
      setFetchError(
        getErrorMessage(
          error,
          "Unable to load your chatbot settings. Please try again."
        )
      );
    } finally {
      setFetching(false);
    }
  }, [ownerId]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || fetching) return;

    setSaveError(null);
    setSaved(false);

    const validation = validateSettingsInput({
      businessName,
      supportEmail,
      knowledge,
    });

    if (!validation.success) {
      setFieldErrors(validation.fieldErrors ?? {});
      setSaveError(validation.error);
      return;
    }

    setFieldErrors({});
    setSaving(true);

    try {
      const response = await axios.post<SettingsResponse>("/api/settings", {
        ownerId,
        ...validation.data,
      });

      const savedSnapshot: SettingsSnapshot = {
        businessName: response.data?.businessName ?? validation.data.businessName,
        supportEmail: response.data?.supportEmail ?? validation.data.supportEmail,
        knowledge: response.data?.knowledge ?? validation.data.knowledge,
      };

      setBusinessName(savedSnapshot.businessName);
      setSupportEmail(savedSnapshot.supportEmail);
      setKnowledge(savedSnapshot.knowledge);
      setInitialSnapshot(savedSnapshot);
      setHasExistingSettings(true);
      setLastUpdated(response.data?.updatedAt ?? new Date().toISOString());
      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const serverFieldErrors = (
          error.response?.data as { fieldErrors?: Record<string, string> } | undefined
        )?.fieldErrors;
        if (serverFieldErrors) {
          setFieldErrors(serverFieldErrors);
        }
      }
      setSaveError(
        getErrorMessage(error, "Unable to save settings. Please try again.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCopyOwnerId = async () => {
    try {
      await navigator.clipboard.writeText(ownerId);
      setOwnerCopied(true);
      setTimeout(() => setOwnerCopied(false), 2000);
    } catch {
      setOwnerCopied(false);
    }
  };

  const formattedUpdatedAt = lastUpdated
    ? new Date(lastUpdated).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <Navbar email={email} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">
                Chatbot Settings
              </h1>
              {!fetching && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                    hasExistingSettings
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-amber-700 border-amber-200"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      hasExistingSettings ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                  {hasExistingSettings ? "Configured" : "Setup needed"}
                </span>
              )}
            </div>
            <p className="text-sm text-zinc-600 mt-1">
              Manage your business profile and the knowledge base powering your AI assistant.
            </p>
          </div>

          <Link
            href="/embed"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 bg-white text-sm font-medium text-zinc-800 hover:bg-zinc-100 hover:border-zinc-400 transition-colors shrink-0"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
            Embed Widget
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-2 bg-white rounded-2xl border border-zinc-200 shadow-xs p-6 sm:p-8"
          >
            {fetchError && (
              <div
                role="alert"
                className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                <span>{fetchError}</span>
                <button
                  type="button"
                  onClick={loadSettings}
                  className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors shrink-0"
                >
                  Retry
                </button>
              </div>
            )}

            {fetching ? (
              <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading settings">
                <div className="space-y-3">
                  <div className="h-5 w-36 bg-zinc-200 rounded" />
                  <div className="h-11 w-full bg-zinc-100 rounded-xl" />
                  <div className="h-11 w-full bg-zinc-100 rounded-xl" />
                </div>
                <div className="space-y-3">
                  <div className="h-5 w-32 bg-zinc-200 rounded" />
                  <div className="h-48 w-full bg-zinc-100 rounded-xl" />
                </div>
                <div className="h-11 w-28 bg-zinc-200 rounded-xl" />
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-8">
                <section>
                  <h2 className="text-base font-semibold text-zinc-950">
                    Business Details
                  </h2>
                  <p className="text-xs text-zinc-500 mt-1 mb-4">
                    Used to personalize greetings and direct visitors to human support.
                  </p>

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="businessName"
                        className="block text-sm font-medium text-zinc-700 mb-1.5"
                      >
                        Business Name
                      </label>
                      <input
                        id="businessName"
                        name="businessName"
                        type="text"
                        maxLength={SETTINGS_LIMITS.businessNameMax}
                        placeholder="e.g. Acme Commerce"
                        value={businessName}
                        onChange={(e) => {
                          setBusinessName(e.target.value);
                          setSaved(false);
                          if (fieldErrors.businessName) {
                            setFieldErrors((prev) => ({ ...prev, businessName: "" }));
                          }
                        }}
                        aria-invalid={Boolean(fieldErrors.businessName)}
                        aria-describedby={
                          fieldErrors.businessName ? "businessName-error" : undefined
                        }
                        className={`w-full rounded-xl border px-4 py-2.5 text-sm bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 transition-colors ${
                          fieldErrors.businessName
                            ? "border-red-300 focus:ring-red-500/20"
                            : "border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900/15"
                        }`}
                      />
                      {fieldErrors.businessName && (
                        <p id="businessName-error" className="mt-1.5 text-xs text-red-600">
                          {fieldErrors.businessName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="supportEmail"
                        className="block text-sm font-medium text-zinc-700 mb-1.5"
                      >
                        Support Email
                      </label>
                      <input
                        id="supportEmail"
                        name="supportEmail"
                        type="email"
                        maxLength={SETTINGS_LIMITS.supportEmailMax}
                        placeholder="support@yourbusiness.com"
                        value={supportEmail}
                        onChange={(e) => {
                          setSupportEmail(e.target.value);
                          setSaved(false);
                          if (fieldErrors.supportEmail) {
                            setFieldErrors((prev) => ({ ...prev, supportEmail: "" }));
                          }
                        }}
                        aria-invalid={Boolean(fieldErrors.supportEmail)}
                        aria-describedby={
                          fieldErrors.supportEmail ? "supportEmail-error" : undefined
                        }
                        className={`w-full rounded-xl border px-4 py-2.5 text-sm bg-white text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 transition-colors ${
                          fieldErrors.supportEmail
                            ? "border-red-300 focus:ring-red-500/20"
                            : "border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900/15"
                        }`}
                      />
                      {fieldErrors.supportEmail && (
                        <p id="supportEmail-error" className="mt-1.5 text-xs text-red-600">
                          {fieldErrors.supportEmail}
                        </p>
                      )}
                    </div>
                  </div>
                </section>

                <hr className="border-zinc-100" />

                <section>
                  <div className="flex items-end justify-between gap-4 mb-1.5">
                    <div>
                      <h2 className="text-base font-semibold text-zinc-950">
                        Knowledge Base
                      </h2>
                      <p className="text-xs text-zinc-500 mt-1">
                        Add FAQs, shipping policies, refund rules, pricing, and support hours.
                      </p>
                    </div>
                    <span
                      className={`text-xs font-mono shrink-0 ${
                        knowledge.length > SETTINGS_LIMITS.knowledgeMax * 0.9
                          ? "text-amber-600"
                          : "text-zinc-400"
                      }`}
                    >
                      {knowledge.length.toLocaleString()} /{" "}
                      {SETTINGS_LIMITS.knowledgeMax.toLocaleString()}
                    </span>
                  </div>

                  <label htmlFor="knowledge" className="sr-only">
                    Knowledge Base
                  </label>
                  <textarea
                    id="knowledge"
                    name="knowledge"
                    maxLength={SETTINGS_LIMITS.knowledgeMax}
                    placeholder={`Example:\nRefund Policy: 7-day returns on unused items.\nDelivery Time: 3–5 business days.\nPayment Options: Card, UPI, and Cash on Delivery.\nSupport Hours: Mon–Fri, 9:00 AM – 6:00 PM.`}
                    value={knowledge}
                    onChange={(e) => {
                      setKnowledge(e.target.value);
                      setSaved(false);
                      if (fieldErrors.knowledge) {
                        setFieldErrors((prev) => ({ ...prev, knowledge: "" }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.knowledge)}
                    aria-describedby={
                      fieldErrors.knowledge ? "knowledge-error" : undefined
                    }
                    className={`mt-3 w-full min-h-[220px] resize-y rounded-xl border px-4 py-3 text-sm bg-white text-zinc-900 placeholder:text-zinc-400 leading-relaxed focus:outline-none focus:ring-2 transition-colors ${
                      fieldErrors.knowledge
                        ? "border-red-300 focus:ring-red-500/20"
                        : "border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900/15"
                    }`}
                  />
                  {fieldErrors.knowledge && (
                    <p id="knowledge-error" className="mt-1.5 text-xs text-red-600">
                      {fieldErrors.knowledge}
                    </p>
                  )}
                </section>

                {saveError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    {saveError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-zinc-100">
                  <div className="flex items-center gap-4">
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2.5 rounded-xl bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800 transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>

                    {saved && (
                      <span
                        role="status"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        Settings saved
                      </span>
                    )}

                    {!saved && isDirty && !saving && (
                      <span className="text-xs font-medium text-amber-600">
                        Unsaved changes
                      </span>
                    )}
                  </div>

                  {formattedUpdatedAt && (
                    <span className="text-xs text-zinc-400">
                      Last updated {formattedUpdatedAt}
                    </span>
                  )}
                </div>
              </form>
            )}
          </motion.div>

          <aside className="space-y-4">
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs p-5">
              <h2 className="text-sm font-semibold text-zinc-950">Widget Owner ID</h2>
              <p className="text-xs text-zinc-500 mt-1">
                Used automatically inside your embed script to connect visitors to your knowledge base.
              </p>
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2">
                <code className="text-xs font-mono text-zinc-700 truncate flex-1">
                  {ownerId}
                </code>
                <button
                  type="button"
                  onClick={handleCopyOwnerId}
                  className="text-xs font-medium text-zinc-700 hover:text-zinc-950 px-2 py-1 rounded-md hover:bg-zinc-200/70 transition-colors shrink-0"
                >
                  {ownerCopied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs p-5">
              <h2 className="text-sm font-semibold text-zinc-950">Tips for better replies</h2>
              <ul className="mt-3 space-y-2.5 text-xs text-zinc-600 leading-relaxed">
                <li className="flex gap-2">
                  <span className="text-zinc-400 shrink-0">•</span>
                  Write short, clear bullet points for pricing, delivery, and returns.
                </li>
                <li className="flex gap-2">
                  <span className="text-zinc-400 shrink-0">•</span>
                  Always include a valid support email for human escalations.
                </li>
                <li className="flex gap-2">
                  <span className="text-zinc-400 shrink-0">•</span>
                  Avoid pasting private secrets, passwords, or internal credentials.
                </li>
              </ul>
            </div>

            <div className="bg-zinc-950 text-white rounded-2xl p-5 shadow-xs">
              <h2 className="text-sm font-semibold">Ready to install?</h2>
              <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                Copy your script snippet and preview how the widget looks on your site.
              </p>
              <Link
                href="/embed"
                className="mt-4 inline-flex items-center justify-center w-full px-4 py-2 rounded-xl bg-white text-zinc-950 text-xs font-semibold hover:bg-zinc-200 transition-colors"
              >
                Get Embed Code
              </Link>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
