import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { FileText, Loader2, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { UploadedFile, Quiz, QuizQuestion } from "@shared/schema";

export default function QuizPage() {
  const { language, t } = useLanguage();
  const [selectedFileId, setSelectedFileId] = useState<string>("");
  const [numQuestions, setNumQuestions] = useState("5");
  const [difficulty, setDifficulty] = useState("medium");
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);

  const { data: files = [] } = useQuery<UploadedFile[]>({
    queryKey: ["/api/files"],
  });

  const generateQuizMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/quizzes/generate", {
        fileId: selectedFileId,
        numQuestions: parseInt(numQuestions),
        difficulty,
        language,
      });
    },
    onSuccess: (data: Quiz) => {
      setCurrentQuiz(data);
      setAnswers({});
      setShowResults(false);
    },
  });

  const handleCheckAnswers = () => {
    setShowResults(true);
  };

  const questions = currentQuiz?.questions as QuizQuestion[] | undefined;
  const correctCount = showResults && questions
    ? questions.filter(q => answers[q.id] === q.correctAnswer).length
    : 0;

  return (
    <div className="h-full overflow-auto">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t("quiz")}</h1>
          <p className="text-muted-foreground">{t("generateQuiz")}</p>
        </div>

        {!currentQuiz ? (
          <Card>
            <CardHeader>
              <CardTitle>{t("generateQuiz")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file-select">{t("selectFile")}</Label>
                <Select value={selectedFileId} onValueChange={setSelectedFileId}>
                  <SelectTrigger id="file-select" data-testid="select-quiz-file">
                    <SelectValue placeholder={t("selectFile")} />
                  </SelectTrigger>
                  <SelectContent>
                    {files.map((file) => (
                      <SelectItem key={file.id} value={file.id}>
                        {file.originalName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="num-questions">{t("numQuestions")}</Label>
                <Input
                  id="num-questions"
                  type="number"
                  min="1"
                  max="20"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(e.target.value)}
                  data-testid="input-num-questions"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="difficulty">{t("difficulty")}</Label>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger id="difficulty" data-testid="select-difficulty">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">{t("easy")}</SelectItem>
                    <SelectItem value="medium">{t("medium")}</SelectItem>
                    <SelectItem value="hard">{t("hard")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={() => generateQuizMutation.mutate()}
                disabled={!selectedFileId || generateQuizMutation.isPending}
                className="w-full"
                data-testid="button-generate-quiz"
              >
                {generateQuizMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("generating")}
                  </>
                ) : (
                  t("generateQuiz")
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold">{currentQuiz.title}</h2>
                {showResults && (
                  <p className="text-lg font-medium text-primary mt-1">
                    {t("score")}: {correctCount}/{questions?.length || 0}
                  </p>
                )}
              </div>
              <Button variant="outline" onClick={() => setCurrentQuiz(null)} data-testid="button-new-quiz">
                {t("generateQuiz")}
              </Button>
            </div>

            <div className="space-y-4">
              {questions?.map((question, idx) => (
                <Card key={question.id} data-testid={`quiz-question-${idx}`}>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-start gap-3">
                      <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm">
                        {idx + 1}
                      </span>
                      <span className="flex-1">{question.question}</span>
                      {showResults && (
                        answers[question.id] === question.correctAnswer ? (
                          <CheckCircle className="flex-shrink-0 h-6 w-6 text-green-600" />
                        ) : (
                          <XCircle className="flex-shrink-0 h-6 w-6 text-destructive" />
                        )
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {question.type === "multiple-choice" && question.options ? (
                      <RadioGroup
                        value={answers[question.id]}
                        onValueChange={(value) => setAnswers({ ...answers, [question.id]: value })}
                        disabled={showResults}
                      >
                        {question.options.map((option, optIdx) => (
                          <div
                            key={optIdx}
                            className={`flex items-center space-x-2 p-3 rounded-md border ${
                              showResults && option === question.correctAnswer
                                ? "bg-green-50 dark:bg-green-950 border-green-500"
                                : showResults && answers[question.id] === option
                                ? "bg-red-50 dark:bg-red-950 border-destructive"
                                : ""
                            }`}
                          >
                            <RadioGroupItem value={option} id={`q${question.id}-${optIdx}`} />
                            <Label htmlFor={`q${question.id}-${optIdx}`} className="flex-1 cursor-pointer">
                              {option}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    ) : (
                      <Input
                        placeholder={t("submit")}
                        value={answers[question.id] || ""}
                        onChange={(e) => setAnswers({ ...answers, [question.id]: e.target.value })}
                        disabled={showResults}
                        data-testid={`input-answer-${idx}`}
                      />
                    )}
                    
                    {showResults && question.explanation && (
                      <div className="mt-3 p-3 bg-muted rounded-md">
                        <p className="text-sm font-medium mb-1">{t("explanation")}:</p>
                        <p className="text-sm text-muted-foreground">{question.explanation}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {!showResults && (
              <Button
                onClick={handleCheckAnswers}
                className="w-full"
                size="lg"
                data-testid="button-check-answers"
              >
                {t("checkAnswers")}
              </Button>
            )}
          </>
        )}

        {files.length === 0 && !currentQuiz && (
          <Card className="p-12">
            <div className="text-center">
              <FileText className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">{t("noFiles")}</h3>
              <p className="text-sm text-muted-foreground mb-4">{t("uploadFirst")}</p>
              <Button asChild>
                <a href="/materials">{t("uploadFiles")}</a>
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
