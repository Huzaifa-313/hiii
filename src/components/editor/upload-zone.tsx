'use client';

import { useCallback, useState, useRef } from 'react';
import { UploadCloud } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';

type UploadZoneProps = {
  onFileChange: (file: File | null) => void;
};

export function UploadZone({ onFileChange }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        onFileChange(e.dataTransfer.files[0]);
        e.dataTransfer.clearData();
      }
    },
    [onFileChange]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileChange(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      className={cn(
        'w-full h-full min-h-[400px] flex items-center justify-center p-8',
        'bg-card rounded-lg border-2 border-dashed transition-colors',
        isDragging ? 'border-primary bg-primary/10' : 'border-border'
      )}
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
    >
      <div className="text-center space-y-4">
        <div className="mx-auto bg-secondary p-4 rounded-full w-fit">
            <UploadCloud className="h-12 w-12 text-muted-foreground" />
        </div>
        <h3 className="text-2xl font-semibold font-headline">
          Upload Your Content
        </h3>
        <p className="text-muted-foreground">
          Drag and drop an image or video file here, or click to browse.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          id="file-upload"
          className="hidden"
          accept="image/*,video/*"
          onChange={handleChange}
        />
        <Button onClick={onButtonClick}>Browse Files</Button>
      </div>
    </div>
  );
}
