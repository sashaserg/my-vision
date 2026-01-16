import { useDocumentStore, useViewStore, type Layer } from '@/store';
import { cn } from '@/lib/utils';


interface LayerItemProps {
  layer: Layer;
  isSelected: boolean;
  onClick: () => void;
}

function LayerItem({ layer, isSelected, onClick }: LayerItemProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer transition-colors",
        "hover:bg-accent hover:text-accent-foreground",
        isSelected && "bg-primary text-primary-foreground"
      )}
      onClick={onClick}
    >
      {/* Layer name */}
      <span className="flex-1 text-sm truncate">
        Layer {layer.id.split('-').pop()}
      </span>

      {/* Z-index indicator */}
      <span className="text-xs opacity-70">
        {layer.zIndex}
      </span>
    </div>
  );
}

export function LayersPanel() {
  const { layers } = useDocumentStore();
  const { selectedLayerId, selectLayer } = useViewStore();

  // Sort layers by z-index (highest first for stacking visualization)
  const sortedLayers = [...layers].sort((a, b) => b.zIndex - a.zIndex);

  const handleLayerSelect = (layerId: string) => {
    selectLayer(layerId);
  };

  const handlePanelClick = (e: React.MouseEvent) => {
    // Deselect when clicking empty area
    if (e.target === e.currentTarget) {
      selectLayer(null);
    }
  };

  if (layers.length === 0) {
    return (
      <div className="w-64 border-l bg-background flex flex-col">
        <div className="p-3 border-b">
          <h2 className="text-sm font-semibold">Layers</h2>
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <p className="text-sm text-muted-foreground text-center">
            No layers yet.<br />
            Add images to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-64 border-l bg-background flex flex-col">
      {/* Header */}
      <div className="p-3 border-b">
        <h2 className="text-sm font-semibold">Layers</h2>
        <p className="text-xs text-muted-foreground">
          {layers.length} layer{layers.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Layers list */}
      <div className="flex-1 p-2 space-y-1" onClick={handlePanelClick}>
        {sortedLayers.map((layer) => (
          <LayerItem
            key={layer.id}
            layer={layer}
            isSelected={selectedLayerId === layer.id}
            onClick={() => handleLayerSelect(layer.id)}
          />
        ))}
      </div>
    </div>
  );
}