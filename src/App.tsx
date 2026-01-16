import { useRef } from 'react';
import { Canvas, DropZone, Layer, LayersPanel, StatusBar, Toolbar } from '@/features/canvas';
import { useDocumentStore } from '@/store';

function App() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const { layers } = useDocumentStore();

  // Sort layers by zIndex for rendering
  const sortedLayers = [...layers].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div className="h-screen flex flex-col bg-background text-foreground">
      <Toolbar canvasRef={canvasRef} />

      {/* Main content area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Canvas area with drop zone */}
        <DropZone>
          <Canvas ref={canvasRef}>
            {sortedLayers.map((layer) => (
              <Layer key={layer.id} layer={layer} />
            ))}
          </Canvas>

          {/* Empty state - outside scaled canvas */}
          {layers.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground pointer-events-none">
              <p>Drop images here or click "Add Image" to get started</p>
            </div>
          )}
        </DropZone>

        {/* Layers panel */}
        <LayersPanel />
      </div>

      <StatusBar />
    </div>
  );
}

export default App;
