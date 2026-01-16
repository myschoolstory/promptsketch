import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Wand2, History, Settings, Sparkles } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
export function AppSidebar(): JSX.Element {
  const location = useLocation();
  const menuItems = [
    { name: "Home", path: "/", icon: Home },
    { name: "Generator", path: "/generator", icon: Wand2 },
    { name: "History", path: "/history", icon: History },
  ];
  return (
    <Sidebar className="border-r-2 border-foreground bg-background">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 sketch-border bg-yellow-100 flex items-center justify-center rotate-3">
            <Sparkles className="w-6 h-6 text-foreground" />
          </div>
          <span className="font-sketch text-xl tracking-tight">PromptSketch</span>
        </div>
      </SidebarHeader>
      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarMenu className="space-y-2">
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
      </SidebarContent>
      <SidebarFooter className="p-4 border-t-2 border-dashed border-foreground">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="font-sketch">
              <Settings className="w-5 h-5" />
              <span>Studio Tools</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}