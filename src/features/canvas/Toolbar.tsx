import { useState } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { Button } from '@/components/ui/button';
import { DeviceSelector, ImageUpload } from '@/features/canvas';
import { useDocumentStore, useViewStore } from '@/store';
import { exportAsPng } from '@/lib/exportPipeline';
import { Download, ZoomIn, ZoomOut, Undo2, Redo2 } from 'lucide-react';

// Zoom settings
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2;
const ZOOM_STEP = 0.1;
const ZOOM_PERCENTAGE_MULTIPLIER = 100;

interface ToolbarProps {
  canvasRef: React.RefObject<HTMLDivElement | null>;
}

export function Toolbar({ canvasRef }: ToolbarProps) {
  const [isExporting, setIsExporting] = useState(false);
  const { layers, canvasSize, undo, redo, canUndo, canRedo } = useDocumentStore();
  const { zoomLevel, setZoomLevel } = useViewStore();

  // Keyboard shortcuts for undo/redo
  useHotkeys('mod+z', (e) => {
    e.preventDefault();
    if (canUndo()) undo();
  }, { enableOnFormTags: false });

  useHotkeys('mod+shift+z, ctrl+y', (e) => {
    e.preventDefault();
    if (canRedo()) redo();
  }, { enableOnFormTags: false });

  const handleExport = async () => {
    if (!canvasRef.current) return;

    setIsExporting(true);

    const result = await exportAsPng({
      element: canvasRef.current,
      canvasSize,
    });

    if (!result.success) {
      console.error('Export failed:', result.error);
      alert(`Export failed: ${result.error}`);
    }

    setIsExporting(false);
  };

  const handleZoomIn = () => setZoomLevel(zoomLevel + ZOOM_STEP);
  const handleZoomOut = () => setZoomLevel(zoomLevel - ZOOM_STEP);

  return (
    <header className="border-b px-4 py-2 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-semibold">Vision Board Builder</h1>
        <DeviceSelector />
      </div>

      <div className="flex items-center gap-2">
        {/* Undo/Redo controls */}
        <div className="flex items-center gap-1 border rounded-md">
          <Button
            variant="ghost"
            size="sm"
            onClick={undo}
            disabled={!canUndo()}
            title="Undo (⌘Z)"
          >
            <Undo2 className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={redo}
            disabled={!canRedo()}
            title="Redo (⌘⇧Z)"
          >
            <Redo2 className="w-4 h-4" />
          </Button>
        </div>

        <ImageUpload />

        {/* Zoom controls */}
        <div className="flex items-center gap-1 border rounded-md">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomOut}
            disabled={zoomLevel <= ZOOM_MIN}
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
          <span className="text-sm w-12 text-center">
            {Math.round(zoomLevel * ZOOM_PERCENTAGE_MULTIPLIER)}%
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomIn}
            disabled={zoomLevel >= ZOOM_MAX}
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
        </div>

        <Button
          onClick={handleExport}
          disabled={isExporting || layers.length === 0}
          size="sm"
        >
          <Download className="w-4 h-4 mr-2" />
          {isExporting ? 'Exporting...' : 'Export PNG'}
        </Button>
      </div>
    </header>
  );
}
