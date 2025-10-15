import { createContext, useContext, useState, type ReactNode } from "react";

type Language = "en" | "fr";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    // Navigation
    chat: "Chat",
    quiz: "Quiz",
    studyGuide: "Study Guide",
    flashcards: "Flashcards",
    materials: "Materials",
    uploadFiles: "Upload Files",
    
    // Chat
    newChat: "New Chat",
    askQuestion: "Ask a question about your study materials...",
    noConversations: "No conversations yet",
    startFirstChat: "Start your first chat to get help with studying",
    
    // Files
    noFiles: "No files uploaded",
    uploadFirst: "Upload your study materials to get started",
    dragDrop: "Drag and drop files here, or click to browse",
    supportedFormats: "Supported: PDF, DOCX, JPG, PNG",
    
    // Quiz
    generateQuiz: "Generate Quiz",
    numQuestions: "Number of Questions",
    difficulty: "Difficulty",
    easy: "Easy",
    medium: "Medium",
    hard: "Hard",
    selectFile: "Select a file to generate quiz from",
    submit: "Submit",
    checkAnswers: "Check Answers",
    score: "Score",
    
    // Study Guide
    generateGuide: "Generate Study Guide",
    generating: "Generating...",
    
    // Flashcards
    generateFlashcards: "Generate Flashcards",
    flipCard: "Click to flip",
    cardProgress: "Card {current} of {total}",
    
    // Common
    loading: "Loading...",
    error: "Error",
    close: "Close",
    cancel: "Cancel",
    save: "Save",
    delete: "Delete",
    export: "Export",
    subject: "Subject",
    math: "Math",
    science: "Science",
    language: "Language",
    history: "History",
    other: "Other",
    explanation: "Explanation",
  },
  fr: {
    // Navigation
    chat: "Discussion",
    quiz: "Quiz",
    studyGuide: "Guide d'étude",
    flashcards: "Cartes mémoire",
    materials: "Matériaux",
    uploadFiles: "Télécharger des fichiers",
    
    // Chat
    newChat: "Nouvelle discussion",
    askQuestion: "Posez une question sur vos matériaux d'étude...",
    noConversations: "Aucune conversation pour le moment",
    startFirstChat: "Commencez votre première discussion pour obtenir de l'aide",
    
    // Files
    noFiles: "Aucun fichier téléchargé",
    uploadFirst: "Téléchargez vos matériaux d'étude pour commencer",
    dragDrop: "Glissez et déposez des fichiers ici, ou cliquez pour parcourir",
    supportedFormats: "Pris en charge: PDF, DOCX, JPG, PNG",
    
    // Quiz
    generateQuiz: "Générer un quiz",
    numQuestions: "Nombre de questions",
    difficulty: "Difficulté",
    easy: "Facile",
    medium: "Moyen",
    hard: "Difficile",
    selectFile: "Sélectionnez un fichier pour générer le quiz",
    submit: "Soumettre",
    checkAnswers: "Vérifier les réponses",
    score: "Score",
    
    // Study Guide
    generateGuide: "Générer un guide d'étude",
    generating: "Génération...",
    
    // Flashcards
    generateFlashcards: "Générer des cartes mémoire",
    flipCard: "Cliquez pour retourner",
    cardProgress: "Carte {current} sur {total}",
    
    // Common
    loading: "Chargement...",
    error: "Erreur",
    close: "Fermer",
    cancel: "Annuler",
    save: "Sauvegarder",
    delete: "Supprimer",
    export: "Exporter",
    subject: "Sujet",
    math: "Mathématiques",
    science: "Sciences",
    language: "Langue",
    history: "Histoire",
    other: "Autre",
    explanation: "Explication",
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  const t = (key: string): string => {
    const keys = key.split(".");
    let value: any = translations[language];
    
    for (const k of keys) {
      value = value?.[k];
    }
    
    return value || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
