import { z } from "zod";

// Gmail message data structures
export interface GmailMessage {
  id: string;
  threadId: string;
  sender: string;
  senderEmail: string;
  subject: string;
  snippet: string;
  timestamp: number;
  labelIds: string[];
}

export interface SortAction {
  messageId: string;
  action: "important" | "reply" | "unsubscribe" | "trash";
  previousLabelIds?: string[];
}

// API request/response schemas
export const labelMessageSchema = z.object({
  messageId: z.string(),
  action: z.enum(["important", "reply", "unsubscribe", "trash"]),
});

export const undoActionSchema = z.object({
  messageId: z.string(),
  previousLabelIds: z.array(z.string()).optional(),
});

export type LabelMessageRequest = z.infer<typeof labelMessageSchema>;
export type UndoActionRequest = z.infer<typeof undoActionSchema>;

// Hand tracking data structures
export interface HandPosition {
  x: number; // normalized 0-1
  y: number; // normalized 0-1
  confidence: number;
}

export interface GestureType {
  type: "thumbs_down" | "open_palm" | null;
  confidence: number;
}

export type CornerZone = "top-left" | "top-right" | "bottom-left" | "bottom-right" | null;

// API response types
export interface GmailMessagesResponse {
  messages?: GmailMessage[];
  isDemoMode?: boolean;
  scopeError?: string;
}
