import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Send, Plus, Loader2, BookOpen, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Conversation, Message } from "@shared/schema";

export default function Chat() {
  const { language, t } = useLanguage();
  const { toast } = useToast();
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");

  // Fetch conversations
  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });

  // Fetch messages for selected conversation
  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ["/api/messages", selectedConversationId],
    queryFn: async () => {
      if (!selectedConversationId) return [];
      const response = await fetch(`/api/messages/${selectedConversationId}`);
      if (!response.ok) throw new Error("Failed to fetch messages");
      return response.json();
    },
    enabled: !!selectedConversationId,
  });

  // Create new conversation
  const createConversationMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/conversations", {
        title: "New Chat",
        language,
      });
    },
    onSuccess: (data: Conversation) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setSelectedConversationId(data.id);
    },
  });

  // Send message
  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      let convId = selectedConversationId;
      
      if (!convId) {
        const conv = await apiRequest("POST", "/api/conversations", {
          title: content.substring(0, 50),
          language,
        });
        convId = conv.id;
        setSelectedConversationId(conv.id);
      }
      
      return await apiRequest("POST", "/api/messages", {
        conversationId: convId,
        content,
        language,
      });
    },
    onSuccess: (data) => {
      // Extract conversation ID from response
      const convId = (data as any).userMessage?.conversationId || selectedConversationId;
      if (convId) {
        queryClient.invalidateQueries({ queryKey: ["/api/messages", convId] });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setInput("");
    },
    onError: () => {
      toast({
        title: t("error"),
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessageMutation.mutate(input);
  };

  return (
    <div className="flex h-full">
      {/* Conversations List */}
      <div className="w-80 border-r bg-card/50">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="font-semibold">{t("chat")}</h2>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => createConversationMutation.mutate()}
            data-testid="button-new-chat"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <ScrollArea className="h-[calc(100vh-8rem)]">
          {conversations.length === 0 ? (
            <div className="p-8 text-center">
              <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">{t("noConversations")}</p>
              <p className="text-xs text-muted-foreground mt-1">{t("startFirstChat")}</p>
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConversationId(conv.id)}
                  className={`w-full text-left p-3 rounded-md hover-elevate active-elevate-2 transition-colors ${
                    selectedConversationId === conv.id ? "bg-accent" : ""
                  }`}
                  data-testid={`button-conversation-${conv.id}`}
                >
                  <p className="font-medium text-sm truncate">{conv.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(conv.updatedAt).toLocaleDateString()}
                  </p>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        <ScrollArea className="flex-1 p-6">
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.length === 0 && !selectedConversationId ? (
              <div className="text-center py-20">
                <BookOpen className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">{t("chat")}</h3>
                <p className="text-muted-foreground">{t("startFirstChat")}</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  data-testid={`message-${msg.id}`}
                >
                  <Card
                    className={`max-w-[80%] p-4 ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-card"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    <p className={`text-xs mt-2 ${
                      msg.role === "user" ? "text-primary-foreground/70" : "text-muted-foreground"
                    }`}>
                      {new Date(msg.createdAt).toLocaleTimeString()}
                    </p>
                  </Card>
                </div>
              ))
            )}
            {sendMessageMutation.isPending && (
              <div className="flex justify-start">
                <Card className="max-w-[80%] p-4 bg-card">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </Card>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="border-t p-4 bg-background">
          <div className="max-w-3xl mx-auto flex gap-2">
            <Textarea
              placeholder={t("askQuestion")}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              className="resize-none min-h-[60px]"
              data-testid="input-chat-message"
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || sendMessageMutation.isPending}
              size="icon"
              className="h-[60px] w-[60px]"
              data-testid="button-send-message"
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
