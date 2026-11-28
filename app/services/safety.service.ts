import api from "../lib/axios";

export type ReportTargetType = "user" | "conversation" | "post";

export type ReportReason =
  | "spam"
  | "harassment"
  | "inappropriate_content"
  | "fake_profile"
  | "scam"
  | "hate_speech"
  | "other";

export interface BlockStatus {
  isBlockedByMe: boolean;
  hasBlockedMe: boolean;
  isBlocked: boolean;
}

export interface BlockedUserItem {
  _id: string;
  name: string;
  username?: string;
  displayName?: string;
  email?: string;
  profileImage?: string | null;
  profileImageType?: "avatar" | "image";
  archetype?: string;
  location?: string;
}

export interface CreateReportPayload {
  reportedUserId: string;
  targetType?: ReportTargetType;
  conversationId?: string;
  postId?: string;
  reason: ReportReason;
  description?: string;
  alsoBlock?: boolean;
}

export const blockUser = async (userId: string) => {
  const response = await api.post(`/safety/block/${userId}`);
  return response.data;
};

export const unblockUser = async (userId: string) => {
  const response = await api.delete(`/safety/block/${userId}`);
  return response.data;
};

export const getBlockedUsers = async () => {
  const response = await api.get("/safety/blocked");
  return response.data;
};

export const getBlockStatus = async (userId: string) => {
  const response = await api.get(`/safety/block-status/${userId}`);
  return response.data;
};

export const reportContent = async (payload: CreateReportPayload) => {
  const response = await api.post("/safety/report", payload);
  return response.data;
};

export const getMyReports = async () => {
  const response = await api.get("/safety/my-reports");
  return response.data;
};
