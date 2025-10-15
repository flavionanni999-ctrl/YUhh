// Reference: javascript_openai blueprint
import OpenAI from "openai";
import type { QuizQuestion, FlashcardItem } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function generateChatResponse(
  userMessage: string,
  fileContext: string,
  language: string
): Promise<string> {
  const systemPrompt = language === "fr"
    ? "Tu es un assistant d'étude intelligent et utile pour les lycéens. Aide les étudiants à comprendre leurs matériaux d'étude et réponds à leurs questions de manière claire et pédagogique. Réponds toujours en français."
    : "You are a helpful and intelligent study assistant for high school students. Help students understand their study materials and answer their questions in a clear and educational manner. Always respond in English.";

  const userPrompt = fileContext
    ? `Context from study materials:\n${fileContext}\n\nStudent question: ${userMessage}`
    : `Student question: ${userMessage}`;

  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    max_completion_tokens: 2048,
  });

  return response.choices[0].message.content || "I apologize, but I couldn't generate a response.";
}

export async function generateQuiz(
  fileText: string,
  numQuestions: number,
  difficulty: string,
  language: string
): Promise<QuizQuestion[]> {
  const systemPrompt = language === "fr"
    ? `Tu es un expert en création de quiz éducatifs. Génère ${numQuestions} questions de difficulté ${difficulty} basées sur le texte fourni. Réponds avec un JSON contenant un tableau de questions. Chaque question doit avoir: id (string), type ("multiple-choice" ou "true-false"), question (string), options (array de 4 strings pour multiple-choice), correctAnswer (string), et explanation (string optionnelle).`
    : `You are an expert at creating educational quizzes. Generate ${numQuestions} questions of ${difficulty} difficulty based on the provided text. Respond with JSON containing an array of questions. Each question must have: id (string), type ("multiple-choice" or "true-false"), question (string), options (array of 4 strings for multiple-choice), correctAnswer (string), and explanation (optional string).`;

  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Study material:\n\n${fileText.substring(0, 8000)}` },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 4096,
  });

  const result = JSON.parse(response.choices[0].message.content || "{}");
  return result.questions || [];
}

export async function generateStudyGuide(
  fileText: string,
  language: string
): Promise<string> {
  const systemPrompt = language === "fr"
    ? "Tu es un expert en création de guides d'étude. Crée un guide d'étude complet et bien organisé basé sur le texte fourni. Utilise des titres, des sous-titres, des listes à puces, et organise l'information de manière hiérarchique. Utilise le format HTML avec des balises appropriées (h2, h3, ul, li, p, strong). Réponds en français."
    : "You are an expert at creating study guides. Create a comprehensive and well-organized study guide based on the provided text. Use headings, subheadings, bullet points, and organize information hierarchically. Use HTML format with appropriate tags (h2, h3, ul, li, p, strong). Respond in English.";

  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Study material:\n\n${fileText.substring(0, 8000)}` },
    ],
    max_completion_tokens: 4096,
  });

  return response.choices[0].message.content || "<p>Unable to generate study guide</p>";
}

export async function generateFlashcards(
  fileText: string,
  language: string
): Promise<FlashcardItem[]> {
  const systemPrompt = language === "fr"
    ? "Tu es un expert en création de cartes mémoire. Génère 10-15 cartes mémoire basées sur le texte fourni. Réponds avec un JSON contenant un tableau de cartes. Chaque carte doit avoir: id (string), front (question ou terme en français), back (réponse ou définition en français)."
    : "You are an expert at creating flashcards. Generate 10-15 flashcards based on the provided text. Respond with JSON containing an array of cards. Each card must have: id (string), front (question or term), back (answer or definition).";

  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Study material:\n\n${fileText.substring(0, 8000)}` },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 4096,
  });

  const result = JSON.parse(response.choices[0].message.content || "{}");
  return (result.cards || []).map((card: any, idx: number) => ({
    id: card.id || `card-${idx}`,
    front: card.front || "",
    back: card.back || "",
    mastery: "new" as const,
  }));
}
