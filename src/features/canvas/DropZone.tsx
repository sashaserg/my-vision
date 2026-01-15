import { useState, useCallback, useRef } from 'react';
import { useAddImageLayer } from './useAddImageLayer';
import { Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DropZoneProps {
  children: React.ReactNode;
}

export function DropZone({ children }: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  // Tracks enter/leave events across child elements to prevent flickering
  const dragCounterRef = useRef(0);
  const { addImageAsLayer } = useAddImageLayer();

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const imageFiles = Array.from(files).filter((file) =>
        file.type.startsWith('image/')
      );

      if (imageFiles.length === 0) return;

      setIsProcessing(true);

      // Process files sequentially to maintain order (newest on top)
      for (const file of imageFiles) {
        try {
          await addImageAsLayer(file);
        } catch (error) {
          console.error('Failed to process image:', error);
        }
      }

      setIsProcessing(false);
    },
    [addImageAsLayer]
  );

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current++;
    
    if (e.dataTransfer.types.includes('Files')) {
      setIsDragOver(true);
    }
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current--;
    
    if (dragCounterRef.current === 0) {
      setIsDragOver(false);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      
      dragCounterRef.current = 0;
      setIsDragOver(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFiles(files);
      }
    },
    [handleFiles]
  );

  return (
    <div
      className="relative flex-1 flex flex-col"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {children}

      {/* Drag overlay */}
      {isDragOver && (
        <div className="absolute inset-0 z-50 bg-blue-500/20 backdrop-blur-sm flex items-center justify-center pointer-events-none">
          <div className="bg-background border-2 border-dashed border-blue-500 rounded-lg p-8 flex flex-col items-center gap-2">
            <Upload className="w-12 h-12 text-blue-500" />
            <p className="text-lg font-medium">Drop images here</p>
            <p className="text-sm text-muted-foreground">
              Images will be added as new layers
            </p>
          </div>
        </div>
      )}

      {/* Processing indicator */}
      {isProcessing && (
        <div className="absolute inset-0 z-50 bg-background/50 flex items-center justify-center pointer-events-none">
          <div className={cn(
            "bg-background border rounded-lg p-4 flex items-center gap-3",
            "shadow-lg"
          )}>
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium">Processing images...</p>
          </div>
        </div>
      )}
    </div>
  );
}
