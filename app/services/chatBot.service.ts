import api from "../lib/axios";

export interface BotUser {
  _id: string;
  name: string;
  displayName?: string;
  username?: string;
  archetype: string;
  about?: string;
  location?: string;
  profileImage?: string;
  profileImageType?: "avatar" | "image";
  profileLink?: string;
}

export interface ChatAIResponse {
  success: boolean;
  reply: string;
  users?: BotUser[];
  archetype?: string | null;
}

export const chatWithAI = async (data: {
  message: string;
  history?: {
    role: "user" | "assistant";
    content: string;
  }[];
  userId?: string;
}): Promise<ChatAIResponse> => {
  const response = await api.post("/ai/chat", data);

  return response.data;
};
