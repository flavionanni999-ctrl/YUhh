import { MessageCircle, FileText, BookOpen, Layers, Upload, Moon, Sun, Languages } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocation } from "wouter";

const workspaces = [
  {
    title: "chat",
    url: "/",
    icon: MessageCircle,
  },
  {
    title: "quiz",
    url: "/quiz",
    icon: FileText,
  },
  {
    title: "studyGuide",
    url: "/study-guide",
    icon: BookOpen,
  },
  {
    title: "flashcards",
    url: "/flashcards",
    icon: Layers,
  },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  return (
    <Sidebar>
      <SidebarHeader className="border-b p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary">
            <BookOpen className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">StudyAI</h1>
            <p className="text-xs text-muted-foreground">{t("materials")}</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{t("materials")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {workspaces.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <a href={item.url} data-testid={`link-${item.title}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{t(item.title)}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-4 space-y-2">
        <Button
          variant="outline"
          className="w-full justify-start gap-2"
          asChild
          data-testid="button-upload"
        >
          <a href="/materials">
            <Upload className="h-4 w-4" />
            {t("uploadFiles")}
          </a>
        </Button>
        
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            data-testid="button-theme-toggle"
            className="flex-1"
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLanguage(language === "en" ? "fr" : "en")}
            data-testid="button-language-toggle"
            className="flex-1"
          >
            <Languages className="h-4 w-4" />
            <span className="ml-1 text-xs font-medium">
              {language === "en" ? "FR" : "EN"}
            </span>
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
