import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, Wand2, History, Settings, Sparkles, Plus, MessageSquare } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { chatService } from "@/lib/chat";
import type { SessionInfo } from "../../worker/types";
export function AppSidebar(): JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();
  const [recentSessions, setRecentSessions] = useState<SessionInfo[]>([]);
  useEffect(() => {
    const fetchSessions = async () => {
      const res = await chatService.listSessions();
      if (res.success && res.data) {
        setRecentSessions(res.data.slice(0, 8));
      }
    };
    fetchSessions();
  }, [location.pathname]);
  const menuItems = [
    { name: "Home", path: "/", icon: Home },
    { name: "Gallery", path: "/history", icon: History },
  ];
  return (
    <Sidebar className="border-r-2 border-foreground bg-background">
      <SidebarHeader className="p-4 space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 sketch-border bg-yellow-100 flex items-center justify-center rotate-3 dark:bg-yellow-900">
            <Sparkles className="w-6 h-6 text-foreground" />
          </div>
          <span className="font-sketch text-xl tracking-tight">PromptSketch</span>
        </div>
        <button 
          onClick={() => navigate('/generator')}
          className="sketch-button w-full py-2 text-sm flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> New Sketch
        </button>
      </SidebarHeader>
      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarMenu className="space-y-1">
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.path}>
                <SidebarMenuButton asChild>
                  <Link
                    to={item.path}
                    className={cn(
                      "font-sketch text-lg transition-all",
                      location.pathname === item.path
                        ? "bg-accent shadow-sketch -translate-x-0.5 -translate-y-0.5 border-2 border-foreground"
                        : "hover:bg-accent/50"
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.name}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup className="mt-4">
          <SidebarGroupLabel className="font-sketch text-foreground/60 px-4">Recent Visions</SidebarGroupLabel>
          <SidebarMenu className="mt-2 space-y-1">
            {recentSessions.map((session) => (
              <SidebarMenuItem key={session.id}>
                <SidebarMenuButton asChild>
                  <Link
                    to={`/generator/${session.id}`}
                    className={cn(
                      "font-display italic text-sm transition-all truncate",
                      location.pathname.includes(session.id)
                        ? "bg-accent/80 border-l-4 border-foreground"
                        : "hover:bg-accent/30"
                    )}
                  >
                    <MessageSquare className="w-4 h-4 opacity-50 shrink-0" />
                    <span className="truncate">{session.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
            {recentSessions.length === 0 && (
              <p className="px-4 py-2 text-xs font-display italic opacity-40">No sketches yet...</p>
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t-2 border-dashed border-foreground">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="font-sketch opacity-60 hover:opacity-100">
              <Settings className="w-4 h-4" />
              <span>Studio Preferences</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}