"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Ban, Loader2, ShieldCheck } from "lucide-react";
import { useSafetyStore } from "@/app/store/safetyStore";
import { BlockConfirmModal } from "@/app/components/ui/SafetyModals";
import CustomToast from "@/app/(protected)/explore/comp/CustomToast";

export default function BlockedUsersPage() {
  const router = useRouter();
  const {
    blockedUsers,
    loadingBlockedUsers,
    blockingUserId,
    fetchBlockedUsers,
    unblockUser,
  } = useSafetyStore();

  const [confirmUser, setConfirmUser] = useState<{
    _id: string;
    name: string;
  } | null>(null);

  const [toast, setToast] = useState({
    isOpen: false,
    message: "",
    type: "success" as "success" | "error",
  });

  useEffect(() => {
    fetchBlockedUsers();
  }, [fetchBlockedUsers]);

  const handleConfirmUnblock = async () => {
    if (!confirmUser) return;

    const ok = await unblockUser(confirmUser._id);
    if (ok) {
      setToast({
        isOpen: true,
        message: `${confirmUser.name} has been unblocked`,
        type: "success",
      });
      setConfirmUser(null);
    } else {
      setToast({
        isOpen: true,
        message: "Failed to unblock user",
        type: "error",
      });
    }
  };

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-950">
      <CustomToast
        isOpen={toast.isOpen}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((prev) => ({ ...prev, isOpen: false }))}
      />

      <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-3xl items-center gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-base font-bold text-zinc-950">Blocked Users</h1>
            <p className="text-xs text-zinc-500">
              Manage accounts you have blocked
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {loadingBlockedUsers ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-zinc-200 bg-white py-20">
            <Loader2 size={26} className="animate-spin text-zinc-400" />
            <p className="mt-3 text-sm text-zinc-500">
              Loading blocked accounts...
            </p>
          </div>
        ) : blockedUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500">
              <ShieldCheck size={24} />
            </div>
            <h2 className="text-base font-semibold text-zinc-900">
              No blocked users
            </h2>
            <p className="mt-1 max-w-sm text-xs text-zinc-500">
              When you block someone from a chat, profile, or post, they will
              appear here and you can unblock them anytime.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
            {blockedUsers.map((user) => (
              <div
                key={user._id}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  {user.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user.name}
                      className="h-11 w-11 shrink-0 rounded-full border border-zinc-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-xs font-bold text-white">
                      {user.name?.slice(0, 2).toUpperCase() || "U"}
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-950">
                      {user.displayName || user.name}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {user.username ? `@${user.username}` : user.archetype || "Member"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setConfirmUser({
                      _id: user._id,
                      name: user.displayName || user.name,
                    })
                  }
                  disabled={blockingUserId === user._id}
                  className="flex shrink-0 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 transition hover:border-zinc-950 hover:bg-zinc-950 hover:text-white disabled:opacity-50"
                >
                  <Ban size={13} />
                  Unblock
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <BlockConfirmModal
        isOpen={!!confirmUser}
        onClose={() => setConfirmUser(null)}
        userName={confirmUser?.name}
        isBlocked={true}
        loading={!!blockingUserId}
        onConfirm={handleConfirmUnblock}
      />
    </main>
  );
}
