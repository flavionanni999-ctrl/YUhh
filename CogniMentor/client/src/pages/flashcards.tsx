import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Layers, Loader2, ChevronLeft, ChevronRight, FileText, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiRequest } from "@/lib/queryClient";
import type { UploadedFile, Flashcard, FlashcardItem } from "@shared/schema";

export default function FlashcardsPage() {
  const { language, t } = useLanguage();
  const [selectedFileId, setSelectedFileId] = useState<string>("");
  const [currentDeck, setCurrentDeck] = useState<Flashcard | null>(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const { data: files = [] } = useQuery<UploadedFile[]>({
    queryKey: ["/api/files"],
  });

  const generateFlashcardsMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/flashcards/generate", {
        fileId: selectedFileId,
        language,
      });
    },
    onSuccess: (data: Flashcard) => {
      setCurrentDeck(data);
      setCurrentCardIndex(0);
      setIsFlipped(false);
    },
  });

  const cards = currentDeck?.cards as FlashcardItem[] | undefined;
  const currentCard = cards?.[currentCardIndex];

  const handleNext = () => {
    if (cards && currentCardIndex < cards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setIsFlipped(false);
    }
  };

  const handlePrevious = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
      setIsFlipped(false);
    }
  };

  const handleReset = () => {
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  return (
    <div className="h-full overflow-auto">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t("flashcards")}</h1>
          <p className="text-muted-foreground">{t("generateFlashcards")}</p>
        </div>

        {!currentDeck ? (
          <Card>
            <CardHeader>
              <CardTitle>{t("generateFlashcards")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file-select">{t("selectFile")}</Label>
                <Select value={selectedFileId} onValueChange={setSelectedFileId}>
                  <SelectTrigger id="file-select" data-testid="select-flashcard-file">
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

              <Button
                onClick={() => generateFlashcardsMutation.mutate()}
                disabled={!selectedFileId || generateFlashcardsMutation.isPending}
                className="w-full"
                data-testid="button-generate-flashcards"
              >
                {generateFlashcardsMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("generating")}
                  </>
                ) : (
                  t("generateFlashcards")
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold">{currentDeck.deckTitle}</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {t("cardProgress")
                    .replace("{current}", String(currentCardIndex + 1))
                    .replace("{total}", String(cards?.length || 0))}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={handleReset} data-testid="button-reset-deck">
                  <RotateCcw className="h-4 w-4" />
                </Button>
                <Button variant="outline" onClick={() => setCurrentDeck(null)} data-testid="button-new-deck">
                  {t("generateFlashcards")}
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-center py-8">
              <div className="flex items-center gap-4 w-full max-w-2xl">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handlePrevious}
                  disabled={currentCardIndex === 0}
                  data-testid="button-previous-card"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>

                <div
                  className="flex-1 cursor-pointer perspective-1000"
                  onClick={() => setIsFlipped(!isFlipped)}
                  data-testid="flashcard-container"
                >
                  <div
                    className={`relative h-80 transition-transform duration-500 transform-style-3d ${
                      isFlipped ? "rotate-y-180" : ""
                    }`}
                  >
                    {/* Front of card */}
                    <Card className="absolute inset-0 backface-hidden">
                      <CardContent className="flex flex-col items-center justify-center h-full p-8">
                        <p className="text-2xl font-semibold text-center mb-4">
                          {currentCard?.front}
                        </p>
                        <p className="text-sm text-muted-foreground">{t("flipCard")}</p>
                      </CardContent>
                    </Card>

                    {/* Back of card */}
                    <Card className="absolute inset-0 backface-hidden rotate-y-180 bg-primary text-primary-foreground">
                      <CardContent className="flex flex-col items-center justify-center h-full p-8">
                        <p className="text-2xl font-semibold text-center">
                          {currentCard?.back}
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleNext}
                  disabled={!cards || currentCardIndex === cards.length - 1}
                  data-testid="button-next-card"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Progress indicator */}
            <div className="flex gap-1 justify-center">
              {cards?.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentCardIndex
                      ? "w-8 bg-primary"
                      : idx < currentCardIndex
                      ? "w-2 bg-primary/50"
                      : "w-2 bg-muted"
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {files.length === 0 && !currentDeck && (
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
