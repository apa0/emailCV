import { z } from "zod";
import { pgTable, serial, varchar, text, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

// Database tables
export const userPreferences = pgTable("user_preferences", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull().default("default"),
  cornerTopLeft: varchar("corner_top_left", { length: 255 }).notNull().default("reply"),
  cornerTopRight: varchar("corner_top_right", { length: 255 }).notNull().default("important"),
  cornerBottomLeft: varchar("corner_bottom_left", { length: 255 }).notNull().default("readlater"),
  cornerBottomRight: varchar("corner_bottom_right", { length: 255 }).notNull().default("trash"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const sortingStatistics = pgTable("sorting_statistics", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull().default("default"),
  messageId: varchar("message_id", { length: 255 }).notNull(),
  action: varchar("action", { length: 50 }).notNull(),
  corner: varchar("corner", { length: 50 }).notNull(),
  emailSubject: text("email_subject"),
  emailSender: varchar("email_sender", { length: 255 }),
  emailSnippet: text("email_snippet"),
  sortedAt: timestamp("sorted_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSortingStatisticsSchema = createInsertSchema(sortingStatistics).omit({
  id: true,
  sortedAt: true,
});

// Types
export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
export type SortingStatistics = typeof sortingStatistics.$inferSelect;
export type InsertSortingStatistics = z.infer<typeof insertSortingStatisticsSchema>;

// Gmail message data structures
export interface GmailMessage {
  id: string;
  threadId: string;
  sender: string;
  senderEmail: string;
  subject: string;
  snippet: string;
  body?: string; // Full email body content
  timestamp: number;
  labelIds: string[];
}

export interface SortAction {
  messageId: string;
  action: string;
  previousLabelIds?: string[];
}

// API request/response schemas
export const labelMessageSchema = z.object({
  messageId: z.string(),
  action: z.string().min(1),
  corner: z.string().optional(), // Corner zone for accurate statistics tracking
  emailSubject: z.string().optional(),
  emailSender: z.string().optional(),
  emailSnippet: z.string().optional(),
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
  type: "thumbs_down" | "thumbs_up" | "open_palm" | null;
  confidence: number;
}

export type CornerZone = "top-left" | "top-right" | "bottom-left" | "bottom-right" | null;

// API response types
export interface GmailMessagesResponse {
  messages?: GmailMessage[];
  isDemoMode?: boolean;
  scopeError?: string;
}
