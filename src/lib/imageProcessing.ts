/**
 * Image processing utilities
 * Handles downscaling large images to prevent memory/performance issues
 */

// Maximum dimension for processed images (width or height)
const MAX_IMAGE_DIMENSION = 3000;

export interface ProcessedImage {
  /** Blob URL for the processed image */
  blobUrl: string;
  /** Original width before processing */
  originalWidth: number;
  /** Original height before processing */
  originalHeight: number;
  /** Width after processing */
  width: number;
  /** Height after processing */
  height: number;
  /** Whether the image was downscaled */
  wasDownscaled: boolean;
}

/**
 * Calculate the scaled dimensions for an image that exceeds max size
 * Maintains aspect ratio while ensuring neither dimension exceeds maxSize
 */
export function calculateScaledDimensions(
  width: number,
  height: number,
  maxSize: number = MAX_IMAGE_DIMENSION
): { width: number; height: number; scale: number } {
  if (width <= maxSize && height <= maxSize) {
    return { width, height, scale: 1 };
  }

  const scale = Math.min(maxSize / width, maxSize / height);
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
    scale,
  };
}

/**
 * Downscale an image using Canvas API if it exceeds maximum dimensions
 * Returns a blob URL for the processed image
 */
export async function processImage(file: File): Promise<ProcessedImage> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const originalUrl = URL.createObjectURL(file);

    img.onload = () => {
      const originalWidth = img.naturalWidth;
      const originalHeight = img.naturalHeight;

      const { width, height, scale } = calculateScaledDimensions(
        originalWidth,
        originalHeight,
        MAX_IMAGE_DIMENSION
      );

      console.log({
        width, height, scale,
        originalHeight, originalWidth
      });
      

      // If no downscaling needed, return original
      if (scale === 1) {
        resolve({
          blobUrl: originalUrl,
          originalWidth,
          originalHeight,
          width,
          height,
          wasDownscaled: false,
        });
        return;
      }

      // Create canvas for downscaling
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(originalUrl);
        reject(new Error('Failed to get canvas context'));
        return;
      }

      // Use high-quality image smoothing
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Draw scaled image
      ctx.drawImage(img, 0, 0, width, height);

      // Convert to blob and create URL
      canvas.toBlob(
        (blob) => {
          // Clean up original URL since we're creating a new one
          URL.revokeObjectURL(originalUrl);

          if (!blob) {
            reject(new Error('Failed to create image blob'));
            return;
          }

          const blobUrl = URL.createObjectURL(blob);
          resolve({
            blobUrl,
            originalWidth,
            originalHeight,
            width,
            height,
            wasDownscaled: true,
          });
        },
        file.type || 'image/png',
        0.92 // Quality for JPEG
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(originalUrl);
      reject(new Error('Failed to load image'));
    };

    img.src = originalUrl;
  });
}

/**
 * Process multiple image files in parallel
 */
export async function processImages(files: File[]): Promise<ProcessedImage[]> {
  return Promise.all(files.map(processImage));
}
