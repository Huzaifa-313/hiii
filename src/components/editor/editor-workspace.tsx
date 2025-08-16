'use client';

import { useState, useRef, useCallback } from 'react';
import { suggestAiFilters } from '@/ai/flows/ai-filter-suggestions';
import { useToast } from '@/hooks/use-toast';
import { UploadZone } from './upload-zone';
import { ToolsSidebar } from './tools-sidebar';
import { Button } from '../ui/button';
import { Download } from 'lucide-react';
import type { Edits } from './tools-sidebar';

export function EditorWorkspace() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [edits, setEdits] = useState<Edits>({
    brightness: 100,
    contrast: 100,
    saturate: 100,
    rotation: 0,
  });
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const resetState = () => {
    setFile(null);
    setFilePreviewUrl(null);
    setIsLoadingAi(false);
    setAiSuggestions([]);
    setEdits({
      brightness: 100,
      contrast: 100,
      saturate: 100,
      rotation: 0,
    });
    setActiveFilter(null);
  };

  const handleFileChange = useCallback(
    async (uploadedFile: File | null) => {
      if (!uploadedFile) return;

      if (!uploadedFile.type.startsWith('image/')) {
        toast({
          title: 'Unsupported File Type',
          description: 'Please upload an image file.',
          variant: 'destructive',
        });
        return;
      }

      resetState();
      setFile(uploadedFile);
      const url = URL.createObjectURL(uploadedFile);
      setFilePreviewUrl(url);

      setIsLoadingAi(true);
      try {
        const reader = new FileReader();
        reader.readAsDataURL(uploadedFile);
        reader.onloadend = async () => {
          const base64data = reader.result as string;
          const { suggestedFilters } = await suggestAiFilters({
            contentDataUri: base64data,
          });
          setAiSuggestions(suggestedFilters);
        };
      } catch (error) {
        console.error('Error getting AI suggestions:', error);
        toast({
          title: 'AI Error',
          description: 'Could not get AI filter suggestions.',
          variant: 'destructive',
        });
      } finally {
        setIsLoadingAi(false);
      }
    },
    [toast]
  );

  const getCssFilterString = (filterName: string | null, currentEdits: Edits) => {
    let filterString = `brightness(${currentEdits.brightness}%) contrast(${currentEdits.contrast}%) saturate(${currentEdits.saturate}%)`;

    switch (filterName) {
      case 'VintageFilm':
        filterString += ' sepia(60%)';
        break;
      case 'CinematicGlow':
        filterString += ' brightness(120%) contrast(110%)';
        break;
      case 'NeonDreams':
        filterString += ' hue-rotate(90deg) saturate(200%)';
        break;
      case 'UrbanCool':
        filterString += ' grayscale(50%) contrast(120%)';
        break;
      case 'PastelPop':
        filterString += ' saturate(150%) contrast(90%)';
        break;
    }
    return filterString;
  };

  const handleExport = () => {
    if (!imageRef.current || !canvasRef.current) return;
    const image = imageRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { naturalWidth: width, naturalHeight: height } = image;
    canvas.width = width;
    canvas.height = height;

    ctx.filter = getCssFilterString(activeFilter, edits);
    
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate((edits.rotation * Math.PI) / 180);
    ctx.drawImage(image, -width / 2, -height / 2, width, height);
    ctx.restore();

    const link = document.createElement('a');
    link.download = `edited-${file?.name || 'image.png'}`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  if (!filePreviewUrl) {
    return <UploadZone onFileChange={handleFileChange} />;
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8 h-full">
      <div className="lg:col-span-2 bg-card p-4 rounded-lg flex flex-col items-center justify-center relative min-h-[300px] lg:min-h-0">
        <div className="absolute top-4 right-4 z-10">
          <Button onClick={handleExport} disabled={!file}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
        <div className="flex-grow flex items-center justify-center w-full h-full overflow-hidden">
          <img
            ref={imageRef}
            src={filePreviewUrl}
            alt="Preview"
            className="max-w-full max-h-full object-contain"
            style={{
              transform: `rotate(${edits.rotation}deg)`,
              filter: getCssFilterString(activeFilter, edits),
            }}
            crossOrigin="anonymous"
          />
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>
      <div className="lg:col-span-1">
        <ToolsSidebar
          edits={edits}
          setEdits={setEdits}
          aiSuggestions={aiSuggestions}
          isLoadingAi={isLoadingAi}
          activeFilter={activeFilter}
          setActiveFilter={setActiveFilter}
          onNewFile={() => {
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'image/*';
            fileInput.onchange = (e) => {
              const target = e.target as HTMLInputElement;
              if(target.files && target.files.length > 0) {
                 handleFileChange(target.files[0])
              }
            }
            fileInput.click();
          }}
        />
      </div>
    </div>
  );
}
