
'use client';

import { useState } from 'react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import {
  ChevronDown,
  ChevronRight,
  Film,
  Music,
  Type,
  Wand2,
  Plus,
  ZoomIn,
  ZoomOut,
  Scissors,
  ChevronsLeftRight,
} from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { Slider } from '../ui/slider';
import { useToast } from '@/hooks/use-toast';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';

interface TrackProps {
  label: string;
  icon: React.ReactNode;
}

const Track = ({ label, icon }: TrackProps) => (
  <div className="flex items-center h-12 border-b border-border">
    <div className="w-32 px-2 py-1 flex items-center gap-2 border-r border-border h-full">
      {icon}
      <span className="text-xs font-medium truncate">{label}</span>
    </div>
    <div className="flex-1 bg-muted/50 h-full">
      {/* Placeholder for timeline clips */}
    </div>
  </div>
);

interface TrackGroupProps {
  title: string;
  tracks: { label: string; icon: React.ReactNode }[];
}

const TrackGroup = ({ title, tracks }: TrackGroupProps) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <button className="flex items-center gap-2 text-sm font-semibold p-2 w-full text-left hover:bg-muted rounded-md">
          {isOpen ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
          {title}
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        {tracks.map((track) => (
          <Track key={track.label} {...track} />
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
};

export function Timeline() {
  const { toast } = useToast();
  const [zoomLevel, setZoomLevel] = useState(50);
  const [isSnapEnabled, setIsSnapEnabled] = useState(true);

  const videoTracks = [
    { label: 'V1', icon: <Film className="h-4 w-4" /> },
    { label: 'V2', icon: <Film className="h-4 w-4" /> },
    { label: 'V3', icon: <Film className="h-4 w-4" /> },
  ];
  const audioTracks = [
    { label: 'A1', icon: <Music className="h-4 w-4" /> },
    { label: 'A2', icon: <Music className="h-4 w-4" /> },
  ];
  
  const handleFeatureClick = (featureName: string) => {
    toast({
        title: 'Coming Soon!',
        description: `${featureName} is under development.`,
    });
  };

  return (
    <div className="bg-card rounded-lg mt-4 flex flex-col h-[250px]">
      <div className="p-2 border-b border-border flex justify-between items-center gap-4">
        <div className="flex items-center gap-2">
           <Button variant="ghost" size="sm" onClick={() => handleFeatureClick('Add Track')}>
                <Plus className="h-4 w-4 mr-2" />
                Add Track
            </Button>
            <Button variant="ghost" size="sm" onClick={() => handleFeatureClick('Split Clip')}>
                <Scissors className="h-4 w-4 mr-2" />
                Split
            </Button>
             <Button variant="ghost" size="sm" onClick={() => handleFeatureClick('Trim Clip')}>
                <ChevronsLeftRight className="h-4 w-4 mr-2" />
                Trim
            </Button>
            <div className="flex items-center space-x-2">
                <Switch 
                    id="snap-toggle" 
                    checked={isSnapEnabled}
                    onCheckedChange={setIsSnapEnabled}
                />
                <Label htmlFor="snap-toggle">Snap</Label>
            </div>
        </div>
        <div className="flex-1 max-w-xs flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setZoomLevel(val => Math.max(val - 10, 0))}>
                <ZoomOut className="h-4 w-4" />
            </Button>
            <Slider
                value={[zoomLevel]}
                onValueChange={(value) => setZoomLevel(value[0])}
                min={0}
                max={100}
                step={1}
             />
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setZoomLevel(val => Math.min(val + 10, 100))}>
                <ZoomIn className="h-4 w-4" />
            </Button>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-2">
          <TrackGroup title="Video" tracks={videoTracks} />
          <TrackGroup title="Audio" tracks={audioTracks} />
          <Track label="Text/Stickers" icon={<Type className="h-4 w-4" />} />
          <Track label="Effects" icon={<Wand2 className="h-4 w-4" />} />
        </div>
      </ScrollArea>
    </div>
  );
}
