"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Zap,
  Users,
  Clock,
  MessageCircle,
  VolumeX,
  Rocket,
  Briefcase,
  Wallet,
  Award,
  HelpCircle,
  Plus,
  Heart,
  MessageSquare,
  ArrowUp,
  Bookmark,
  Send,
  CheckCircle2,
  Globe,
  LogOut,
  MoreVertical,
  Pencil,
  X,
  File,
  Ban,
  Tag,
  Check,
} from "lucide-react";
import { FaDiscord, FaGithub, FaLinkedin, FaTwitter } from "react-icons/fa";
import { authStore } from "@/app/store/authStore";
import { useRouter } from "next/navigation";
import MyPostsPage from "../create-post/page";
import IdeaTagEditor from "../create-post/comp/IdeaTagEditor";

/* ------------------------------------------------------------------ */
/* Static Data                                                        */
/* ------------------------------------------------------------------ */

const TABS = ["Personal", "Professional", "Ideas"] as const;
type Tab = (typeof TABS)[number];

const personalTraits = [
  { icon: Zap, label: "Early Bird", detail: "Sharpest before 9am" },
  {
    icon: Users,
    label: "Constant Collaboration",
    detail: "Thinks out loud, with others",
  },
  {
    icon: Clock,
    label: "20-40 hrs/wk",
    detail: "Sustainable pace by design",
  },
  {
    icon: MessageCircle,
    label: "Address Immediately",
    detail: "No letting it fester",
  },
  {
    icon: VolumeX,
    label: "Go Quiet & Solve",
    detail: "Disappears, returns with answers",
  },
];

const professionalTraits = [
  {
    icon: Rocket,
    label: "Makes fast, breaks faster",
    detail: "Bias toward shipping",
  },
  {
    icon: Briefcase,
    label: "Consultant background",
    detail: "6 years client-side",
  },
  {
    icon: Wallet,
    label: "Bootstrapping",
    detail: "No outside capital, yet",
  },
  {
    icon: Award,
    label: "Third build",
    detail: "Two prior exits, one shutdown",
  },
  {
    icon: HelpCircle,
    label: "No prior co-founder",
    detail: "First time sharing the wheel",
  },
];

const initialIdeas = [
  {
    id: "fieldnote",
    title: "Fieldnote",
    tag: "Voice-first CRM",
    body: "A CRM that solo consultants talk to instead of type into. Every call gets summarized, logged, and turned into a follow-up draft automatically — no more Sunday-night data entry.",
    likes: 172,
    comments: 24,
    votes: 51,
  },
  {
    id: "harbor",
    title: "Harbor",
    tag: "Freelancer marketplace",
    body: "A waiting room for freelancers between contracts. Instead of another job board, Harbor matches idle capacity with short, paid diagnostic gigs — a way to stay sharp and paid while you look.",
    likes: 96,
    comments: 11,
    votes: 33,
  },
];

