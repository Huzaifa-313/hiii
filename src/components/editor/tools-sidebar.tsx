'use client';
import { Dispatch, SetStateAction, useState } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Slider } from '../ui/slider';
import { Skeleton } from '../ui/skeleton';
import { cn } from '@/lib/utils';
import {
  Contrast,
  RotateCw,
  Sparkles,
  Sun,
  Droplets,
  FileUp,
} from 'lucide-react';
import { Textarea } from '../ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';

export type Edits = {
  brightness: number;
  contrast: number;
  saturate: number;
  rotation: number;
};

type ToolsSidebarProps = {
  edits: Edits;
  setEdits: Dispatch<SetStateAction<Edits>>;
  aiSuggestions: string[];
  isLoadingAi: boolean;
  activeFilter: string | null;
  setActiveFilter: Dispatch<SetStateAction<string | null>>;
  onNewFile: () => void;
  fileType: 'image' | 'video' | null;
  onAiVideoEdit: (prompt: string) => void;
};

export function ToolsSidebar({
  edits,
  setEdits,
  aiSuggestions,
  isLoadingAi,
  activeFilter,
  setActiveFilter,
  onNewFile,
  fileType,
  onAiVideoEdit,
}: ToolsSidebarProps) {
  const [aiPrompt, setAiPrompt] = useState('');

  const handleSliderChange = (key: keyof Edits) => (value: number[]) => {
    setEdits(prev => ({ ...prev, [key]: value[0] }));
  };

  const handleFilterClick = (filter: string) => {
    setActiveFilter(prev => (prev === filter ? null : filter));
  };
  
  const defaultOpen = fileType === 'image' ? ['adjustments', 'ai-filters'] : ['adjustments', 'ai-video-edit'];

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Editing Tools</CardTitle>
        <CardDescription>
          Adjust your {fileType || 'content'} or apply AI effects.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto">
        <Accordion type="multiple" defaultValue={defaultOpen} className="w-full">
          <AccordionItem value="adjustments">
            <AccordionTrigger>Basic Adjustments</AccordionTrigger>
            <AccordionContent className="space-y-6 pt-4">
              <div className="space-y-3">
                <Label
                  htmlFor="brightness"
                  className="flex items-center gap-2"
                >
                  <Sun className="h-4 w-4" /> Brightness
                </Label>
                <Slider
                  id="brightness"
                  min={0}
                  max={200}
                  step={1}
                  value={[edits.brightness]}
                  onValueChange={handleSliderChange('brightness')}
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="contrast" className="flex items-center gap-2">
                  <Contrast className="h-4 w-4" /> Contrast
                </Label>
                <Slider
                  id="contrast"
                  min={0}
                  max={200}
                  step={1}
                  value={[edits.contrast]}
                  onValueChange={handleSliderChange('contrast')}
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="saturate" className="flex items-center gap-2">
                  <Droplets className="h-4 w-4" /> Saturation
                </Label>
                <Slider
                  id="saturate"
                  min={0}
                  max={200}
                  step={1}
                  value={[edits.saturate]}
                  onValueChange={handleSliderChange('saturate')}
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="rotation" className="flex items-center gap-2">
                  <RotateCw className="h-4 w-4" /> Rotation
                </Label>
                <Slider
                  id="rotation"
                  min={-180}
                  max={180}
                  step={1}
                  value={[edits.rotation]}
                  onValueChange={handleSliderChange('rotation')}
                />
              </div>
            </AccordionContent>
          </AccordionItem>
          {fileType === 'image' && (
            <AccordionItem value="ai-filters">
              <AccordionTrigger>AI-Powered Filters</AccordionTrigger>
              <AccordionContent className="pt-4">
                {isLoadingAi ? (
                  <div className="space-y-2">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {aiSuggestions.length > 0 ? (
                      aiSuggestions.map(filter => (
                        <Button
                          key={filter}
                          variant={
                            activeFilter === filter ? 'default' : 'secondary'
                          }
                          onClick={() => handleFilterClick(filter)}
                          className="flex items-center justify-start gap-2"
                        >
                          <Sparkles className="h-4 w-4" />
                          {filter}
                        </Button>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground col-span-2">
                        No suggestions available for this image.
                      </p>
                    )}
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>
          )}
          {fileType === 'video' && (
             <AccordionItem value="ai-video-edit">
             <AccordionTrigger>AI Video Edit</AccordionTrigger>
             <AccordionContent className="space-y-4 pt-4">
                <Textarea 
                  placeholder="e.g., 'make a sunset vibe with slow-mo clips'"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  />
                <Button 
                  onClick={() => onAiVideoEdit(aiPrompt)} 
                  disabled={isLoadingAi || !aiPrompt}
                  className="w-full">
                  <Sparkles className="mr-2 h-4 w-4" />
                  {isLoadingAi ? 'Applying Edits...' : 'AI Edit'}
                  </Button>
             </AccordionContent>
           </AccordionItem>
          )}
        </Accordion>
      </CardContent>
      <CardFooter>
        <Button variant="outline" className="w-full" onClick={onNewFile}>
          <FileUp className="mr-2 h-4 w-4" /> Upload New File
        </Button>
      </CardFooter>
    </Card>
  );
}
