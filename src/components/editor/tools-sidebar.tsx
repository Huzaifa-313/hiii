
'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import {
  Aperture,
  Cloudy,
  Crop,
  Eraser,
  FileVideo,
  Flame,
  Image as ImageIcon,
  Layers,
  Mic,
  Palette,
  Replace,
  Sparkles,
  Upload,
  Wand2,
} from 'lucide-react';
import { useState } from 'react';

// A mock modal for Pro features
const UpgradeModal = ({ onClose }: { onClose: () => void }) => (
  <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center">
    <div className="bg-zinc-800 rounded-lg p-8 max-w-sm text-center">
      <h3 className="text-xl font-bold mb-4">Upgrade to Pro</h3>
      <p className="text-zinc-300 mb-6">
        This is a Pro feature. Please upgrade your account to unlock all
        advanced editing tools.
      </p>
      <div className="flex justify-center gap-4">
        <Button onClick={onClose} variant="outline">
          Cancel
        </Button>
        <Button>Upgrade Now</Button>
      </div>
    </div>
  </div>
);

export function ToolsSidebar({
  media,
  onUpload,
  isUploading,
  user,
  addClipFromMedia,
  selectedClipType,
}: {
  media: any[];
  onUpload: (files: FileList | null) => void;
  isUploading: boolean;
  user: any;
  addClipFromMedia: (item: any) => void;
  selectedClipType: 'video' | 'image' | 'audio';
}) {
  const { toast } = useToast();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [isDuckingEnabled, setIsDuckingEnabled] = useState(false);

  const handleProFeatureClick = () => {
    setShowUpgradeModal(true);
  };

  const handleEnhancementFeature = (featureName: string) => {
    toast({
      title: 'Enhancement Applied',
      description: `${featureName} has been applied to the clip.`,
    });
  };

  const commonTools = (
    <>
      <div className="mt-3 space-y-2 flex-1 overflow-y-auto pr-1">
        {media.length === 0 ? (
          <div className="text-xs text-zinc-400 p-2 text-center">
            {user
              ? 'No media yet. Upload files to begin.'
              : 'Sign in to upload and view media.'}
          </div>
        ) : (
          media.map((m) => (
            <div
              key={m.id}
              draggable
              onDragStart={(e) =>
                e.dataTransfer.setData('application/json', JSON.stringify(m))
              }
              onDoubleClick={() => addClipFromMedia(m)}
              className="flex items-center gap-2 p-2 rounded-lg border border-zinc-800 bg-zinc-800/70 hover:bg-zinc-700 cursor-grab active:cursor-grabbing"
            >
              {m.type === 'video' ? <FileVideo size={14} /> : <ImageIcon size={14} />}
              <div className="text-xs truncate" title={m.name}>
                {m.name}
              </div>
              <button
                onClick={() => addClipFromMedia(m)}
                className="ml-auto text-[11px] px-2 py-0.5 rounded-md bg-zinc-700 hover:bg-zinc-600 shrink-0"
              >
                Add
              </button>
            </div>
          ))
        )}
      </div>
    </>
  );

  const videoTools = (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="magic-tools">
        <AccordionTrigger>Magic Tools</AccordionTrigger>
        <AccordionContent className="space-y-4 pt-4">
          <Button
            className="w-full"
            onClick={() => handleEnhancementFeature('1-Click AI Enhance')}
          >
            <Wand2 className="mr-2" /> 1-Click AI Enhance
          </Button>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="transform">
        <AccordionTrigger>Transform</AccordionTrigger>
        <AccordionContent className="space-y-6 pt-4">
           <Button className="w-full" onClick={handleProFeatureClick}>
            <Sparkles className="mr-2" /> ✨ Smart Reframe (Pro)
          </Button>
          <div className="flex justify-between gap-2">
            <Button variant="outline" className="flex-1">9:16</Button>
            <Button variant="outline" className="flex-1">1:1</Button>
            <Button variant="outline" className="flex-1">16:9</Button>
            <Button variant="outline" className="flex-1">4:5</Button>
          </div>
          <div className="space-y-3">
            <Label htmlFor="rotation">Rotation</Label>
            <Slider
              id="rotation"
              min={-180}
              max={180}
              step={1}
              defaultValue={[0]}
              onValueChange={() => handleEnhancementFeature('Rotation')}
            />
          </div>
          <Button
            variant="outline"
            className="w-full"
            onClick={handleProFeatureClick}
          >
            <Crop className="mr-2" /> Advanced Crop & Composition (Pro)
          </Button>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="color">
        <AccordionTrigger>Color</AccordionTrigger>
        <AccordionContent className="space-y-6 pt-4">
           <div className="space-y-3">
            <Label htmlFor="brightness">Brightness</Label>
            <Slider id="brightness" min={0} max={200} step={1} defaultValue={[100]} onValueChange={() => handleEnhancementFeature('Brightness')} />
          </div>
          <div className="space-y-3">
            <Label htmlFor="contrast">Contrast</Label>
            <Slider id="contrast" min={0} max={200} step={1} defaultValue={[100]} onValueChange={() => handleEnhancementFeature('Contrast')} />
          </div>
          <div className="space-y-3">
            <Label htmlFor="saturation">Saturation</Label>
            <Slider id="saturation" min={0} max={200} step={1} defaultValue={[100]} onValueChange={() => handleEnhancementFeature('Saturation')} />
          </div>
          <Button variant="outline" className="w-full" onClick={handleProFeatureClick}>
            <Palette className="mr-2" /> Advanced Color Grading (HSL)
          </Button>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="effects">
        <AccordionTrigger>Effects</AccordionTrigger>
        <AccordionContent className="space-y-4 pt-4">
          <div className="relative">
             <Input placeholder="Describe an effect..." className="pl-8" />
             <Sparkles className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
          <Button className="w-full" onClick={handleProFeatureClick}>
            <Sparkles className="mr-2" /> ✨ Generate Effect with AI (Pro)
          </Button>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="transitions">
        <AccordionTrigger>Transitions</AccordionTrigger>
        <AccordionContent className="space-y-4 pt-4">
          <Button className="w-full" onClick={handleProFeatureClick}>
            <Sparkles className="mr-2" /> ✨ AI Suggest Transitions (Pro)
          </Button>
          <div className="p-4 rounded-md border border-dashed text-center text-xs">
            <p className="font-semibold mb-2">💡 AI Picks</p>
            <div className="grid grid-cols-3 gap-2">
                <div className="bg-muted p-2 rounded">Whip Pan</div>
                <div className="bg-muted p-2 rounded">Dip to Black</div>
                <div className="bg-muted p-2 rounded">Cross Dissolve</div>
            </div>
          </div>
          <div className="p-4 rounded-md border text-center text-xs">
            <p>Manual Transition Library (Coming Soon)</p>
          </div>
        </AccordionContent>
      </AccordionItem>
       <AccordionItem value="audio-mixer">
        <AccordionTrigger>Audio Mixer</AccordionTrigger>
        <AccordionContent className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
            <Label htmlFor="ducking-switch" className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" /> Duck Music for Voice
            </Label>
            <Switch
                id="ducking-switch"
                checked={isDuckingEnabled}
                onCheckedChange={setIsDuckingEnabled}
            />
            </div>
            {isDuckingEnabled && (
            <div className="space-y-6 pt-4 border-t">
                <div className="space-y-3">
                <Label htmlFor="sensitivity">Sensitivity</Label>
                <Slider
                    id="sensitivity"
                    min={0}
                    max={100}
                    step={1}
                    defaultValue={[70]}
                    onValueChange={() => handleEnhancementFeature('Ducking Sensitivity')}
                />
                </div>
                <div className="space-y-3">
                <Label htmlFor="duck-amount">Ducking Amount</Label>
                <Slider
                    id="duck-amount"
                    min={0}
                    max={100}
                    step={1}
                    defaultValue={[50]}
                    onValueChange={() => handleEnhancementFeature('Ducking Amount')}
                />
                </div>
            </div>
            )}
        </AccordionContent>
        </AccordionItem>
      <AccordionItem value="captions">
        <AccordionTrigger>Captions</AccordionTrigger>
        <AccordionContent className="space-y-4 pt-4">
          <Button className="w-full" onClick={handleProFeatureClick}>
             <Sparkles className="mr-2" /> ✨ Generate Captions with AI (Pro)
          </Button>
          <Textarea placeholder="Edit your generated captions here..." rows={6} />
           <Button variant="outline" className="w-full">
            Adjust Caption Style
          </Button>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="advanced-ai">
        <AccordionTrigger>Advanced AI Tools (Pro)</AccordionTrigger>
        <AccordionContent className="grid grid-cols-2 gap-2 pt-4">
          <Button variant="outline" onClick={handleProFeatureClick}><Flame className="mr-2" />AI Style Transfer</Button>
          <Button variant="outline" onClick={handleProFeatureClick}><Mic className="mr-2" />Silence Remover</Button>
           <Button variant="outline" onClick={handleProFeatureClick}><Aperture className="mr-2" />AI Portrait Mode (Bokeh)</Button>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );

  const imageTools = (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="magic-tools">
        <AccordionTrigger>Magic Tools</AccordionTrigger>
        <AccordionContent className="space-y-4 pt-4">
          <Button
            className="w-full"
            onClick={() => handleEnhancementFeature('1-Click AI Enhance')}
          >
            <Wand2 className="mr-2" /> 1-Click AI Enhance
          </Button>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="transform">
        <AccordionTrigger>Transform</AccordionTrigger>
        <AccordionContent className="space-y-6 pt-4">
          <Button className="w-full" onClick={handleProFeatureClick}>
            <Sparkles className="mr-2" /> ✨ AI Auto-Crop (Pro)
          </Button>
          <div className="space-y-3">
            <Label htmlFor="rotation">Rotation</Label>
            <Slider
              id="rotation"
              min={-180}
              max={180}
              step={1}
              defaultValue={[0]}
              onValueChange={() => handleEnhancementFeature('Rotation')}
            />
          </div>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="color">
        <AccordionTrigger>Color</AccordionTrigger>
        <AccordionContent className="space-y-6 pt-4">
           <div className="space-y-3">
            <Label htmlFor="brightness">Brightness</Label>
            <Slider id="brightness" min={0} max={200} step={1} defaultValue={[100]} onValueChange={() => handleEnhancementFeature('Brightness')} />
          </div>
          <div className="space-y-3">
            <Label htmlFor="contrast">Contrast</Label>
            <Slider id="contrast" min={0} max={200} step={1} defaultValue={[100]} onValueChange={() => handleEnhancementFeature('Contrast')} />
          </div>
          <div className="space-y-3">
            <Label htmlFor="saturation">Saturation</Label>
            <Slider id="saturation" min={0} max={200} step={1} defaultValue={[100]} onValueChange={() => handleEnhancementFeature('Saturation')} />
          </div>
          <Button variant="outline" className="w-full" onClick={handleProFeatureClick}>
            <Palette className="mr-2" /> Advanced Color Grading (Pro)
          </Button>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="advanced-ai">
        <AccordionTrigger>Advanced AI Tools (Pro)</AccordionTrigger>
        <AccordionContent className="grid grid-cols-2 gap-2 pt-4">
            <Button variant="outline" onClick={handleProFeatureClick}><Eraser className="mr-2" />Object Eraser</Button>
            <Button variant="outline" onClick={handleProFeatureClick}><Cloudy className="mr-2" />Sky Replacement</Button>
            <Button variant="outline" onClick={handleProFeatureClick}><Aperture className="mr-2" />AI Portrait Mode (Bokeh)</Button>
            <Button variant="outline" onClick={handleProFeatureClick}><Replace className="mr-2" />Face Swap</Button>
            <Button variant="outline" onClick={handleProFeatureClick}><Wand2 className="mr-2" />AI Style Transfer</Button>
            <Button variant="outline" onClick={handleProFeatureClick}><Palette className="mr-2" />AI Colorize B&W</Button>
            <Button variant="outline" onClick={handleProFeatureClick}><Layers className="mr-2" />AI HDR Merge</Button>
            <Button variant="outline" onClick={handleProFeatureClick}><Layers className="mr-2" />AI Focus Stacking</Button>
            <Button variant="outline" onClick={handleProFeatureClick}><Sparkles className="mr-2" />AI Generative Fill</Button>
            <div className="col-span-2 space-y-2">
                <Label>Resolution Upscale</Label>
                 <RadioGroup defaultValue="none" className="flex gap-4">
                    <div className="flex items-center space-x-2"><RadioGroupItem value="none" id="r-none" /><Label htmlFor="r-none">None</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="2k" id="r-2k" /><Label htmlFor="r-2k">2K</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="4k" id="r-4k" /><Label htmlFor="r-4k">4K</Label></div>
                    <div className="flex items-center space-x-2"><RadioGroupItem value="8k" id="r-8k" /><Label htmlFor="r-8k">8K</Label></div>
                </RadioGroup>
            </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );

  return (
    <>
      {showUpgradeModal && <UpgradeModal onClose={() => setShowUpgradeModal(false)} />}
      <div className="mt-2 shrink-0">
        <label
          htmlFor="file-upload"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onUpload(e.dataTransfer.files);
          }}
          className="border border-dashed border-zinc-700 rounded-lg p-3 text-center text-xs bg-zinc-800/60 block cursor-pointer hover:border-zinc-500"
        >
          <div className="flex items-center justify-center gap-2">
            <Upload size={14} />{' '}
            {isUploading ? 'Uploading...' : 'Drop files or click'}
          </div>
          <input
            id="file-upload"
            type="file"
            multiple
            onChange={(e) => onUpload(e.target.files)}
            className="hidden"
            disabled={isUploading || !user}
          />
        </label>
      </div>

      <Accordion type="single" collapsible defaultValue="media" className="w-full">
        <AccordionItem value="media">
          <AccordionTrigger>Media Library</AccordionTrigger>
          <AccordionContent>
            {commonTools}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      
      <div className="flex-grow overflow-y-auto">
        {selectedClipType === 'video' ? videoTools : imageTools}
      </div>
    </>
  );
}