/* ------------------------------------------------------------------ */
/* Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<Tab>("Personal");

  const [ideas, setIdeas] = useState(initialIdeas);

  const [likedIdeas, setLikedIdeas] = useState<Record<string, boolean>>({});
  const [votedIdeas, setVotedIdeas] = useState<Record<string, boolean>>({});
  const [bookmarkedIdeas, setBookmarkedIdeas] = useState<
    Record<string, boolean>
  >({});

  const [isMessageSent, setIsMessageSent] = useState(false);

  // Mobile edit menu
  const [isEditMenuOpen, setIsEditMenuOpen] = useState(false);

  // Profile tags editor
  const [editingProfileTags, setEditingProfileTags] = useState(false);
  const [draftProfileTags, setDraftProfileTags] = useState<string[]>([]);
  const [savingProfileTags, setSavingProfileTags] = useState(false);

  const appRouter = useRouter();

  const {
    user,
    loading,
    fetchProfile,
    fetchProfessionalProfile,
    professionalProfile,
    professionalProfileLoading,
    updateProfileTags,
  } = authStore();

  useEffect(() => {
    setDraftProfileTags((user?.profileTags || []).slice(0, 5));
  }, [user?.profileTags]);

  useEffect(() => {
    fetchProfile();
    fetchProfessionalProfile();
  }, []);

  const links = [
    {
      icon: FaTwitter,
      label: "X",
      href: professionalProfile?.socialLinks?.twitter,
    },
    {
      icon: FaGithub,
      label: "GitHub",
      href: professionalProfile?.socialLinks?.github,
    },
    {
      icon: FaLinkedin,
      label: "LinkedIn",
      href: professionalProfile?.socialLinks?.linkedin,
    },
    {
      icon: FaDiscord,
      label: "Website",
      href: professionalProfile?.socialLinks?.portfolio,
    },
  ];

  const handleEditProfile = () => {
    setIsEditMenuOpen(false);
    appRouter.push("/profile/edit");
  };

  const toggleLike = (id: string) => {
    setLikedIdeas((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));

    setIdeas((prev) =>
      prev.map((idea) =>
        idea.id === id
          ? {
              ...idea,
              likes: idea.likes + (likedIdeas[id] ? -1 : 1),
            }
          : idea,
      ),
    );
  };

  /* -------------------------------------------------------------- */
  /* Vote                                                             */
  /* -------------------------------------------------------------- */

  const toggleVote = (id: string) => {
    setVotedIdeas((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));

    setIdeas((prev) =>
      prev.map((idea) =>
        idea.id === id
          ? {
              ...idea,
              votes: idea.votes + (votedIdeas[id] ? -1 : 1),
            }
          : idea,
      ),
    );
  };

  /* -------------------------------------------------------------- */
  /* Bookmark                                                        */
  /* -------------------------------------------------------------- */

  const toggleBookmark = (id: string) => {
    setBookmarkedIdeas((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  /* -------------------------------------------------------------- */
  /* Message                                                         */
  /* -------------------------------------------------------------- */

  const handleSendMessage = () => {
    setIsMessageSent(true);

    appRouter.push("/chat");

    setTimeout(() => {
      setIsMessageSent(false);
    }, 3000);
  };

  /* -------------------------------------------------------------- */
  /* Loading                                                         */
  /* -------------------------------------------------------------- */

  if (loading && !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-black border-t-transparent" />

          <p className="text-sm font-medium text-neutral-500">
            Loading profile...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-white font-sans text-black antialiased selection:bg-black selection:text-white">
      <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-12 lg:grid-cols-[360px_1fr] lg:py-20">
        {/* ---------------------------------------------------- */}
        {/* PROFILE SIDEBAR                                      */}
        {/* ---------------------------------------------------- */}

        <motion.aside
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="sticky top-12 h-fit"
        >
          <div className="relative flex flex-col items-center rounded-3xl border border-black/10 bg-white p-8 text-black shadow-sm">
            {/* ================================================== */}
            {/* DESKTOP EDIT BUTTON                                */}
            {/* ================================================== */}

            <div className="absolute right-6 top-6 hidden items-center gap-2 sm:flex">
              <button
                onClick={() => appRouter.push("/blocked-users")}
                title="Blocked Users"
                className="flex items-center gap-1.5 rounded-full border border-black/10 bg-neutral-50 px-3 py-2 text-xs font-bold text-neutral-700 transition-all hover:bg-black hover:text-white"
              >
                <Ban className="h-3.5 w-3.5" />
                Blocked
              </button>
              <button
                onClick={handleEditProfile}
                className="flex items-center gap-2 rounded-full border border-black/10 bg-neutral-50 px-4 py-2 text-xs font-bold text-black transition-all hover:bg-black hover:text-white"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
            </div>

            {/* ================================================== */}
            {/* MOBILE THREE DOTS                                  */}
            {/* ================================================== */}

            <div className="absolute right-4 top-4 sm:hidden">
              <button
                onClick={() => setIsEditMenuOpen((prev) => !prev)}
                aria-label="Profile options"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-neutral-50 text-black transition hover:bg-black hover:text-white"
              >
                <MoreVertical className="h-5 w-5" />
              </button>

              {/* Mobile Popup */}
              <AnimatePresence>
                {isEditMenuOpen && (
                  <>
                    {/* Click outside */}
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsEditMenuOpen(false)}
                    />

                    <motion.div
                      initial={{
                        opacity: 0,
                        scale: 0.95,
                        y: -5,
                      }}
                      animate={{
                        opacity: 1,
                        scale: 1,
                        y: 0,
                      }}
                      exit={{
                        opacity: 0,
                        scale: 0.95,
                        y: -5,
                      }}
                      transition={{
                        duration: 0.15,
                      }}
                      className="absolute right-0 top-11 z-50 w-44 overflow-hidden rounded-2xl border border-black/10 bg-white p-1.5 shadow-xl"
                    >
                      <button
                        onClick={handleEditProfile}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-black transition hover:bg-neutral-100"
                      >
                        <Pencil className="h-4 w-4" />
                        Edit Profile
                      </button>

                      <button
                        onClick={() => appRouter.push("/saved-posts")}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-black transition hover:bg-neutral-100"
                      >
                        <File className="h-4 w-4" />
                        Saved Posts
                      </button>

                      <button
                        onClick={() => appRouter.push("/blocked-users")}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-black transition hover:bg-neutral-100"
                      >
                        <Ban className="h-4 w-4" />
                        Blocked Users
                      </button>

                      <button
                        onClick={() => setIsEditMenuOpen(false)}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-neutral-500 transition hover:bg-neutral-100"
                      >
                        <X className="h-4 w-4" />
                        Close
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* ================================================== */}
            {/* Avatar                                             */}
            {/* ================================================== */}

            <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border border-black/10 bg-neutral-100 text-4xl">
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{user?.name?.charAt(0)?.toUpperCase() || "👤"}</span>
              )}
            </div>

            {/* ================================================== */}
            {/* User Details                                      */}
            {/* ================================================== */}

            <div className="mt-6 w-full text-center">
              {/* Username / Name */}
              <div className="inline-block rounded-full bg-black px-6 py-2 text-sm font-semibold text-white">
                {user?.name || "Username"}
              </div>

              {/* Relevant Profile Tags (up to 5) */}
              <div className="mt-3">
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {(user?.profileTags || []).slice(0, 5).map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        appRouter.push(
                          `/explore?tag=${encodeURIComponent(tag)}`,
                        )
                      }
                      className="rounded-full border border-black/10 bg-neutral-100 px-2.5 py-1 text-[11px] font-semibold text-neutral-800 transition hover:bg-black hover:text-white"
                    >
                      #{tag}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      setDraftProfileTags((user?.profileTags || []).slice(0, 5));
                      setEditingProfileTags((prev) => !prev);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-dashed border-neutral-300 px-2.5 py-1 text-[10px] font-semibold text-neutral-500 transition hover:border-black hover:text-black"
                  >
                    <Pencil className="h-2.5 w-2.5" />
                    {user?.profileTags?.length ? "Edit tags" : "Add tags"}
                  </button>
                </div>

                {editingProfileTags && (
                  <div className="mt-4 text-left">
                    <IdeaTagEditor
                      tags={draftProfileTags}
                      onTagsChange={setDraftProfileTags}
                      maxTags={5}
                      showVisibility={false}
                      showAutoExtract={false}
                      label="Profile Tags"
                      disabled={savingProfileTags}
                      resetting={savingProfileTags}
                      onResetToAuto={async () => {
                        try {
                          setSavingProfileTags(true);
                          await updateProfileTags({ resetToAuto: true });
                          setEditingProfileTags(false);
                        } finally {
                          setSavingProfileTags(false);
                        }
                      }}
                    />

                    <div className="mt-2.5 flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={savingProfileTags}
                        onClick={() => setEditingProfileTags(false)}
                        className="rounded-xl border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={savingProfileTags}
                        onClick={async () => {
                          try {
                            setSavingProfileTags(true);
                            await updateProfileTags({ tags: draftProfileTags });
                            setEditingProfileTags(false);
                          } finally {
                            setSavingProfileTags(false);
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-black px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {savingProfileTags ? "Saving..." : "Save tags"}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Email */}
              {user?.email && (
                <p className="mt-3 text-xs text-neutral-500">{user.email}</p>
              )}

              {/* Completion */}
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-neutral-600">
                    Profile Completion
                  </span>

                  <span className="font-bold text-black">
                    {user?.completionStatus || 0}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-neutral-100">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${user?.completionStatus || 0}%`,
                    }}
                    transition={{
                      duration: 0.8,
                      ease: "easeOut",
                    }}
                    className="h-full rounded-full bg-black"
                  />
                </div>
              </div>
            </div>

            {/* ================================================== */}
            {/* Tab Pill Selector                                 */}
            {/* ================================================== */}

            <div className="mt-8 flex w-full justify-between rounded-full bg-neutral-100 p-1.5">
              {TABS.map((tab) => {
                const isActive = activeTab === tab;

                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className="relative flex-1 rounded-full py-2 text-xs font-bold transition-colors duration-200 focus:outline-none"
                    style={{
                      color: isActive ? "#ffffff" : "#000000",
                    }}
                  >
                    <span className="relative z-10">{tab}</span>

                    {isActive && (
                      <motion.div
                        layoutId="active-tab-indicator"
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 35,
                        }}
                        className="absolute inset-0 z-0 rounded-full bg-black"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* ================================================== */}
            {/* Social Links                                      */}
            {/* ================================================== */}

            <div className="mt-6 flex items-center justify-center gap-3">
              {links.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-neutral-50 text-black transition-colors hover:bg-black hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>

            {/* ================================================== */}
            {/* Message                                           */}
            {/* ================================================== */}

            <button
              onClick={handleSendMessage}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-black py-3 text-xs font-bold tracking-wide text-white transition-opacity hover:opacity-90"
            >
              {isMessageSent ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Loading Chats...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send Message
                </>
              )}
            </button>
          </div>

          {/* ==================================================== */}
          {/* Desktop Logout                                      */}
          {/* ==================================================== */}

          <div className="mx-auto mt-5 hidden w-2/3 sm:block">
            <button
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-5 rounded-xl border border-zinc-200 bg-black px-4 py-2.5 text-sm font-semibold text-white transition hover:border-black hover:bg-zinc-50 hover:text-black active:scale-95"
            >
              Logout
              <LogOut />
            </button>
          </div>
        </motion.aside>

        {/* ---------------------------------------------------- */}
        {/* MAIN CONTENT                                         */}
        {/* ---------------------------------------------------- */}

        <div className="relative mb-10 sm:m-0">
          <AnimatePresence mode="wait">
            {/* ================================================== */}
            {/* PERSONAL                                          */}
            {/* ================================================== */}

            {activeTab === "Personal" && (
              <TabPanel key="personal">
                <SectionHeader
                  title="Personal Blueprint"
                  subtitle="Working style & personal dynamics"
                />

                <TraitList traits={personalTraits} />

                <BioBlocks
                  personalBio={user?.personalProfile?.bio || ""}
                  professionalBio={user?.professionalProfile?.bio || ""}
                  router={appRouter}
                />
              </TabPanel>
            )}

            {/* ================================================== */}
            {/* PROFESSIONAL                                      */}
            {/* ================================================== */}

            {activeTab === "Professional" && (
              <TabPanel key="professional">
                <SectionHeader
                  title="Professional Track Record"
                  subtitle="Proven execution & core competencies"
                />

                <TraitList traits={professionalTraits} />

               
              </TabPanel>
            )}

            {/* ================================================== */}
            {/* IDEAS                                             */}
            {/* ================================================== */}

            {activeTab === "Ideas" && (
              <TabPanel key="ideas">
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <MyPostsPage />
                </div>
              </TabPanel>
            )}
          </AnimatePresence>

          {/* ==================================================== */}
          {/* Mobile Logout                                        */}
          {/* ==================================================== */}

          <div className="mx-auto mb-5 mt-5 block w-full sm:hidden">
            <button
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-5 rounded-xl border border-zinc-200 bg-black px-4 py-2.5 text-sm font-semibold text-white transition hover:border-black hover:bg-zinc-50 hover:text-black active:scale-95"
            >
              Logout
              <LogOut />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Sub-components                                                     */
/* ------------------------------------------------------------------ */

function SectionHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-6">
      <h2 className="text-3xl font-bold tracking-tight text-black">{title}</h2>

      <p className="mt-1 text-sm text-neutral-500">{subtitle}</p>
    </div>
  );
}

function TabPanel({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 10,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={{
        opacity: 0,
        y: -10,
      }}
      transition={{
        duration: 0.3,
      }}
    >
      {children}
    </motion.div>
  );
}

function TraitList({
  traits,
}: {
  traits: {
    icon: React.ElementType;
    label: string;
    detail: string;
  }[];
}) {
  return (
    <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
      <div className="divide-y divide-black/10">
        {traits.map(({ icon: Icon, label }, i) => (
          <div
            key={i}
            className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0"
          >
            <Icon className="h-5 w-5 shrink-0 text-black" />

            <span className="text-sm font-semibold text-black">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BioBlocks({
  personalBio,
  professionalBio,
  router,
}: {
  personalBio?: string;
  professionalBio?: string;
  router: ReturnType<typeof useRouter>;
}) {
  return (
    <div className="mt-6 flex flex-col gap-4">
      {/* Personal Bio */}
      <div className="rounded-3xl border border-black/10 bg-neutral-100 p-7 text-black">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-bold tracking-tight text-neutral-600">
            Personal Profile
          </p>

          <button
            onClick={() => router.push("/profile/bio")}
            className="flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-bold transition hover:bg-black hover:text-white"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Bio
          </button>
        </div>

        <p className="mt-4 whitespace-pre-wrap text-base font-semibold leading-relaxed">
          {personalBio ||
            "Tell potential co-founders about your personality, interests and what makes you unique."}
        </p>
      </div>

      {/* Professional Bio */}
      <div className="rounded-3xl bg-black p-7 text-white">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-bold tracking-tight text-neutral-400">
            Professional Profile
          </p>

          <button
            onClick={() => router.push("/profile/bio")}
            className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white hover:text-black"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Bio
          </button>
        </div>

        <p className="mt-4 whitespace-pre-wrap text-base font-semibold leading-relaxed">
          {professionalBio ||
            "Share your professional journey, skills, experience and career goals."}
        </p>
      </div>
    </div>
  );
}
