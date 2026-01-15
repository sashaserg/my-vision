import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { useDocumentStore } from '@/store';
import { ImagePlus } from 'lucide-react';

// Image sizing - ratio of canvas dimensions for initial placement
const IMAGE_INITIAL_SIZE_RATIO = 0.5;
const IMAGE_INITIAL_ROTATION = 0;

export function ImageUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { addLayer, canvasSize } = useDocumentStore();

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Create blob URL for the image
    const blobUrl = URL.createObjectURL(file);

    // Load image to get dimensions
    const img = new Image();
    img.onload = () => {
      // Calculate initial size - fit within canvas while maintaining aspect ratio
      const maxWidth = canvasSize.width * IMAGE_INITIAL_SIZE_RATIO;
      const maxHeight = canvasSize.height * IMAGE_INITIAL_SIZE_RATIO;
      
      let width = img.naturalWidth;
      let height = img.naturalHeight;
      
      // Scale down if larger than max
      if (width > maxWidth || height > maxHeight) {
        const scale = Math.min(maxWidth / width, maxHeight / height);
        width = width * scale;
        height = height * scale;
      }

      // Center the image on the canvas
      const x = (canvasSize.width - width) / 2;
      const y = (canvasSize.height - height) / 2;

      addLayer({
        blobUrl,
        x,
        y,
        width,
        height,
        rotation: IMAGE_INITIAL_ROTATION,
      });
    };
    img.src = blobUrl;

    // Reset input so same file can be selected again
    e.target.value = '';
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <Button onClick={handleClick} variant="outline" size="sm">
        <ImagePlus className="w-4 h-4 mr-2" />
        Add Image
      </Button>
    </>
  );
}