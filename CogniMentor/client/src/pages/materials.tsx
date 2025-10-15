import { useCallback, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Upload, File, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { UploadedFile } from "@shared/schema";

const subjectColors = {
  math: "bg-purple-500",
  science: "bg-green-500",
  language: "bg-orange-500",
  history: "bg-red-500",
  other: "bg-blue-500",
};

export default function Materials() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [dragActive, setDragActive] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState<File[]>([]);
  const [fileSubjects, setFileSubjects] = useState<Record<string, string>>({});

  const { data: files = [], isLoading } = useQuery<UploadedFile[]>({
    queryKey: ["/api/files"],
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch("/api/files/upload", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Upload failed");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/files"] });
      setUploadingFiles([]);
      setFileSubjects({});
      toast({
        title: "Success",
        description: "Files uploaded successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to upload files",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (fileId: string) => {
      return await apiRequest("DELETE", `/api/files/${fileId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/files"] });
      toast({
        title: "Success",
        description: "File deleted successfully",
      });
    },
  });

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const newFiles = Array.from(e.dataTransfer.files);
      setUploadingFiles(newFiles);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const newFiles = Array.from(e.target.files);
      setUploadingFiles(newFiles);
    }
  };

  const handleUpload = () => {
    const formData = new FormData();
    uploadingFiles.forEach((file) => {
      formData.append("files", file);
      formData.append(`subject_${file.name}`, fileSubjects[file.name] || "other");
    });
    uploadMutation.mutate(formData);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="h-full overflow-auto">
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t("materials")}</h1>
          <p className="text-muted-foreground">{t("uploadFiles")}</p>
        </div>

        {/* Upload Area */}
        <Card
          className={`border-2 border-dashed transition-colors ${
            dragActive ? "border-primary bg-primary/5" : "border-border"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <CardContent className="p-12">
            <div className="text-center">
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-lg font-medium mb-2">{t("dragDrop")}</p>
              <p className="text-sm text-muted-foreground mb-4">{t("supportedFormats")}</p>
              <input
                type="file"
                id="file-upload"
                className="hidden"
                multiple
                accept=".pdf,.docx,.doc,.jpg,.jpeg,.png"
                onChange={handleFileInput}
                data-testid="input-file-upload"
              />
              <Button asChild>
                <label htmlFor="file-upload" className="cursor-pointer">
                  {t("uploadFiles")}
                </label>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Files to Upload */}
        {uploadingFiles.length > 0 && (
          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold">Files to Upload</h3>
              {uploadingFiles.map((file) => (
                <div key={file.name} className="flex items-center gap-4">
                  <div className="flex-1">
                    <p className="font-medium">{file.name}</p>
                    <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
                  </div>
                  <div className="w-40">
                    <Select
                      value={fileSubjects[file.name] || "other"}
                      onValueChange={(value) =>
                        setFileSubjects({ ...fileSubjects, [file.name]: value })
                      }
                    >
                      <SelectTrigger data-testid={`select-subject-${file.name}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="math">{t("math")}</SelectItem>
                        <SelectItem value="science">{t("science")}</SelectItem>
                        <SelectItem value="language">{t("language")}</SelectItem>
                        <SelectItem value="history">{t("history")}</SelectItem>
                        <SelectItem value="other">{t("other")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
              <div className="flex gap-2">
                <Button
                  onClick={handleUpload}
                  disabled={uploadMutation.isPending}
                  data-testid="button-upload-files"
                >
                  {uploadMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    t("uploadFiles")
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setUploadingFiles([])}
                  data-testid="button-cancel-upload"
                >
                  {t("cancel")}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Uploaded Files */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Uploaded Files</h2>
          {isLoading ? (
            <div className="text-center py-12">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
            </div>
          ) : files.length === 0 ? (
            <Card className="p-12">
              <div className="text-center">
                <File className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">{t("noFiles")}</h3>
                <p className="text-sm text-muted-foreground">{t("uploadFirst")}</p>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {files.map((file) => (
                <Card key={file.id} className="hover-elevate" data-testid={`file-card-${file.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex-shrink-0 w-10 h-10 rounded-md flex items-center justify-center ${
                          subjectColors[file.subject as keyof typeof subjectColors] || subjectColors.other
                        }`}
                      >
                        <File className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{file.originalName}</p>
                        <p className="text-xs text-muted-foreground">
                          {t(file.subject || "other")} • {formatFileSize(file.size)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(file.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteMutation.mutate(file.id)}
                        data-testid={`button-delete-${file.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
