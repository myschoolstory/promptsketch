import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ImageUploader } from '@/components/ImageUploader';
import { MessageRenderer } from '@/components/MessageRenderer';
import { chatService } from '@/lib/chat';
import { Wand2, Send, PlusCircle, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import type { Message } from '../../worker/types';
export function GeneratorPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [image, setImage] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (sessionId) {
      chatService.switchSession(sessionId);
      loadMessages();
    } else {
      chatService.newSession();
      setMessages([]);
    }
  }, [sessionId]);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent]);
  const loadMessages = async () => {
    const res = await chatService.getMessages();
    if (res.success && res.data) {
      setMessages(res.data.messages);
    }
  };
  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!image && !input.trim()) {
      toast.error("Provide a vision or a refinement!");
      return;
    }
    const currentMessage = input.trim();
    const currentImage = image;
    setIsGenerating(true);
    setStreamingContent('');
    setInput('');
    // Optimistic UI for user message
    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      timestamp: Date.now(),
      content: currentImage
        ? [{ type: 'text', text: currentMessage || 'Analyze this vision.' }, { type: 'image_url', image_url: { url: currentImage } }]
        : currentMessage
    };
    setMessages(prev => [...prev, userMsg]);
    setImage(null);
    try {
      let currentSessionId = sessionId;
      if (!currentSessionId) {
        const sid = chatService.getSessionId();
        const res = await chatService.createSession(currentMessage || "New Sketch", sid, currentMessage);
        if (res.success) {
          currentSessionId = sid;
          navigate(`/generator/${sid}`, { replace: true });
        }
      }
      await chatService.sendMessage(
        currentMessage || "Generate a detailed prompt for this vision.",
        '@cf/meta/llama-4-scout-17b-16e-instruct',
        (chunk) => {
          setStreamingContent(prev => prev + chunk);
        },
        currentImage ?? undefined
      );
      await loadMessages();
    } catch (error) {
      toast.error("The sketch got smudged. Try again!");
    } finally {
      setIsGenerating(false);
      setStreamingContent('');
    }
  };
  return (
    <AppLayout className="bg-background flex flex-col h-screen overflow-hidden">
      <div className="flex-1 flex flex-col max-w-5xl mx-auto w-full px-4 py-6 md:py-8 h-full">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-sketch">Sketchbook</h1>
            <div className="hidden sm:flex items-center gap-2 bg-accent/30 px-3 py-1 sketch-border scale-90">
              <Sparkles className="w-3 h-3" />
              <span className="text-[10px] font-sketch">Llama-4 Scout Engine</span>
            </div>
          </div>
          <button
            onClick={() => {
              navigate('/generator');
              chatService.newSession();
              setMessages([]);
            }}
            className="sketch-button py-2 px-4 text-sm"
          >
            <PlusCircle className="w-4 h-4 mr-2" /> New Vision
          </button>
        </header>
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto pr-4 space-y-8 scroll-smooth pb-32"
        >
          {messages.length === 0 && !isGenerating && (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-6 opacity-60">
              <div className="w-20 h-20 sketch-border flex items-center justify-center bg-muted rotate-3">
                 <Sparkles className="w-10 h-10 animate-pulse" />
              </div>
              <div className="max-w-md">
                <p className="font-sketch text-2xl">Blank Canvas</p>
                <p className="font-display italic text-sm">Upload an image below. Llama-4 Scout will analyze it and generate an evocative prompt.</p>
              </div>
            </div>
          )}
          {messages.map((msg) => (
            <MessageRenderer key={msg.id} role={msg.role} content={msg.content} />
          ))}
          {streamingContent && (
            <MessageRenderer role="assistant" content={streamingContent} isStreaming={true} />
          )}
        </div>
        <div className="fixed bottom-0 left-0 right-0 md:left-64 p-4 md:p-8 bg-gradient-to-t from-background via-background/90 to-transparent z-10">
          <div className="max-w-3xl mx-auto space-y-4">
            {image && (
              <div className="relative w-24 h-24 sketch-border rotate-[-2deg] overflow-hidden animate-in fade-in zoom-in group">
                <img src={image} className="w-full h-full object-cover" alt="Draft" />
                <button
                  onClick={() => setImage(null)}
                  className="absolute top-1 right-1 bg-background rounded-full border border-foreground p-0.5 hover:bg-muted"
                >
                  <PlusCircle className="w-3 h-3 rotate-45" />
                </button>
              </div>
            )}
            <form onSubmit={handleGenerate} className="relative group">
              <div className="absolute -left-12 bottom-2 hidden md:block">
                 <ImageUploader
                  className="h-10 w-10 !p-0 !rounded-full overflow-hidden border-2 border-foreground hover:scale-110 transition-transform"
                  selectedImage={null}
                  onImageSelected={setImage}
                  onClear={() => setImage(null)}
                />
              </div>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={image ? "Describe desired style (e.g., Cyberpunk, Oil Painting)..." : "Ask for a prompt or upload an image..."}
                className="sketch-input w-full pr-16 h-14 text-lg font-display bg-white dark:bg-zinc-900 shadow-sm"
                disabled={isGenerating}
              />
              <button
                type="submit"
                disabled={isGenerating || (!input.trim() && !image)}
                className="absolute right-2 top-2 p-2 sketch-button !shadow-none !px-4 hover:bg-accent disabled:opacity-50"
              >
                {isGenerating ? <Wand2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </form>
            <p className="text-[10px] text-center text-muted-foreground font-sketch uppercase tracking-widest">
              Llama-4 Scout Optimized • High Fidelity Visions
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}