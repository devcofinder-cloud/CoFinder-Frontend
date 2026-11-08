
"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  UserRound,
  BriefcaseBusiness,
  Sparkles,
  Check,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Pencil,
  Save,
  RefreshCw,
  CircleCheck,
  FileText,
  MessageSquareText,
} from "lucide-react";

import {
  getProfileQuestions,
  saveProfileAnswers,
  generateProfileBio,
  updateProfileBio,
  type ProfileQuestion,
  type ProfileType,
} from "@/app/services/auth.service";

type Tab = "personal" | "professional";

export default function ProfileBioBuilder() {
  const [activeTab, setActiveTab] = useState<Tab>("personal");

  const [questions, setQuestions] = useState<ProfileQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const [personalBio, setPersonalBio] = useState("");
  const [professionalBio, setProfessionalBio] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditingBio, setIsEditingBio] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const currentBio =
    activeTab === "personal" ? personalBio : professionalBio;

  const currentType: ProfileType = activeTab;

  const answeredCount = questions.filter(
    (question) => answers[question._id]?.trim()
  ).length;

  const progress = Math.round((answeredCount / 7) * 100);

  const getBio = () => {
    return activeTab === "personal" ? personalBio : professionalBio;
  };

  const setBio = (bio: string) => {
    if (activeTab === "personal") {
      setPersonalBio(bio);
    } else {
      setProfessionalBio(bio);
    }
  };

  const loadQuestions = async (type: ProfileType) => {
    try {
      setIsLoading(true);
      setError("");
      setSuccess("");
      setAnswers({});
      setQuestions([]);

      const response = await getProfileQuestions(type);

      const fetchedQuestions: ProfileQuestion[] =
        response.questions || [];

      setQuestions(fetchedQuestions);

      if (fetchedQuestions.length === 0) {
        setError("No questions available right now.");
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to load questions."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions(activeTab);
  }, [activeTab]);

  const handleAnswerChange = (
    questionId: string,
    value: string
  ) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleGenerateBio = async () => {
    const filledAnswers = questions
      .filter((question) => answers[question._id]?.trim())
      .map((question) => ({
        questionId: question._id,
        answer: answers[question._id].trim(),
      }));

    if (filledAnswers.length < 2) {
      setError("Please answer at least 2 questions to continue.");
      return;
    }

    try {
      setIsSaving(true);
      setError("");
      setSuccess("");

      await saveProfileAnswers({
        profileType: currentType,
        answers: filledAnswers,
      });

      setIsSaving(false);
      setIsGenerating(true);

      const response = await generateProfileBio({
        profileType: currentType,
      });

      const generatedBio = response.bio || "";

      setBio(generatedBio);
      setIsEditingBio(false);
      setSuccess("Your bio has been generated successfully!");
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to generate your bio."
      );
    } finally {
      setIsSaving(false);
      setIsGenerating(false);
    }
  };

  const handleSaveBio = async () => {
    if (!getBio().trim()) {
      setError("Bio cannot be empty.");
      return;
    }

    try {
      setIsSaving(true);
      setError("");
      setSuccess("");

      const response = await updateProfileBio({
        profileType: currentType,
        bio: getBio().trim(),
      });

      const updatedBio =
        response.profile?.bio || getBio().trim();

      setBio(updatedBio);
      setIsEditingBio(false);
      setSuccess("Bio updated successfully!");
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to update bio."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const switchTab = (tab: Tab) => {
    if (tab === activeTab) return;

    setActiveTab(tab);
    setIsEditingBio(false);
    setError("");
    setSuccess("");
  };

  const isBusy = isSaving || isGenerating;

  return (
    <main className="min-h-screen bg-white px-4 py-10 text-black sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-black text-white">
            <Sparkles className="h-7 w-7" />
          </div>

          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">
            Cofinder / Profile Builder
          </p>

          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
            Tell your story.
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-neutral-500 sm:text-base">
            Answer a few thoughtful questions and build a profile
            that reflects who you are and what you bring to the table.
          </p>
        </motion.div>

        {/* Profile Type Selector */}
        <div className="mb-8 grid grid-cols-2 gap-3 rounded-2xl bg-neutral-100 p-1.5">
          <button
            onClick={() => switchTab("personal")}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-4 text-sm font-bold transition-all ${
              activeTab === "personal"
                ? "bg-black text-white shadow-sm"
                : "text-neutral-500 hover:text-black"
            }`}
          >
            <UserRound className="h-4 w-4" />
            Personal
          </button>

          <button
            onClick={() => switchTab("professional")}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-4 text-sm font-bold transition-all ${
              activeTab === "professional"
                ? "bg-black text-white shadow-sm"
                : "text-neutral-500 hover:text-black"
            }`}
          >
            <BriefcaseBusiness className="h-4 w-4" />
            Professional
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >

            {/* Progress Card */}
            <div className="mb-7 rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">
                    Your progress
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Answer at least 2 of 7 questions
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-2xl font-bold tabular-nums">
                    {answeredCount}/7
                  </p>
                  <p className="text-xs text-neutral-500">
                    Questions answered
                  </p>
                </div>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-neutral-100">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.4 }}
                  className="h-full rounded-full bg-black"
                />
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs font-semibold">
                {answeredCount >= 2 ? (
                  <>
                    <CircleCheck className="h-4 w-4 text-green-600" />
                    <span className="text-green-700">
                      Minimum requirement completed
                    </span>
                  </>
                ) : (
                  <>
                    <MessageSquareText className="h-4 w-4 text-neutral-400" />
                    <span className="text-neutral-500">
                      {2 - answeredCount} more answers required
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Questions */}
            <div className="mb-8">
              <div className="mb-5">
                <h2 className="text-xl font-bold">
                  {activeTab === "personal"
                    ? "Get to know you"
                    : "Your professional journey"}
                </h2>

                <p className="mt-1 text-sm text-neutral-500">
                  You don't need to answer everything. Choose what
                  best represents you.
                </p>
              </div>

              {isLoading ? (
                <div className="flex min-h-64 flex-col items-center justify-center gap-3">
                  <Loader2 className="h-7 w-7 animate-spin" />
                  <p className="text-sm text-neutral-500">
                    Loading questions...
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {questions.map((question, index) => {
                    const answered = !!answers[question._id]?.trim();

                    return (
                      <motion.div
                        key={question._id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.3,
                          delay: index * 0.04,
                        }}
                        className={`rounded-2xl border p-5 transition-colors sm:p-6 ${
                          answered
                            ? "border-black bg-neutral-50"
                            : "border-black/10 bg-white hover:border-black/30"
                        }`}
                      >
                        <div className="mb-4 flex items-start gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-black text-xs font-bold text-white">
                            {String(index + 1).padStart(2, "0")}
                          </div>

                          <div className="min-w-0 flex-1">
                            <h3 className="text-sm font-bold leading-6 sm:text-base">
                              {question.question}
                            </h3>

                            <p className="mt-1 text-xs text-neutral-500">
                              {answered ? "Answered" : "Optional"}
                            </p>
                          </div>

                          {answered && (
                            <Check className="h-5 w-5 shrink-0 text-green-600" />
                          )}
                        </div>

                        <textarea
                          value={answers[question._id] || ""}
                          onChange={(e) =>
                            handleAnswerChange(
                              question._id,
                              e.target.value
                            )
                          }
                          maxLength={500}
                          rows={3}
                          placeholder="Write your answer here..."
                          className="w-full resize-none rounded-xl border border-black/10 bg-white px-4 py-3 text-sm leading-6 text-black outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-1 focus:ring-black"
                        />

                        <div className="mt-2 text-right text-[11px] text-neutral-400">
                          {(answers[question._id] || "").length}/500
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Alerts */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                >
                  {error}
                </motion.div>
              )}

              {success && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-5 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
                >
                  <Check className="h-4 w-4" />
                  {success}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Generate Button */}
            <button
              onClick={handleGenerateBio}
              disabled={answeredCount < 2 || isBusy || isLoading}
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-black px-6 py-4 text-sm font-bold text-white transition-all hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isBusy ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  {isSaving ? "Saving answers..." : "Generating your bio..."}
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  Generate {activeTab === "personal" ? "Personal" : "Professional"} Bio
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            {/* Generated Bio */}
            <AnimatePresence>
              {currentBio && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-10 overflow-hidden rounded-3xl border border-black/10 bg-neutral-50"
                >
                  <div className="flex items-center justify-between border-b border-black/10 px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black text-white">
                        <FileText className="h-5 w-5" />
                      </div>

                      <div>
                        <h3 className="text-sm font-bold">
                          Your generated bio
                        </h3>
                        <p className="mt-1 text-xs text-neutral-500">
                          {activeTab === "personal"
                            ? "Personal profile"
                            : "Professional profile"}
                        </p>
                      </div>
                    </div>

                    {!isEditingBio && (
                      <button
                        onClick={() => setIsEditingBio(true)}
                        className="flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-bold transition hover:bg-black hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                    )}
                  </div>

                  <div className="p-6 sm:p-8">
                    {isEditingBio ? (
                      <>
                        <textarea
                          value={currentBio}
                          onChange={(e) => setBio(e.target.value)}
                          maxLength={1000}
                          rows={7}
                          className="w-full resize-none rounded-2xl border border-black/10 bg-white p-4 text-sm leading-7 outline-none focus:border-black"
                        />

                        <div className="mt-2 text-right text-xs text-neutral-400">
                          {currentBio.length}/1000
                        </div>

                        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                          <button
                            onClick={handleSaveBio}
                            disabled={isSaving}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-bold text-white hover:bg-neutral-800 disabled:opacity-50"
                          >
                            {isSaving ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Save className="h-4 w-4" />
                            )}
                            Save Changes
                          </button>

                          <button
                            onClick={() => setIsEditingBio(false)}
                            className="rounded-xl border border-black/10 bg-white px-5 py-3 text-sm font-bold hover:bg-neutral-100"
                          >
                            Cancel
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="whitespace-pre-wrap text-base font-medium leading-8 text-neutral-800">
                          {currentBio}
                        </p>

                        <div className="mt-6 flex items-center justify-between border-t border-black/10 pt-5">
                          <span className="text-xs text-neutral-500">
                            {currentBio.length} characters
                          </span>

                          <button
                            onClick={handleGenerateBio}
                            disabled={isBusy}
                            className="flex items-center gap-2 text-xs font-bold text-black transition hover:opacity-60 disabled:opacity-40"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Regenerate
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </motion.div>
        </AnimatePresence>

        {/* Footer */}
        <div className="mt-10 flex items-center justify-center gap-2 border-t border-black/10 pt-6 text-xs text-neutral-400">
          <Sparkles className="h-3.5 w-3.5" />
          Your story. Your identity. Your CoFinder profile.
        </div>

      </div>
    </main>
  );
}
