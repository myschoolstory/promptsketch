import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ImageUploader } from '@/components/ImageUploader';
import { Button } from '@/components/ui/button';
import { chatService } from '@/lib/chat';
import { Copy, RefreshCw, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
export function GeneratorPage() {
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const handleGenerate = async () => {
    if (!image) {
      toast.error("Please upload an image first!");
      return;
    }
    setIsGenerating(true);
    setPrompt('');
    try {
      await chatService.sendMessage(
        "Generate a professional AI art prompt based on this image. Use Midjourney style keywords.",
        undefined,
        (chunk) => {
          setPrompt(prev => prev + chunk);
        }
      );
    } catch (error) {
      toast.error("Something went wrong sketching the prompt.");
    } finally {
      setIsGenerating(false);
    }
  };
  const copyToClipboard = () => {
    navigator.clipboard.writeText(prompt);
    toast.success("Prompt copied to sketchbook!");
  };
  return (
    <AppLayout container className="bg-background">
      <div className="max-w-4xl mx-auto space-y-12">
        <header className="text-center space-y-4">
          <h1 className="text-5xl font-sketch">The Vision Box</h1>
          <p className="text-muted-foreground font-display text-lg">
            Upload a reference image and let the AI sketch its essence into words.
          </p>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="space-y-6">
            <h2 className="text-2xl font-sketch flex items-center gap-2">
              <RefreshCw className="w-5 h-5" /> Vision Input
            </h2>
            <ImageUploader 
              selectedImage={image} 
              onImageSelected={setImage} 
              onClear={() => setImage(null)} 
            />
            <button 
              onClick={handleGenerate}
              disabled={isGenerating || !image}
              className="sketch-button w-full disabled:opacity-50"
            >
              {isGenerating ? "Sketching..." : "Generate Prompt"}
              <Wand2 className="ml-2 w-5 h-5" />
            </button>
          </div>
          <div className="space-y-6">
            <h2 className="text-2xl font-sketch flex items-center gap-2">
              <Copy className="w-5 h-5" /> Resulting Sketch
            </h2>
            <div className="sketch-card min-h-[256px] flex flex-col">
              {prompt ? (
                <div className="flex-1 flex flex-col">
                  <p className="font-display italic text-lg leading-relaxed flex-1">
                    {prompt}
                  </p>
                  <div className="mt-4 pt-4 border-t-2 border-dashed border-foreground flex justify-end">
                    <Button variant="ghost" size="sm" onClick={copyToClipboard} className="font-sketch">
                      Copy Text
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-muted-foreground italic font-display">
                  {isGenerating ? "Analyzing vision..." : "Your prompt will appear here like magic."}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}