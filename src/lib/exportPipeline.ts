import { toPng } from 'html-to-image';
import type { CanvasSize } from '@/store';

const EXCLUDE_EXPORT_DATA_ATTRIBUTE = 'exclude-from-export';

// Export settings
const EXPORT_PIXEL_RATIO = 1;

export interface ExportOptions {
  /** The DOM element representing the device area */
  element: HTMLElement;
  /** The canvas/device size for naming and validation */
  canvasSize: CanvasSize;
}

export interface ExportResult {
  success: boolean;
  error?: string;
}

/**
 * Export the device area as a PNG image
 * 
 * This captures the device area DOM node and converts it to a PNG,
 * cropping exactly to the device dimensions.
 */
export async function exportAsPng(options: ExportOptions): Promise<ExportResult> {
  const { element, canvasSize } = options;

  try {
    // Generate PNG data URL
    const dataUrl = await toPng(element, {
      // Render at exact device dimensions
      width: canvasSize.width,
      height: canvasSize.height,
      // Don't apply any scaling
      pixelRatio: EXPORT_PIXEL_RATIO,
      // Exclude selection borders during export
      filter: (node) => {
        // Keep all nodes except selection UI
        if (node instanceof HTMLElement) {
          return !node.dataset.attribute?.includes(EXCLUDE_EXPORT_DATA_ATTRIBUTE);
        }
        return true;
      },
    });

    // Create download link
    const link = document.createElement('a');
    link.download = `${canvasSize.deviceName.replace(/[^a-zA-Z0-9]/g, '-')}-wallpaper.png`;
    link.href = dataUrl;
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return { success: true };
  } catch (error) {
    console.error('Export failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown export error',
    };
  }
}