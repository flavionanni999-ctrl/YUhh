import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { BookOpen, Loader2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiRequest } from "@/lib/queryClient";
import type { UploadedFile, StudyGuide } from "@shared/schema";

export default function StudyGuidePage() {
  const { language, t } = useLanguage();
  const [selectedFileId, setSelectedFileId] = useState<string>("");
  const [currentGuide, setCurrentGuide] = useState<StudyGuide | null>(null);

  const { data: files = [] } = useQuery<UploadedFile[]>({
    queryKey: ["/api/files"],
  });

  const generateGuideMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/study-guides/generate", {
        fileId: selectedFileId,
        language,
      });
    },
    onSuccess: (data: StudyGuide) => {
      setCurrentGuide(data);
    },
  });

  return (
    <div className="h-full overflow-auto">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t("studyGuide")}</h1>
          <p className="text-muted-foreground">{t("generateGuide")}</p>
        </div>

        {!currentGuide ? (
          <Card>
            <CardHeader>
              <CardTitle>{t("generateGuide")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file-select">{t("selectFile")}</Label>
                <Select value={selectedFileId} onValueChange={setSelectedFileId}>
                  <SelectTrigger id="file-select" data-testid="select-guide-file">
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
                onClick={() => generateGuideMutation.mutate()}
                disabled={!selectedFileId || generateGuideMutation.isPending}
                className="w-full"
                data-testid="button-generate-guide"
              >
                {generateGuideMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("generating")}
                  </>
                ) : (
                  t("generateGuide")
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">{currentGuide.title}</h2>
              <Button variant="outline" onClick={() => setCurrentGuide(null)} data-testid="button-new-guide">
                {t("generateGuide")}
              </Button>
            </div>

            <Card>
              <CardContent className="p-6">
                <ScrollArea className="h-[600px]">
                  <div 
                    className="prose dark:prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: currentGuide.content }}
                    data-testid="study-guide-content"
                  />
                </ScrollArea>
              </CardContent>
            </Card>
          </>
        )}

        {files.length === 0 && !currentGuide && (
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
