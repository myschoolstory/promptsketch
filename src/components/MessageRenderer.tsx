import React from 'react';
import { cn } from '@/lib/utils';
import type { MessageContent } from '../../worker/types';
interface MessageRendererProps {
  content: MessageContent;
  role: 'user' | 'assistant' | 'system';
  isStreaming?: boolean;
}
export function MessageRenderer({ content, role, isStreaming }: MessageRendererProps) {
  const renderItem = (item: any, index: number) => {
    if (typeof item === 'string') {
      return (
        <p key={index} className="font-display text-lg leading-relaxed mb-2 whitespace-pre-wrap">
          {item}
        </p>
      );
    }
    if (item.type === 'text') {
      return (
        <p key={index} className="font-display text-lg leading-relaxed mb-2 whitespace-pre-wrap">
          {item.text}
        </p>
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
      "space-y-2",
      role === 'user' ? "text-right" : "text-left"
    )}>
      <div className={cn(
        "inline-block max-w-[90%] md:max-w-[80%] text-left",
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