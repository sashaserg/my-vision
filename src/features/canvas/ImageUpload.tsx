import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { useAddImageLayer } from './useAddImageLayer';
import { ImagePlus } from 'lucide-react';

export function ImageUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { addImageAsLayer } = useAddImageLayer();

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Process all selected files
    for (const file of Array.from(files)) {
      try {
        await addImageAsLayer(file);
      } catch (error) {
        console.error('Failed to process image:', error);
      }
    }

    // Reset input so same file can be selected again
    e.target.value = '';
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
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