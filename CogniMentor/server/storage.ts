// Reference: javascript_database blueprint
import {
  conversations,
  messages,
  uploadedFiles,
  quizzes,
  studyGuides,
  flashcards,
  type Conversation,
  type InsertConversation,
  type Message,
  type InsertMessage,
  type UploadedFile,
  type InsertUploadedFile,
  type Quiz,
  type InsertQuiz,
  type StudyGuide,
  type InsertStudyGuide,
  type Flashcard,
  type InsertFlashcard,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Conversations
  createConversation(data: InsertConversation): Promise<Conversation>;
  getConversations(): Promise<Conversation[]>;
  updateConversation(id: string, title: string): Promise<void>;
  
  // Messages
  createMessage(data: InsertMessage): Promise<Message>;
  getMessagesByConversation(conversationId: string): Promise<Message[]>;
  
  // Files
  createFile(data: InsertUploadedFile): Promise<UploadedFile>;
  getFiles(): Promise<UploadedFile[]>;
  getFileById(id: string): Promise<UploadedFile | undefined>;
  deleteFile(id: string): Promise<void>;
  
  // Quizzes
  createQuiz(data: InsertQuiz): Promise<Quiz>;
  getQuizzes(): Promise<Quiz[]>;
  
  // Study Guides
  createStudyGuide(data: InsertStudyGuide): Promise<StudyGuide>;
  getStudyGuides(): Promise<StudyGuide[]>;
  
  // Flashcards
  createFlashcard(data: InsertFlashcard): Promise<Flashcard>;
  getFlashcards(): Promise<Flashcard[]>;
}

export class DatabaseStorage implements IStorage {
  // Conversations
  async createConversation(data: InsertConversation): Promise<Conversation> {
    const [conversation] = await db.insert(conversations).values(data).returning();
    return conversation;
  }

  async getConversations(): Promise<Conversation[]> {
    return await db.select().from(conversations).orderBy(desc(conversations.updatedAt));
  }

  async updateConversation(id: string, title: string): Promise<void> {
    await db.update(conversations)
      .set({ title, updatedAt: new Date() })
      .where(eq(conversations.id, id));
  }

  // Messages
  async createMessage(data: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(data).returning();
    
    // Update conversation timestamp
    await db.update(conversations)
      .set({ updatedAt: new Date() })
      .where(eq(conversations.id, data.conversationId));
    
    return message;
  }

  async getMessagesByConversation(conversationId: string): Promise<Message[]> {
    return await db.select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
  }

  // Files
  async createFile(data: InsertUploadedFile): Promise<UploadedFile> {
    const [file] = await db.insert(uploadedFiles).values(data).returning();
    return file;
  }

  async getFiles(): Promise<UploadedFile[]> {
    return await db.select().from(uploadedFiles).orderBy(desc(uploadedFiles.uploadedAt));
  }

  async getFileById(id: string): Promise<UploadedFile | undefined> {
    const [file] = await db.select().from(uploadedFiles).where(eq(uploadedFiles.id, id));
    return file || undefined;
  }

  async deleteFile(id: string): Promise<void> {
    await db.delete(uploadedFiles).where(eq(uploadedFiles.id, id));
  }

  // Quizzes
  async createQuiz(data: InsertQuiz): Promise<Quiz> {
    const [quiz] = await db.insert(quizzes).values(data).returning();
    return quiz;
  }

  async getQuizzes(): Promise<Quiz[]> {
    return await db.select().from(quizzes).orderBy(desc(quizzes.createdAt));
  }

  // Study Guides
  async createStudyGuide(data: InsertStudyGuide): Promise<StudyGuide> {
    const [guide] = await db.insert(studyGuides).values(data).returning();
    return guide;
  }

  async getStudyGuides(): Promise<StudyGuide[]> {
    return await db.select().from(studyGuides).orderBy(desc(studyGuides.createdAt));
  }

  // Flashcards
  async createFlashcard(data: InsertFlashcard): Promise<Flashcard> {
    const [flashcard] = await db.insert(flashcards).values(data).returning();
    return flashcard;
  }

  async getFlashcards(): Promise<Flashcard[]> {
    return await db.select().from(flashcards).orderBy(desc(flashcards.createdAt));
  }
}

export const storage = new DatabaseStorage();
