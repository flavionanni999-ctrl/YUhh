import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Conversations table - stores chat sessions
export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  language: varchar("language", { length: 2 }).notNull().default("en"), // 'en' or 'fr'
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Messages table - stores individual chat messages
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 20 }).notNull(), // 'user' or 'assistant'
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Uploaded files table
export const uploadedFiles = pgTable("uploaded_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(),
  subject: varchar("subject", { length: 50 }), // math, science, language, history, other
  extractedText: text("extracted_text"), // Text extracted from PDFs/images
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow(),
});

// Quizzes table
export const quizzes = pgTable("quizzes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  fileId: varchar("file_id").references(() => uploadedFiles.id, { onDelete: "set null" }),
  questions: jsonb("questions").notNull(), // Array of question objects
  language: varchar("language", { length: 2 }).notNull().default("en"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Study guides table
export const studyGuides = pgTable("study_guides", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  fileId: varchar("file_id").references(() => uploadedFiles.id, { onDelete: "set null" }),
  content: text("content").notNull(), // Markdown formatted content
  language: varchar("language", { length: 2 }).notNull().default("en"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Flashcards table
export const flashcards = pgTable("flashcards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  deckTitle: text("deck_title").notNull(),
  fileId: varchar("file_id").references(() => uploadedFiles.id, { onDelete: "set null" }),
  cards: jsonb("cards").notNull(), // Array of {front, back} objects
  language: varchar("language", { length: 2 }).notNull().default("en"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Relations
export const conversationsRelations = relations(conversations, ({ many }) => ({
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
}));

export const uploadedFilesRelations = relations(uploadedFiles, ({ many }) => ({
  quizzes: many(quizzes),
  studyGuides: many(studyGuides),
  flashcards: many(flashcards),
}));

export const quizzesRelations = relations(quizzes, ({ one }) => ({
  file: one(uploadedFiles, {
    fields: [quizzes.fileId],
    references: [uploadedFiles.id],
  }),
}));

export const studyGuidesRelations = relations(studyGuides, ({ one }) => ({
  file: one(uploadedFiles, {
    fields: [studyGuides.fileId],
    references: [uploadedFiles.id],
  }),
}));

export const flashcardsRelations = relations(flashcards, ({ one }) => ({
  file: one(uploadedFiles, {
    fields: [flashcards.fileId],
    references: [uploadedFiles.id],
  }),
}));

// Insert schemas
export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertUploadedFileSchema = createInsertSchema(uploadedFiles).omit({
  id: true,
  uploadedAt: true,
});

export const insertQuizSchema = createInsertSchema(quizzes).omit({
  id: true,
  createdAt: true,
});

export const insertStudyGuideSchema = createInsertSchema(studyGuides).omit({
  id: true,
  createdAt: true,
});

export const insertFlashcardSchema = createInsertSchema(flashcards).omit({
  id: true,
  createdAt: true,
});

// Types
export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

export type UploadedFile = typeof uploadedFiles.$inferSelect;
export type InsertUploadedFile = z.infer<typeof insertUploadedFileSchema>;

export type Quiz = typeof quizzes.$inferSelect;
export type InsertQuiz = z.infer<typeof insertQuizSchema>;

export type StudyGuide = typeof studyGuides.$inferSelect;
export type InsertStudyGuide = z.infer<typeof insertStudyGuideSchema>;

export type Flashcard = typeof flashcards.$inferSelect;
export type InsertFlashcard = z.infer<typeof insertFlashcardSchema>;

// Additional types for structured data
export type QuizQuestion = {
  id: string;
  type: "multiple-choice" | "true-false" | "short-answer";
  question: string;
  options?: string[]; // For multiple choice
  correctAnswer: string;
  explanation?: string;
};

export type FlashcardItem = {
  id: string;
  front: string;
  back: string;
  mastery?: "new" | "learning" | "mastered";
};
