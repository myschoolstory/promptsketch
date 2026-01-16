import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Palette, Zap } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Toaster } from '@/components/ui/sonner';
export function HomePage() {
  return (
    <div className="min-h-screen bg-background relative selection:bg-black selection:text-white">
      <ThemeToggle />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
        <div className="text-center space-y-8">
          <div className="inline-block sketch-border px-6 py-2 bg-yellow-100 dark:bg-yellow-900 rotate-[-2deg]">
            <span className="font-sketch text-xl">v1.0 Vision Core</span>
          </div>
          <h1 className="text-6xl md:text-9xl font-sketch leading-tight tracking-tighter">
            Prompt<span className="italic underline decoration-4 underline-offset-8">Sketch</span>
          </h1>
          <p className="max-w-2xl mx-auto font-display text-xl md:text-2xl text-muted-foreground">
            Transform your visual inspirations into detailed AI art prompts with an illustrative touch.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-10">
            <Link to="/generator" className="sketch-button px-12 py-5 text-2xl">
              Start Sketching
              <Sparkles className="ml-3 w-6 h-6" />
            </Link>
            <a href="https://github.com" target="_blank" className="font-sketch text-lg underline underline-offset-4 hover:opacity-70 transition-opacity">
              View Sketchbook
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-32 max-w-5xl mx-auto">
            <div className="sketch-card flex flex-col items-center text-center space-y-4">
              <div className="p-4 bg-blue-100 rounded-full dark:bg-blue-900">
                <Palette className="w-8 h-8" />
              </div>
              <h3 className="font-sketch text-2xl">Artistic Vision</h3>
              <p className="font-display">Our AI speaks the language of painters, photographers, and digital artists.</p>
            </div>
            <div className="sketch-card flex flex-col items-center text-center space-y-4 rotate-1">
              <div className="p-4 bg-green-100 rounded-full dark:bg-green-900">
                <Zap className="w-8 h-8" />
              </div>
              <h3 className="font-sketch text-2xl">Lightning Fast</h3>
              <p className="font-display">Get evocative prompts in seconds, optimized for Flux and Midjourney.</p>
            </div>
            <div className="sketch-card flex flex-col items-center text-center space-y-4 -rotate-1">
              <div className="p-4 bg-purple-100 rounded-full dark:bg-purple-900">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="font-sketch text-2xl">Style Refinement</h3>
              <p className="font-display">Use the sketchbook chat to tweak and refine your prompts effortlessly.</p>
            </div>
          </div>
        </div>
      </main>
      <footer className="py-12 text-center border-t-2 border-dashed border-foreground mt-20">
        <p className="font-sketch text-muted-foreground">
          Built with 🖌️ and Cloudflare Workers
        </p>
        <p className="text-xs text-muted-foreground mt-4 max-w-md mx-auto px-4 italic">
          Note: This project has AI capabilities. There is a limit on the number of requests across all user apps.
        </p>
      </footer>
      <Toaster richColors />
    </div>
  );
}