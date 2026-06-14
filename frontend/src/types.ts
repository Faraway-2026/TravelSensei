export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  threadId?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  timestamp: number;
  messages: ChatMessage[];
}
