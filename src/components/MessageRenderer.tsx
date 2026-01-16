import React from 'react';
import { cn } from '@/lib/utils';
import { Copy, Check, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import type { MessageContent } from '../../worker/types';
interface MessageRendererProps {
  content: MessageContent;
  role: 'user' | 'assistant' | 'system';
  isStreaming?: boolean;
}
export function MessageRenderer({ content, role, isStreaming }: MessageRendererProps) {
  const [copied, setCopied] = React.useState(false);
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Prompt copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };
  const renderItem = (item: any, index: number) => {
    if (typeof item === 'string') {
      return (
        <div key={index} className="relative group/text">
          <p className="font-display text-base md:text-lg leading-relaxed whitespace-pre-wrap break-words">
            {item}
          </p>
          {role === 'assistant' && !isStreaming && (
            <button
              onClick={() => handleCopy(item)}
              className="absolute -top-3 -right-3 md:-top-4 md:-right-4 p-2 bg-background border-2 border-foreground rounded-sketch-sm opacity-100 md:opacity-0 group-hover/text:opacity-100 transition-all hover:bg-accent shadow-sm z-10"
              title="Copy prompt"
            >
              {copied ? <Check className="w-3 h-3 md:w-4 md:h-4" /> : <Copy className="w-3 h-3 md:w-4 md:h-4" />}
            </button>
          )}
        </div>
      );
    }
    if (item.type === 'text') {
      return (
        <div key={index} className="relative group/text">
          <p className="font-display text-base md:text-lg leading-relaxed whitespace-pre-wrap break-words">
            {item.text}
          </p>
          {role === 'assistant' && !isStreaming && item.text && (
            <button
              onClick={() => handleCopy(item.text!)}
              className="absolute -top-3 -right-3 md:-top-4 md:-right-4 p-2 bg-background border-2 border-foreground rounded-sketch-sm opacity-100 md:opacity-0 group-hover/text:opacity-100 transition-all hover:bg-accent shadow-sm z-10"
              title="Copy prompt"
            >
              {copied ? <Check className="w-3 h-3 md:w-4 md:h-4" /> : <Copy className="w-3 h-3 md:w-4 md:h-4" />}
            </button>
          )}
        </div>
      );
    }
    if (item.type === 'image_url') {
      return (
        <div key={index} className="my-4 sketch-border overflow-hidden aspect-video bg-muted shadow-sm rotate-1 max-w-sm ml-auto">
          <img
            src={item.image_url.url}
            alt="Uploaded vision"
            className="w-full h-full object-cover"
          />
        </div>
      );
    }
    return null;
  };
  const contentArray = Array.isArray(content) ? content : [content];
  return (
    <div className={cn(
      "space-y-2 relative animate-in fade-in slide-in-from-bottom-2 duration-300",
      role === 'user' ? "flex flex-col items-end" : "flex flex-col items-start"
    )}>
      {role === 'assistant' && (
        <div className="flex items-center gap-1.5 mb-1 ml-4 opacity-70">
          <div className="p-1 bg-primary text-primary-foreground rounded-full">
            <Sparkles className="w-3 h-3" />
          </div>
          <span className="font-sketch text-[11px] uppercase tracking-tighter">Vision Master</span>
        </div>
      )}
      <div className={cn(
        "inline-block max-w-[95%] md:max-w-[85%] text-left relative",
        role === 'assistant' ? "sketch-card bg-card" : "sketch-card bg-accent/20 border-dashed"
      )}>
        <div className="space-y-3">
          {contentArray.map((item, idx) => renderItem(item, idx))}
        </div>
        {isStreaming && (
          <div className="flex gap-1 ml-1 mt-2 items-center opacity-40">
            <div className="w-1.5 h-1.5 bg-foreground rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-1.5 h-1.5 bg-foreground rounded-full animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-1.5 h-1.5 bg-foreground rounded-full animate-bounce"></div>
          </div>
        )}
      </div>
    </div>
  );
}