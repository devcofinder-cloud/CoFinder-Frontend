import { create } from "zustand";
import {
  BlockedUserItem,
  BlockStatus,
  CreateReportPayload,
  blockUser as blockUserApi,
  unblockUser as unblockUserApi,
  getBlockedUsers as getBlockedUsersApi,
  getBlockStatus as getBlockStatusApi,
  reportContent as reportContentApi,
} from "../services/safety.service";

interface SafetyState {
  blockedUsers: BlockedUserItem[];
  loadingBlockedUsers: boolean;
  blockStatusMap: Record<string, BlockStatus>;
  blockingUserId: string | null;
  submittingReport: boolean;

  fetchBlockedUsers: () => Promise<void>;
  fetchBlockStatus: (userId: string) => Promise<BlockStatus | null>;
  setBlockStatus: (userId: string, status: BlockStatus) => void;
  blockUser: (userId: string) => Promise<boolean>;
  unblockUser: (userId: string) => Promise<boolean>;
  submitReport: (
    payload: CreateReportPayload,
  ) => Promise<{ success: boolean; message?: string }>;
}

export const useSafetyStore = create<SafetyState>((set) => ({
  blockedUsers: [],
  loadingBlockedUsers: false,
  blockStatusMap: {},
  blockingUserId: null,
  submittingReport: false,

  fetchBlockedUsers: async () => {
    try {
      set({ loadingBlockedUsers: true });
      const res = await getBlockedUsersApi();
      const list = Array.isArray(res?.data) ? res.data : [];
      set({ blockedUsers: list });
    } catch (error) {
      console.error("Failed to fetch blocked users:", error);
      set({ blockedUsers: [] });
    } finally {
      set({ loadingBlockedUsers: false });
    }
  },

  fetchBlockStatus: async (userId: string) => {
    if (!userId) return null;
    try {
      const res = await getBlockStatusApi(userId);
      const status: BlockStatus = res?.data || {
        isBlockedByMe: false,
        hasBlockedMe: false,
        isBlocked: false,
      };
      set((state) => ({
        blockStatusMap: {
          ...state.blockStatusMap,
          [userId]: status,
        },
      }));
      return status;
    } catch (error) {
      console.error("Failed to fetch block status:", error);
      return null;
    }
  },

  setBlockStatus: (userId, status) => {
    set((state) => ({
      blockStatusMap: {
        ...state.blockStatusMap,
        [userId]: status,
      },
    }));
  },

  blockUser: async (userId: string) => {
    if (!userId) return false;
    try {
      set({ blockingUserId: userId });
      await blockUserApi(userId);
      set((state) => ({
        blockStatusMap: {
          ...state.blockStatusMap,
          [userId]: {
            ...(state.blockStatusMap[userId] || { hasBlockedMe: false }),
            isBlockedByMe: true,
            isBlocked: true,
          },
        },
      }));
      return true;
    } catch (error) {
      console.error("Failed to block user:", error);
      return false;
    } finally {
      set({ blockingUserId: null });
    }
  },

  unblockUser: async (userId: string) => {
    if (!userId) return false;
    try {
      set({ blockingUserId: userId });
      await unblockUserApi(userId);
      set((state) => {
        const prev = state.blockStatusMap[userId] || { hasBlockedMe: false };
        return {
          blockedUsers: state.blockedUsers.filter((u) => u._id !== userId),
          blockStatusMap: {
            ...state.blockStatusMap,
            [userId]: {
              ...prev,
              isBlockedByMe: false,
              isBlocked: !!prev.hasBlockedMe,
            },
          },
        };
      });
      return true;
    } catch (error) {
      console.error("Failed to unblock user:", error);
      return false;
    } finally {
      set({ blockingUserId: null });
    }
  },

  submitReport: async (payload: CreateReportPayload) => {
    try {
      set({ submittingReport: true });
      const res = await reportContentApi(payload);
      if (payload.alsoBlock && payload.reportedUserId) {
        set((state) => ({
          blockStatusMap: {
            ...state.blockStatusMap,
            [payload.reportedUserId]: {
              ...(state.blockStatusMap[payload.reportedUserId] || {
                hasBlockedMe: false,
              }),
              isBlockedByMe: true,
              isBlocked: true,
            },
          },
        }));
      }
      return {
        success: true,
        message: res?.message || "Report submitted successfully",
      };
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        "Failed to submit report. Please try again.";
      return { success: false, message: msg };
    } finally {
      set({ submittingReport: false });
    }
  },
}));
