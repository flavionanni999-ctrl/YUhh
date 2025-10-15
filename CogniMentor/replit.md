# StudyAI - AI-Powered Study Assistant

## Overview
StudyAI is a comprehensive AI-powered study assistant designed for high school students. It helps students create personalized quizzes, study guides, and flashcards from their uploaded study materials. The application supports both English and French languages and features a clean, student-friendly interface inspired by Atlas AI.

## Current State
**Phase 1 Complete**: All frontend components and UI have been built with exceptional attention to detail, including:
- Complete schema definition for all data models
- Bilingual support (English/French) with language toggle
- Dark/Light theme support with theme toggle
- Responsive sidebar navigation
- All workspace pages (Chat, Quiz, Study Guide, Flashcards, Materials)
- File upload system with drag-and-drop
- Beautiful UI components following design guidelines

**Next**: Backend implementation and integration

## Features

### Core Workspaces
1. **Chat** - AI-powered conversational assistant
   - Save and restore conversation history
   - Context-aware responses based on uploaded materials
   - Bilingual AI responses

2. **Quiz Generator**
   - Create custom quizzes from study materials
   - Multiple choice, true/false, and short answer questions
   - Adjustable difficulty levels (Easy, Medium, Hard)
   - Instant feedback with explanations

3. **Study Guide Generator**
   - Generate organized study guides from uploaded files
   - Hierarchical outline format
   - Export functionality

4. **Flashcards**
   - Auto-generate flashcards from study materials
   - 3D flip animation
   - Progress tracking
   - Deck navigation

5. **Materials Library**
   - Upload PDFs, DOCX, JPG, PNG files
   - Subject categorization (Math, Science, Language, History, Other)
   - Drag-and-drop file upload
   - File management

## Tech Stack

### Frontend
- React with TypeScript
- Wouter for routing
- TanStack Query for data fetching
- Shadcn UI components
- Tailwind CSS
- Lucide React icons

### Backend (To be implemented)
- Express.js
- PostgreSQL database (Neon)
- Drizzle ORM
- OpenAI API (GPT-5) for AI features
- Multer for file uploads
- PDF parsing for text extraction

## Database Schema

### Tables
- **conversations** - Chat sessions
- **messages** - Individual chat messages
- **uploadedFiles** - Uploaded study materials
- **quizzes** - Generated quizzes
- **studyGuides** - Generated study guides
- **flashcards** - Generated flashcard decks

## Project Architecture

### Design System
- Primary color: Blue (220 70% 50%)
- Professional educational theme
- Consistent spacing and typography
- Accessible color contrast (AAA standard)
- Beautiful loading and empty states

### User Flow
1. Upload study materials (PDFs, documents, images)
2. Choose workspace (Chat, Quiz, Study Guide, Flashcards)
3. Select materials to work with
4. Generate personalized study content
5. Save and review generated content

## Recent Changes
- ✅ Complete frontend implementation
- ✅ All workspace pages created
- ✅ Theme and language context providers
- ✅ File upload UI with drag-and-drop
- ✅ 3D flashcard flip animation
- ✅ Responsive sidebar navigation
- ✅ Bilingual support (EN/FR)

## User Preferences
- User requested Atlas AI-inspired design
- High school study focus
- Bilingual support (English/French)
- File upload capabilities for personalized content
- Conversation history persistence

## API Endpoints (To be implemented)
- `POST /api/conversations` - Create conversation
- `GET /api/conversations` - List conversations
- `POST /api/messages` - Send message to AI
- `GET /api/messages/:conversationId` - Get messages
- `POST /api/files/upload` - Upload files
- `GET /api/files` - List files
- `DELETE /api/files/:id` - Delete file
- `POST /api/quizzes/generate` - Generate quiz
- `POST /api/study-guides/generate` - Generate study guide
- `POST /api/flashcards/generate` - Generate flashcards
