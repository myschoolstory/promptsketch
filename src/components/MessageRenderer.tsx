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
        <div key={index} className="relative group">
          <p className="font-display text-lg leading-relaxed mb-2 whitespace-pre-wrap">
            {item}
          </p>
          {role === 'assistant' && !isStreaming && (
            <button
              onClick={() => handleCopy(item)}
              className="absolute -top-2 -right-2 p-2 bg-background border-2 border-foreground rounded-sketch-sm opacity-0 group-hover:opacity-100 transition-all hover:bg-accent shadow-sm"
              title="Copy prompt"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            </button>
          )}
        </div>
      );
    }
    if (item.type === 'text') {
      return (
        <div key={index} className="relative group">
          <p className="font-display text-lg leading-relaxed mb-2 whitespace-pre-wrap">
            {item.text}
          </p>
          {role === 'assistant' && !isStreaming && item.text && (
            <button
              onClick={() => handleCopy(item.text!)}
              className="absolute -top-2 -right-2 p-2 bg-background border-2 border-foreground rounded-sketch-sm opacity-0 group-hover:opacity-100 transition-all hover:bg-accent shadow-sm"
              title="Copy prompt"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            </button>
          )}
        </div>
      );
    }
    if (item.type === 'image_url') {
      return (
        <div key={index} className="my-4 sketch-border overflow-hidden aspect-video bg-muted shadow-sm rotate-1">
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
      "space-y-2 relative",
      role === 'user' ? "text-right" : "text-left"
    )}>
      {role === 'assistant' && (
        <div className="flex items-center gap-1 mb-1 ml-4 opacity-50">
          <Sparkles className="w-3 h-3" />
          <span className="font-sketch text-[10px] uppercase tracking-tighter">Llama-4 Scout Vision</span>
        </div>
      )}
      <div className={cn(
        "inline-block max-w-[90%] md:max-w-[80%] text-left relative",
        role === 'assistant' ? "sketch-card bg-card" : "sketch-card bg-secondary/20 border-dashed"
      )}>
        {contentArray.map((item, idx) => renderItem(item, idx))}
        {isStreaming && (
          <span className="inline-flex gap-1 ml-1 items-center">
            <span className="w-1.5 h-1.5 bg-foreground rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            <span className="w-1.5 h-1.5 bg-foreground rounded-full animate-bounce [animation-delay:-0.15s]"></span>
            <span className="w-1.5 h-1.5 bg-foreground rounded-full animate-bounce"></span>
          </span>
        )}
      </div>
    </div>
  );
}