
'use client';
import { Dispatch, SetStateAction, useState, useEffect, useCallback } from 'react';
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
  Music,
  PlayCircle,
  PauseCircle,
  XCircle,
  AudioLines,
  Captions,
  Palette,
  ScanFace,
  PersonStanding,
  TrendingUp,
  Layers,
  Wind,
  Upload,
  Camera,
  BookOpen,
  Laugh,
  Search,
  Moon,
  Aperture,
  Hash,
  History,
  Undo2,
  FastForward,
  Rewind,
  Play,
  Volume2,
  Waves,
  Mic,
  Clapperboard,
  Type,
  Magnet,
  CameraOff,
  Bot,
  Eraser,
  Cloudy,
  Smile,
  Crop,
  Replace,
  PaintBucket,
  Combine,
  Crosshair,
  ImageIcon,
  Save,
  SlidersHorizontal,
  Video,
  Eye,
  Thermometer,
  Scissors,
  Wand2,
} from 'lucide-react';
import { Textarea } from '../ui/textarea';
import { Input } from '../ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { ScrollArea } from '../ui/scroll-area';
import { suggestMusic } from '@/ai/flows/ai-music-suggestion';
import { searchMusic, type MusicTrack } from '@/services/music-library';
import { useToast } from '@/hooks/use-toast';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Switch } from '../ui/switch';
import { generateSpeech } from '@/ai/flows/tts-flow';
import { generateCaptions } from '@/ai/flows/auto-captions-flow';
import Image from 'next/image';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ProModal } from './pro-modal';

export type Edits = {
  brightness: number;
  contrast: number;
  saturate: number;
  rotation: number;
  highlights: number;
  shadows: number;
  whites: number;
  blacks: number;
  temperature: number;
  tint: number;
};

type ToolsSidebarProps = {
  file: File | null;
  edits: Edits;
  setEdits: Dispatch<SetStateAction<Edits>>;
  aiSuggestions: string[];
  isLoadingAi: boolean;
  setIsLoadingAi: Dispatch<SetStateAction<boolean>>;
  activeFilter: string | null;
  setActiveFilter: Dispatch<SetStateAction<string | null>>;
  onNewFile: () => void;
  fileType: 'image' | 'video' | null;
  onAiVideoEdit: (prompt: string) => void;
  onMusicSelect: (track: MusicTrack | null) => void;
  activeMusicTrack: MusicTrack | null;
  onVoiceoverGenerated: (audioDataUri: string | null) => void;
};

const templates = [
    { name: 'Meme Special', hint: 'funny meme' },
    { name: 'Vlog Day', hint: 'travel vlog' },
    { name: 'Tutorial Creator', hint: 'software tutorial' },
    { name: 'Cinematic Intro', hint: 'cinematic landscape' },
    { name: 'Product Showcase', hint: 'product photo' },
    { name: 'Gaming Highlights', hint: 'video game' },
    { name: 'Workout Motivation', hint: 'fitness gym' },
    { name: 'Cooking Recipe', hint: 'delicious food' },
    { name: 'Travel Diary', hint: 'travel adventure' },
    { name: 'Live Photo Pop', hint: 'portrait moving' },
    { name: 'Animated Story', hint: 'animated text' },
    { name: 'Fashion Reel', hint: 'fashion model' },
    { name: 'Tech Unboxing', hint: 'tech gadget' },
    { name: 'Corporate Slides', hint: 'business meeting' },
    { name: 'Event Recap', hint: 'party concert' },
    { name: 'Minimalist Quote', hint: 'inspirational quote' },
    { name: 'Glitch Effect', hint: 'abstract glitch' },
];

const mockHistory = [
    { id: 1, action: 'Trim Clip', type: 'video', hint: 'video trim' },
    { id: 2, action: 'Add "Sunrise" Music', type: 'audio', hint: 'music audio' },
    { id: 3, action: 'Apply "Neon" Filter', type: 'effect', hint: 'neon filter' },
    { id: 4, action: 'Increase Brightness', type: 'adjustment', hint: 'brightness adjustment' },
    { id: 5, action: 'Add Title Text', type: 'text', hint: 'title text' },
];

