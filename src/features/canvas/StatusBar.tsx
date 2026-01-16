import { useDocumentStore } from '@/store';

export function StatusBar() {
  const { layers, canvasSize } = useDocumentStore();

  return (
    <footer className="border-t px-4 py-1 text-xs text-muted-foreground flex items-center justify-between">
      <span>
        {canvasSize.deviceName} ({canvasSize.width}×{canvasSize.height})
      </span>
      <span>
        {layers.length} layer{layers.length !== 1 ? 's' : ''}
      </span>
    </footer>
  );
}
