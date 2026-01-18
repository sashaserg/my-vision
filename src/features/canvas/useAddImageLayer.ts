import { useCallback } from 'react';
import { useDocumentStore } from '@/store';
import { processImage } from '@/lib/imageProcessing';

// Image sizing - ratio of canvas dimensions for initial placement
const IMAGE_INITIAL_SIZE_RATIO = 0.5;
const IMAGE_INITIAL_ROTATION = 0;

/**
 * Hook that provides a function to process an image file and add it as a layer.
 * Handles downscaling, sizing, and centering on the canvas.
 */
export function useAddImageLayer() {
  const { addLayer, canvasSize } = useDocumentStore();

  const addImageAsLayer = useCallback(
    async (file: File) => {
      // Process (and potentially downscale) the image
      const processed = await processImage(file);

      // Calculate initial display size - fit within canvas while maintaining aspect ratio
      const maxWidth = canvasSize.width * IMAGE_INITIAL_SIZE_RATIO;
      const maxHeight = canvasSize.height * IMAGE_INITIAL_SIZE_RATIO;

      let width = processed.width;
      let height = processed.height;

      // Scale down for display if larger than max
      if (width > maxWidth || height > maxHeight) {
        const scale = Math.min(maxWidth / width, maxHeight / height);
        width = width * scale;
        height = height * scale;
      }

      // Center the image on the canvas
      const x = (canvasSize.width - width) / 2;
      const y = (canvasSize.height - height) / 2;

      // History is automatically saved by the store middleware
      addLayer({
        blobUrl: processed.blobUrl,
        x,
        y,
        width,
        height,
        rotation: IMAGE_INITIAL_ROTATION,
      });
    },
    [addLayer, canvasSize]
  );

  return { addImageAsLayer };
}
