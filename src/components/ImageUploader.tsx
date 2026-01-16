import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Image as ImageIcon, UploadCloud, X } from 'lucide-react';
import { cn } from '@/lib/utils';
interface ImageUploaderProps {
  onImageSelected: (base64: string) => void;
  selectedImage: string | null;
  onClear: () => void;
  className?: string;
}
export function ImageUploader({ onImageSelected, selectedImage, onClear, className }: ImageUploaderProps) {
  const resizeImage = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDim = 800;
          if (width > height) {
            if (width > maxDim) {
              height *= maxDim / width;
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width *= maxDim / height;
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const base64 = await resizeImage(acceptedFiles[0]);
      onImageSelected(base64);
    }
  }, [onImageSelected]);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false
  });
  if (selectedImage) {
    return (
      <div className={cn("relative sketch-card overflow-hidden h-64", className)}>
        <img src={selectedImage} alt="Selected" className="w-full h-full object-cover" />
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onClear(); }}
          className="absolute top-2 right-2 p-1 bg-background border-2 border-foreground rounded-full hover:bg-muted z-10"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }
  const isSmall = className?.includes('h-10') || className?.includes('w-10');
  return (
    <div
      {...getRootProps()}
      className={cn(
        "sketch-card h-64 flex flex-col items-center justify-center cursor-pointer transition-all border-dashed",
        isDragActive ? "bg-accent scale-95" : "bg-card hover:bg-muted/50",
        className
      )}
    >
      <input {...getInputProps()} />
      {isSmall ? (
        <UploadCloud className="w-5 h-5 text-foreground" />
      ) : (
        <>
          <UploadCloud className="w-12 h-12 mb-4 text-muted-foreground" />
          <p className="font-sketch text-center px-4">
            {isDragActive ? "Drop the sketch here!" : "Drag & drop an image or click to browse"}
          </p>
          <span className="text-xs text-muted-foreground mt-2">Maximum 800px resized internally</span>
        </>
      )}
    </div>
  );
}