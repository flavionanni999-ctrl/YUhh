import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import { storage } from "./storage";
import { generateChatResponse, generateQuiz, generateStudyGuide, generateFlashcards } from "./ai";
import {
  insertConversationSchema,
  insertMessageSchema,
  insertUploadedFileSchema,
  insertQuizSchema,
  insertStudyGuideSchema,
  insertFlashcardSchema,
} from "@shared/schema";

// Configure multer for file uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: async (req, file, cb) => {
      const uploadDir = path.join(process.cwd(), "uploads");
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + '-' + file.originalname);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.docx', '.doc', '.jpg', '.jpeg', '.png'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  },
});

async function extractTextFromPDF(filePath: string): Promise<string> {
  try {
    const dataBuffer = await fs.readFile(filePath);
    // Dynamic import for CommonJS module
    const pdfParse = (await import('pdf-parse')).default;
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (error) {
    console.error('PDF parsing error:', error);
    return '';
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Conversations
  app.get("/api/conversations", async (req, res) => {
    try {
      const conversations = await storage.getConversations();
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  app.post("/api/conversations", async (req, res) => {
    try {
      const data = insertConversationSchema.parse(req.body);
      const conversation = await storage.createConversation(data);
      res.json(conversation);
    } catch (error) {
      res.status(400).json({ error: "Invalid conversation data" });
    }
  });

  // Messages
  app.get("/api/messages/:conversationId", async (req, res) => {
    try {
      const messages = await storage.getMessagesByConversation(req.params.conversationId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  app.post("/api/messages", async (req, res) => {
    try {
      const { conversationId, content, language } = req.body;
      
      // Save user message
      const userMessage = await storage.createMessage({
        conversationId,
        role: "user",
        content,
      });

      // Get file context (simplified - you could enhance this to select specific files)
      const files = await storage.getFiles();
      const fileContext = files
        .map(f => f.extractedText)
        .filter(Boolean)
        .join('\n\n')
        .substring(0, 6000); // Limit context size

      // Generate AI response
      const aiResponse = await generateChatResponse(content, fileContext, language || "en");

      // Save AI message
      const aiMessage = await storage.createMessage({
        conversationId,
        role: "assistant",
        content: aiResponse,
      });

      // Update conversation title if it's the first message
      const messages = await storage.getMessagesByConversation(conversationId);
      if (messages.length === 2) {
        await storage.updateConversation(conversationId, content.substring(0, 50));
      }

      res.json({ userMessage, aiMessage });
    } catch (error) {
      console.error('Message error:', error);
      res.status(500).json({ error: "Failed to process message" });
    }
  });

  // Files
  app.get("/api/files", async (req, res) => {
    try {
      const files = await storage.getFiles();
      res.json(files);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch files" });
    }
  });

  app.post("/api/files/upload", upload.array('files', 10), async (req, res) => {
    try {
      if (!req.files || !Array.isArray(req.files)) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const uploadedFiles = [];

      for (const file of req.files) {
        let extractedText = '';
        
        // Extract text from PDF files
        if (file.mimetype === 'application/pdf') {
          extractedText = await extractTextFromPDF(file.path);
        }

        const subject = req.body[`subject_${file.originalname}`] || 'other';

        const fileData = await storage.createFile({
          filename: file.filename,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          subject,
          extractedText,
        });

        uploadedFiles.push(fileData);
      }

      res.json(uploadedFiles);
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ error: "Failed to upload files" });
    }
  });

  app.delete("/api/files/:id", async (req, res) => {
    try {
      const file = await storage.getFileById(req.params.id);
      if (file) {
        // Delete physical file
        const filePath = path.join(process.cwd(), "uploads", file.filename);
        await fs.unlink(filePath).catch(() => {});
        
        // Delete from database
        await storage.deleteFile(req.params.id);
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete file" });
    }
  });

  // Quizzes
  app.post("/api/quizzes/generate", async (req, res) => {
    try {
      const { fileId, numQuestions, difficulty, language } = req.body;
      
      const file = await storage.getFileById(fileId);
      if (!file || !file.extractedText) {
        return res.status(400).json({ error: "File not found or no text available" });
      }

      const questions = await generateQuiz(
        file.extractedText,
        numQuestions || 5,
        difficulty || "medium",
        language || "en"
      );

      const quiz = await storage.createQuiz({
        title: `Quiz: ${file.originalName}`,
        fileId,
        questions: questions as any,
        language: language || "en",
      });

      res.json(quiz);
    } catch (error) {
      console.error('Quiz generation error:', error);
      res.status(500).json({ error: "Failed to generate quiz" });
    }
  });

  // Study Guides
  app.post("/api/study-guides/generate", async (req, res) => {
    try {
      const { fileId, language } = req.body;
      
      const file = await storage.getFileById(fileId);
      if (!file || !file.extractedText) {
        return res.status(400).json({ error: "File not found or no text available" });
      }

      const content = await generateStudyGuide(file.extractedText, language || "en");

      const guide = await storage.createStudyGuide({
        title: `Study Guide: ${file.originalName}`,
        fileId,
        content,
        language: language || "en",
      });

      res.json(guide);
    } catch (error) {
      console.error('Study guide generation error:', error);
      res.status(500).json({ error: "Failed to generate study guide" });
    }
  });

  // Flashcards
  app.post("/api/flashcards/generate", async (req, res) => {
    try {
      const { fileId, language } = req.body;
      
      const file = await storage.getFileById(fileId);
      if (!file || !file.extractedText) {
        return res.status(400).json({ error: "File not found or no text available" });
      }

      const cards = await generateFlashcards(file.extractedText, language || "en");

      const flashcard = await storage.createFlashcard({
        deckTitle: `Flashcards: ${file.originalName}`,
        fileId,
        cards: cards as any,
        language: language || "en",
      });

      res.json(flashcard);
    } catch (error) {
      console.error('Flashcard generation error:', error);
      res.status(500).json({ error: "Failed to generate flashcards" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