const transitionLibrary = [
    'Cross Dissolve', 'Fade to Black', 'Whip Pan',
    'Slide Left', 'Slide Right', 'Zoom In', 'Glitch',
    'Pixelate', 'Swirl'
];

export function ToolsSidebar({
  file,
  edits,
  setEdits,
  aiSuggestions,
  isLoadingAi,
  setIsLoadingAi,
  activeFilter,
  setActiveFilter,
  onNewFile,
  fileType,
  onAiVideoEdit,
  onMusicSelect,
  activeMusicTrack,
  onVoiceoverGenerated,
}: ToolsSidebarProps) {
  const [aiPrompt, setAiPrompt] = useState('');
  const [musicSearch, setMusicSearch] = useState('');
  const [musicResults, setMusicResults] = useState<MusicTrack[]>([]);
  const [aiMusicSuggestion, setAiMusicSuggestion] = useState<string | null>(null);
  const [voiceoverText, setVoiceoverText] = useState('');
  const [generatedVoiceover, setGeneratedVoiceover] = useState<string | null>(null);
  const [generatedCaptions, setGeneratedCaptions] = useState<string | null>(null);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [proModalFeatureName, setProModalFeatureName] = useState('');
  const [stabilizationMode, setStabilizationMode] = useState('off');
  const [isDuckingEnabled, setIsDuckingEnabled] = useState(false);

  const { toast } = useToast();
  
  const [previewAudio, setPreviewAudio] = useState<HTMLAudioElement | null>(null);
  const [playingPreviewId, setPlayingPreviewId] = useState<string | null>(null);

  const handleProFeatureClick = (featureName: string) => {
    setProModalFeatureName(featureName);
    setIsProModalOpen(true);
  };
  
  const handleEnhancementFeature = (featureName: string) => {
    toast({
        title: 'Coming Soon!',
        description: `${featureName} is currently in development.`,
    });
  };

  useEffect(() => {
    const audio = new Audio();
    setPreviewAudio(audio);

    const onEnded = () => setPlayingPreviewId(null);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('pause', onEnded);

    return () => {
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('pause', onEnded);
      audio.pause();
    };
  }, []);

  const handleMusicSearch = useCallback(() => {
      setMusicResults(searchMusic(musicSearch));
  }, [musicSearch]);

  useEffect(() => {
    handleMusicSearch();
  }, [handleMusicSearch]);

  const handleAiMusicSuggest = async () => {
    if (!file || !file.type.startsWith('video/')) return;
    setIsLoadingAi(true);
    setAiMusicSuggestion(null);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        const { mood, genre, suggestion } = await suggestMusic({
          contentDataUri: base64data,
        });
        setAiMusicSuggestion(suggestion);
        setMusicSearch(`${mood} ${genre}`);
        setMusicResults(searchMusic(`${mood} ${genre}`));
        toast({
          title: 'AI Music Suggestion',
          description: suggestion,
        });
      };
    } catch (error) {
      console.error('Error getting AI music suggestion:', error);
      toast({
        title: 'AI Error',
        description: 'Could not get AI music suggestion.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleGenerateVoiceover = async () => {
    if (!voiceoverText) return;
    setIsLoadingAi(true);
    setGeneratedVoiceover(null);
    onVoiceoverGenerated(null);
    try {
      const { audioDataUri } = await generateSpeech({ text: voiceoverText });
      setGeneratedVoiceover(audioDataUri);
      toast({
        title: 'Voiceover Generated',
        description: 'Your voiceover is ready to be added to the video.',
      });
    } catch (error) {
      console.error('Error generating voiceover:', error);
      toast({
        title: 'AI Error',
        description: 'Could not generate the voiceover.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleGenerateCaptions = async () => {
    if (!file || !file.type.startsWith('video/')) return;
    setIsLoadingAi(true);
    setGeneratedCaptions(null);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        const { captions } = await generateCaptions({
          contentDataUri: base64data,
        });
        setGeneratedCaptions(captions);
        toast({
          title: 'Captions Generated',
          description: 'Captions have been generated for your video.',
        });
      };
    } catch (error: any) {
      console.error('Error generating captions:', error);
      toast({
        title: 'AI Error',
        description: 'Could not generate captions.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingAi(false);
    }
  };
  
  const togglePreview = (track: MusicTrack) => {
    if (previewAudio) {
      if (playingPreviewId === track.id) {
        previewAudio.pause();
        setPlayingPreviewId(null);
      } else {
        previewAudio.src = track.url;
        previewAudio.play();
        setPlayingPreviewId(track.id);
      }
    }
  };

  const handleSliderChange = (key: keyof Edits) => (value: number[]) => {
    setEdits(prev => ({ ...prev, [key]: value[0] }));
  };

  const handleFilterClick = (filter: string) => {
    setActiveFilter(prev => (prev === filter ? null : filter));
  };
  
  const defaultOpen = fileType === 'image' ? ['magic-tools', 'color', 'advanced-ai'] : ['magic-tools', 'color', 'audio', 'advanced-ai', 'history'];

  return (
    <>
    <ProModal 
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
        featureName={proModalFeatureName}
    />
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Editing Tools</CardTitle>
        <CardDescription>
          Adjust your {fileType || 'content'} or apply AI effects.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto">
        <Accordion type="multiple" defaultValue={defaultOpen} className="w-full">
           <AccordionItem value="magic-tools">
              <AccordionTrigger>
                <span className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" /> Magic Tools
                </span>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                 {fileType === 'image' && (
                  <>
                    <Button
                      className="w-full"
                      onClick={() => handleEnhancementFeature('1-Click AI Enhance')}
                    >
                      <Sparkles className="mr-2 h-4 w-4" /> 1-Click AI Enhance
                    </Button>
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
                         isLoadingAi ? (
                          <div className="space-y-2 col-span-2">
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-8 w-full" />
                          </div>
                         ) : (
                          <p className="text-sm text-muted-foreground col-span-2">
                            No filter suggestions available.
                          </p>
                         )
                      )}
                    </div>
                  </>
                )}
                 {fileType === 'video' && (
                   <>
                    <Button
                      className="w-full"
                      onClick={() => handleProFeatureClick('AI Magic Edit')}
                    >
                      <Sparkles className="mr-2 h-4 w-4" /> AI Magic Edit
                    </Button>
                     <Textarea 
                      placeholder="e.g., 'Make this clip epic with slow-mo and explosions'"
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      />
                    <Button 
                      onClick={() => onAiVideoEdit(aiPrompt)} 
                      disabled={isLoadingAi || !aiPrompt}
                      className="w-full">
                      <Sparkles className="mr-2 h-4 w-4" />
                      {isLoadingAi ? 'Applying Edits...' : 'Generate Edits'}
                      </Button>
                   </>
                )}
              </AccordionContent>
            </AccordionItem>
          {fileType === 'video' && (
            <AccordionItem value="templates">
              <AccordionTrigger>Templates</AccordionTrigger>
              <AccordionContent className="pt-4">
                <ScrollArea className="h-48">
                  <div className="grid grid-cols-2 gap-2">
                    {templates.map((template) => (
                      <button 
                        key={template.name} 
                        className="relative group aspect-video rounded-md overflow-hidden"
                        onClick={() => handleEnhancementFeature('Templates')}
                      >
                        <Image
                          src={`https://placehold.co/300x200.png`}
                          data-ai-hint={template.hint}
                          alt={template.name}
                          width={300}
                          height={200}
                          className="object-cover w-full h-full transition-transform group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <p className="text-white text-sm font-semibold">{template.name}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              </AccordionContent>
            </AccordionItem>
          )}
          <AccordionItem value="color">
            <AccordionTrigger>Color</AccordionTrigger>
            <AccordionContent className="space-y-6 pt-4">
              <Button onClick={() => handleEnhancementFeature('Magic Color')} className="w-full">
                <Sparkles className="mr-2 h-4 w-4" /> Magic Color
              </Button>
              <div className="space-y-3">
                <Label
                  htmlFor="brightness"
                  className="flex items-center gap-2"
                >
                  <Sun className="h-4 w-4" /> Exposure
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
                <Label htmlFor="highlights" className="flex items-center gap-2">
                  <Sun className="h-4 w-4" /> Highlights
                </Label>
                <Slider
                  id="highlights"
                  min={0}
                  max={100}
                  step={1}
                  value={[edits.highlights]}
                  onValueChange={handleSliderChange('highlights')}
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="shadows" className="flex items-center gap-2">
                  <Moon className="h-4 w-4" /> Shadows
                </Label>
                <Slider
                  id="shadows"
                  min={0}
                  max={100}
                  step={1}
                  value={[edits.shadows]}
                  onValueChange={handleSliderChange('shadows')}
                />
              </div>
               <div className="space-y-3">
                <Label htmlFor="whites" className="flex items-center gap-2">
                  <Sun className="h-4 w-4" /> Whites
                </Label>
                <Slider
                  id="whites"
                  min={0}
                  max={100}
                  step={1}
                  value={[edits.whites]}
                  onValueChange={handleSliderChange('whites')}
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="blacks" className="flex items-center gap-2">
                  <Moon className="h-4 w-4" /> Blacks
                </Label>
                <Slider
                  id="blacks"
                  min={0}
                  max={100}
                  step={1}
                  value={[edits.blacks]}
                  onValueChange={handleSliderChange('blacks')}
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
                <Label htmlFor="temperature" className="flex items-center gap-2">
                  <Thermometer className="h-4 w-4" /> Temperature
                </Label>
                <Slider
                  id="temperature"
                  min={0}
                  max={100}
                  step={1}
                  value={[edits.temperature]}
                  onValueChange={handleSliderChange('temperature')}
                />
              </div>
               <div className="space-y-3">
                <Label htmlFor="tint" className="flex items-center gap-2">
                  <Eye className="h-4 w-4" /> Tint
                </Label>
                <Slider
                  id="tint"
                  min={0}
                  max={100}
                  step={1}
                  value={[edits.tint]}
                  onValueChange={handleSliderChange('tint')}
                />
              </div>
              <div className="space-y-4 border-t pt-4">
                <Button variant="outline" className="w-full" onClick={() => handleEnhancementFeature('Advanced Color Grading')}>
                  <SlidersHorizontal className="mr-2 h-4 w-4" /> Advanced Color Grading (HSL)
                </Button>
                <Button variant="secondary" className="w-full" onClick={() => handleEnhancementFeature('Save as Preset')}>
                  <Save className="mr-2 h-4 w-4" /> Save as Preset
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
           <AccordionItem value="transform">
            <AccordionTrigger>Transform</AccordionTrigger>
            <AccordionContent className="space-y-6 pt-4">
               {fileType === 'video' && (
                <div className="space-y-4">
                  <Button onClick={() => handleProFeatureClick('Smart Reframe')} className="w-full">
                    <Sparkles className="mr-2 h-4 w-4" /> Smart Reframe
                  </Button>
                   <div className="space-y-2">
                    <Label>Aspect Ratio</Label>
                    <div className="grid grid-cols-3 gap-2">
                      <Button variant="outline" onClick={() => handleEnhancementFeature('9:16')}>9:16</Button>
                      <Button variant="outline" onClick={() => handleEnhancementFeature('1:1')}>1:1</Button>
                      <Button variant="outline" onClick={() => handleEnhancementFeature('16:9')}>16:9</Button>
                    </div>
                  </div>
                </div>
              )}
               {fileType === 'image' && (
                 <Button onClick={() => handleProFeatureClick('AI Auto-Crop')} className="w-full">
                    <Sparkles className="mr-2 h-4 w-4" /> AI Auto-Crop
                  </Button>
               )}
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
          {fileType === 'video' && (
             <>
              <AccordionItem value="stabilization">
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    <Video className="h-4 w-4" /> Stabilization
                  </span>
                </AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <RadioGroup value={stabilizationMode} onValueChange={setStabilizationMode}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="off" id="stab-off" />
                      <Label htmlFor="stab-off">Off</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="auto" id="stab-auto" />
                      <Label htmlFor="stab-auto" className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-primary" /> Auto
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="advanced" id="stab-advanced" />
                      <Label htmlFor="stab-advanced">Advanced</Label>
                    </div>
                  </RadioGroup>
                  {stabilizationMode === 'advanced' && (
                    <div className="space-y-6 pt-4 border-t">
                      <div className="space-y-3">
                        <Label htmlFor="smoothness">Smoothness</Label>
                        <Slider
                          id="smoothness"
                          min={0}
                          max={100}
                          step={1}
                          defaultValue={[50]}
                          onValueChange={() => handleEnhancementFeature('Smoothness')}
                        />
                      </div>
                      <div className="space-y-3">
                        <Label htmlFor="crop">Crop Ratio</Label>
                        <Slider
                          id="crop"
                          min={0}
                          max={50}
                          step={1}
                          defaultValue={[10]}
                          onValueChange={() => handleEnhancementFeature('Crop Ratio')}
                        />
                      </div>
                    </div>
                  )}
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="speed">
                <AccordionTrigger>Speed</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <Button onClick={() => handleProFeatureClick('AI Smart Speed (Auto-Ramp)')} className="w-full">
                     <Sparkles className="mr-2 h-4 w-4" /> AI Smart Speed (Auto-Ramp)
                  </Button>
                  <div className="space-y-2">
                    <Label>Manual Speed</Label>
                    <div className="grid grid-cols-3 gap-2">
                      <Button variant="outline" onClick={() => handleEnhancementFeature('Slow-Mo')}>
                        <Rewind className="mr-2" /> 0.5x
                      </Button>
                      <Button variant="outline" onClick={() => handleEnhancementFeature('Normal Speed')}>
                        <Play className="mr-2" /> 1x
                      </Button>
                      <Button variant="outline" onClick={() => handleEnhancementFeature('Fast-Forward')}>
                        <FastForward className="mr-2" /> 2x
                      </Button>
                    </div>
                     <button
                      className="w-full h-24 rounded-md border border-dashed flex items-center justify-center text-muted-foreground hover:border-primary transition-colors"
                      onClick={() => handleEnhancementFeature('Custom Speed Curve')}
                    >
                      <SlidersHorizontal className="mr-2"/> Edit Speed Curve
                    </button>
                  </div>
                </AccordionContent>
              </AccordionItem>
               <AccordionItem value="transitions">
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    <Layers className="h-4 w-4" /> Transitions
                  </span>
                </AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <Button onClick={() => handleProFeatureClick('AI Suggest Transitions')} className="w-full">
                    <Sparkles className="mr-2 h-4 w-4" /> AI Suggest Transitions
                  </Button>
                  <div>
                    <Label className="text-sm font-medium">💡 AI Picks</Label>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                        <Button size="sm" variant="outline" onClick={() => handleEnhancementFeature('Whip Pan')}>Whip Pan</Button>
                        <Button size="sm" variant="outline" onClick={() => handleEnhancementFeature('Dip to Black')}>Dip to Black</Button>
                        <Button size="sm" variant="outline" onClick={() => handleEnhancementFeature('Cross Dissolve')}>Cross Dissolve</Button>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Transition Library</Label>
                    <ScrollArea className="h-40 mt-2">
                        <div className="grid grid-cols-2 gap-2">
                            {transitionLibrary.map((t) => (
                                <Button key={t} variant="secondary" onClick={() => handleEnhancementFeature(t)}>
                                    {t}
                                </Button>
                            ))}
                        </div>
                    </ScrollArea>
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="effects">
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    <Wand2 className="h-4 w-4" /> Effects
                  </span>
                </AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Describe an effect..."
                      className="pl-10"
                    />
                   </div>
                  <Button onClick={() => handleProFeatureClick('Generative Effects')} className="w-full">
                    <Sparkles className="mr-2 h-4 w-4" /> Generate Effect with AI
                  </Button>
                </AccordionContent>
              </AccordionItem>
               <AccordionItem value="audio">
                <AccordionTrigger>Audio</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <Button onClick={handleAiMusicSuggest} disabled={isLoadingAi} className="w-full">
                    <Sparkles className="mr-2 h-4 w-4" />
                    {isLoadingAi ? 'Analyzing...' : 'AI Suggest Music'}
                  </Button>
                   <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search music..."
                      value={musicSearch}
                      onChange={(e) => setMusicSearch(e.target.value)}
                      className="pl-10"
                    />
                   </div>
                  <ScrollArea className="h-48">
                    <div className="space-y-2">
                    {musicResults.map(track => (
                      <div key={track.id} className={cn("flex items-center justify-between p-2 rounded-md", activeMusicTrack?.id === track.id ? 'bg-secondary' : 'bg-transparent')}>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => togglePreview(track)}>
                            {playingPreviewId === track.id ? <PauseCircle /> : <PlayCircle />}
                          </Button>
                          <div>
                            <p className="text-sm font-medium">{track.title}</p>
                            <p className="text-xs text-muted-foreground">{track.artist}</p>
                          </div>
                        </div>
                        {activeMusicTrack?.id === track.id ? (
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onMusicSelect(null)}>
                            <XCircle className="text-destructive" />
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm" onClick={() => onMusicSelect(track)}>Add</Button>
                        )}
                      </div>
                    ))}
                    </div>
                  </ScrollArea>
                   <Button
                    onClick={handleGenerateVoiceover}
                    disabled={isLoadingAi || !voiceoverText}
                    className="w-full"
                  >
                    <Sparkles className="mr-2 h-4 w-4" /> AI Generate Voiceover
                  </Button>
                   <Textarea
                    placeholder="Type text for AI voiceover..."
                    value={voiceoverText}
                    onChange={(e) => setVoiceoverText(e.target.value)}
                  />
                  {generatedVoiceover && (
                    <div className="flex items-center justify-between p-2 rounded-md bg-secondary">
                      <audio src={generatedVoiceover} controls className="w-full h-10" />
                       <Button variant="outline" size="sm" onClick={() => onVoiceoverGenerated(generatedVoiceover)}>Add</Button>
                    </div>
                  )}
                  <Button variant="outline" className="w-full" onClick={() => handleProFeatureClick('AI Voice Cloner')}>
                    <Mic className="mr-2 h-4 w-4" /> AI Voice Cloner (Pro)
                  </Button>
                  <Button variant="outline" className="w-full" onClick={() => handleEnhancementFeature('Audio Visualizer')}>
                    <Waves className="mr-2 h-4 w-4" /> Audio Visualizer
                  </Button>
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
                   <Button
                    onClick={handleGenerateCaptions}
                    disabled={isLoadingAi}
                    className="w-full"
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    {isLoadingAi ? 'Generating...' : 'Generate Captions with AI'}
                  </Button>
                  {generatedCaptions && (
                    <>
                      <Textarea
                        readOnly
                        value={generatedCaptions}
                        className="h-32"
                      />
                       <Button 
                          variant="outline" 
                          className="w-full"
                          onClick={() => handleEnhancementFeature('Caption Styling')}
                        >
                          <SlidersHorizontal className="mr-2 h-4 w-4" />
                          Adjust Caption Style
                       </Button>
                    </>
                  )}
                </AccordionContent>
              </AccordionItem>
            </>
          )}
            <AccordionItem value="advanced-ai">
                <AccordionTrigger>
                    <span className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-primary" /> Advanced AI Tools (Pro)
                    </span>
                </AccordionTrigger>
                <AccordionContent className="space-y-2 pt-4">
                  {fileType === 'image' && (
                    <>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Object Eraser')}>
                        <Eraser className="h-4 w-4" /> Object Eraser
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Sky Replacement')}>
                        <Cloudy className="h-4 w-4" /> Sky Replacement
                      </Button>
                       <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI Auto-Crop')}>
                        <Crop className="h-4 w-4" /> AI Auto-Crop
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI Portrait Mode (Bokeh)')}>
                        <Aperture className="h-4 w-4" /> AI Portrait Mode (Bokeh)
                      </Button>
                       <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Face Swap')}>
                        <Replace className="h-4 w-4" /> Face Swap
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI Style Transfer')}>
                        <Palette className="h-4 w-4" /> AI Style Transfer
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI Colorize B&W')}>
                        <PaintBucket className="h-4 w-4" /> AI Colorize B&amp;W
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI HDR Merge')}>
                        <Combine className="h-4 w-4" /> AI HDR Merge
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI Focus Stacking')}>
                        <Crosshair className="h-4 w-4" /> AI Focus Stacking
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI Generative Fill')}>
                        <ImageIcon className="h-4 w-4" /> AI Generative Fill
                      </Button>
                       <div>
                        <Label className="mb-2 block">Resolution Upscale</Label>
                        <RadioGroup defaultValue="none" onValueChange={(value) => {
                          if (value !== 'none') {
                            handleProFeatureClick(`${value.toUpperCase()} Upscaling`);
                          }
                        }}>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="none" id="res-none" />
                            <Label htmlFor="res-none">None</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="2k" id="res-2k" />
                            <Label htmlFor="res-2k">2K</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="4k" id="res-4k" />
                            <Label htmlFor="res-4k">4K</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="8k" id="res-8k" />
                            <Label htmlFor="res-8k">8K</Label>
                          </div>
                        </RadioGroup>
                      </div>
                    </>
                  )}
                  {fileType === 'video' && (
                    <>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI Style Transfer')}>
                        <Palette className="h-4 w-4" /> AI Style Transfer
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Object Tracking')}>
                        <ScanFace className="h-4 w-4" /> Object Tracking
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Green Screen / Remove BG')}>
                        <PersonStanding className="h-4 w-4" /> Green Screen / Remove BG
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI Portrait Mode (Bokeh)')}>
                        <Aperture className="h-4 w-4" /> AI Portrait Mode (Bokeh)
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Silence Remover')}>
                        <Scissors className="h-4 w-4" /> Silence Remover
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI B-Roll Generator')}>
                        <Bot className="h-4 w-4" /> AI B-Roll Generator
                      </Button>
                    </>
                  )}
                </AccordionContent>
              </AccordionItem>
             {fileType === 'video' && (
              <>
                <AccordionItem value="history">
                    <AccordionTrigger>Edit History</AccordionTrigger>
                    <AccordionContent className="space-y-2 pt-4">
                        <ScrollArea className="h-48">
                            <div className="space-y-1">
                                {mockHistory.slice().reverse().map(item => (
                                    <button 
                                        key={item.id}
                                        className="w-full flex items-center gap-2 p-2 rounded-md hover:bg-secondary text-left"
                                        onClick={() => handleEnhancementFeature('Undo/Redo')}
                                    >
                                        <Image
                                          src={`https://placehold.co/40x40.png`}
                                          data-ai-hint={item.hint}
                                          alt={item.action}
                                          width={40}
                                          height={40}
                                          className="rounded"
                                        />
                                        <div className="flex-1">
                                            <p className="text-sm font-medium">{item.action}</p>
                                            <p className="text-xs text-muted-foreground capitalize">{item.type} change</p>
                                        </div>
                                        <Undo2 className="h-4 w-4 text-muted-foreground" />
                                    </button>
                                ))}
                            </div>
                        </ScrollArea>
                    </AccordionContent>
                </AccordionItem>
              </>
            )}
        </Accordion>
      </CardContent>
      <CardFooter>
        <Button variant="outline" className="w-full" onClick={onNewFile}>
          <FileUp className="mr-2 h-4 w-4" /> Upload New File
        </Button>
      </CardFooter>
    </Card>
    </>
  );
}
