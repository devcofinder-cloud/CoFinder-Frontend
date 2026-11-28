"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Ban, Check, Flag, Loader2, ShieldAlert, X } from "lucide-react";
import {
  ReportReason,
  ReportTargetType,
} from "@/app/services/safety.service";
import { useSafetyStore } from "@/app/store/safetyStore";

const REPORT_REASONS: {
  value: ReportReason;
  label: string;
  description: string;
}[] = [
  {
    value: "spam",
    label: "Spam or unsolicited promotion",
    description: "Repeated unwanted messages, links, or pitches",
  },
  {
    value: "harassment",
    label: "Harassment or bullying",
    description: "Abusive, threatening, or intimidating behavior",
  },
  {
    value: "inappropriate_content",
    label: "Inappropriate or offensive content",
    description: "Explicit, offensive, or NSFW material",
  },
  {
    value: "fake_profile",
    label: "Fake profile or impersonation",
    description: "Pretending to be someone else or misleading identity",
  },
  {
    value: "scam",
    label: "Scam or fraud",
    description: "Deceptive financial schemes or phishing attempts",
  },
  {
    value: "hate_speech",
    label: "Hate speech or discrimination",
    description: "Attacks based on identity or protected groups",
  },
  {
    value: "other",
    label: "Other",
    description: "Something else that violates community standards",
  },
];

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportedUserId: string;
  reportedUserName?: string;
  targetType?: ReportTargetType;
  conversationId?: string;
  postId?: string;
  onSuccess?: (message: string, alsoBlocked: boolean) => void;
}

export function ReportModal({
  isOpen,
  onClose,
  reportedUserId,
  reportedUserName = "this user",
  targetType = "user",
  conversationId,
  postId,
  onSuccess,
}: ReportModalProps) {
  const { submitReport, submittingReport } = useSafetyStore();
  const [reason, setReason] = useState<ReportReason>("spam");
  const [description, setDescription] = useState("");
  const [alsoBlock, setAlsoBlock] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setReason("spam");
      setDescription("");
      setAlsoBlock(false);
      setError("");
    }
  }, [isOpen]);

  const targetLabel =
    targetType === "post"
      ? "post"
      : targetType === "conversation"
        ? "conversation"
        : "account";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportedUserId || submittingReport) return;

    setError("");
    const result = await submitReport({
      reportedUserId,
      targetType,
      conversationId,
      postId,
      reason,
      description: description.trim(),
      alsoBlock,
    });

    if (result.success) {
      onSuccess?.(result.message || "Report submitted successfully", alsoBlock);
      onClose();
    } else {
      setError(result.message || "Unable to submit report.");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !submittingReport) {
              onClose();
            }
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            onMouseDown={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                  <Flag size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-950">
                    Report {targetLabel}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Help keep CoFinder safe. Reporting {reportedUserName}.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={submittingReport}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-40"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="max-h-[65vh] space-y-4 overflow-y-auto px-6 py-5">
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    {error}
                  </div>
                )}

                <div>
                  <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Select a reason
                  </p>
                  <div className="space-y-2">
                    {REPORT_REASONS.map((item) => {
                      const selected = reason === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setReason(item.value)}
                          className={`flex w-full items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                            selected
                              ? "border-zinc-950 bg-zinc-950 text-white"
                              : "border-zinc-200 bg-white text-zinc-900 hover:border-zinc-300 hover:bg-zinc-50"
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold">{item.label}</p>
                            <p
                              className={`mt-0.5 text-[11px] ${
                                selected ? "text-zinc-300" : "text-zinc-500"
                              }`}
                            >
                              {item.description}
                            </p>
                          </div>
                          <div
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? "border-white bg-white text-zinc-950"
                                : "border-zinc-300"
                            }`}
                          >
                            {selected && <Check size={12} strokeWidth={3} />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                    Additional details (optional)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    maxLength={1000}
                    placeholder="Share any context that helps our moderation team review this report..."
                    className="w-full resize-none rounded-2xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white"
                  />
                  <p className="mt-1 text-right text-[10px] text-zinc-400">
                    {description.length}/1000
                  </p>
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={alsoBlock}
                    onChange={(e) => setAlsoBlock(e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-300 accent-zinc-950"
                  />
                  <div>
                    <p className="text-xs font-semibold text-zinc-900">
                      Also block {reportedUserName}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      They won&apos;t be able to message you or appear in your feeds.
                    </p>
                  </div>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-zinc-100 bg-zinc-50 px-6 py-3.5">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submittingReport}
                  className="rounded-xl px-4 py-2.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-200 disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReport}
                  className="flex min-w-[130px] items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  {submittingReport ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <>
                      <Flag size={15} />
                      Submit report
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface BlockConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  isBlocked: boolean;
  loading?: boolean;
  onConfirm: () => Promise<void> | void;
}

export function BlockConfirmModal({
  isOpen,
  onClose,
  userName = "this user",
  isBlocked,
  loading = false,
  onConfirm,
}: BlockConfirmModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !loading) {
              onClose();
            }
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            onMouseDown={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xl"
          >
            <div className="p-6">
              <div
                className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${
                  isBlocked
                    ? "bg-zinc-100 text-zinc-950"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {isBlocked ? <ShieldAlert size={22} /> : <Ban size={22} />}
              </div>

              <h3 className="text-lg font-bold text-zinc-950">
                {isBlocked ? `Unblock ${userName}?` : `Block ${userName}?`}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                {isBlocked
                  ? `Once unblocked, ${userName} will be able to message you again and appear in your discovery feeds.`
                  : `Blocked users won't be able to send you messages, start conversations with you, or see you in discovery and explore feeds.`}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-zinc-100 bg-zinc-50 px-6 py-3.5">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-200 disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={loading}
                className={`flex min-w-[110px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition disabled:opacity-50 ${
                  isBlocked
                    ? "bg-zinc-950 hover:bg-zinc-800"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : isBlocked ? (
                  "Unblock"
                ) : (
                  "Block"
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
