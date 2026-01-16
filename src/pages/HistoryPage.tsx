import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { chatService } from '@/lib/chat';
import { History, Trash2, ArrowRight, Palette } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import type { SessionInfo } from '../../worker/types';
export function HistoryPage() {
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const loadSessions = async () => {
    setIsLoading(true);
    const res = await chatService.listSessions();
    if (res.success && res.data) {
      setSessions(res.data);
    }
    setIsLoading(false);
  };
  useEffect(() => {
    loadSessions();
  }, []);
  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm("Burn this page from the sketchbook?")) {
      const res = await chatService.deleteSession(id);
      if (res.success) {
        toast.success("Sketch deleted.");
        loadSessions();
      }
    }
  };
  return (
    <AppLayout container className="bg-background">
      <div className="max-w-7xl mx-auto py-8">
        <header className="flex items-center justify-between mb-12">
          <div className="space-y-2">
            <h1 className="text-5xl font-sketch flex items-center gap-4">
              <History className="w-10 h-10" /> Gallery
            </h1>
            <p className="font-display text-muted-foreground italic">
              Your collection of past visions and prompt refinements.
            </p>
          </div>
          <Link to="/generator" className="sketch-button">
            New Sketch <Palette className="ml-2 w-5 h-5" />
          </Link>
        </header>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="sketch-card h-48 animate-pulse bg-muted/20" />
            ))}
          </div>
        ) : sessions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sessions.map((session) => (
              <Link 
                key={session.id} 
                to={`/generator/${session.id}`}
                className="sketch-card flex flex-col justify-between group h-full"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-sketch bg-muted px-2 py-1 rounded-sketch-sm">
                      {format(session.createdAt, 'MMM d, yyyy')}
                    </span>
                    <button 
                      onClick={(e) => handleDelete(e, session.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:text-destructive transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="font-sketch text-xl line-clamp-2 leading-tight">
                    {session.title}
                  </h3>
                </div>
                <div className="mt-6 flex items-center justify-between font-display text-sm italic group-hover:translate-x-1 transition-transform">
                  View Sketch <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 sketch-card bg-muted/10 border-dashed">
            <Palette className="w-16 h-16 mx-auto mb-6 opacity-20" />
            <h2 className="text-2xl font-sketch mb-2">No sketches yet</h2>
            <p className="font-display italic mb-8">Your gallery is waiting for its first masterpiece.</p>
            <Link to="/generator" className="sketch-button">
              Start Sketching
            </Link>
          </div>
        )}
      </div>
    </AppLayout>
  );
}