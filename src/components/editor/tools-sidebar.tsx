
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
  Paintbrush,
  Film,
  Sparkle,
  AudioLines,
  Captions,
  Palette,
  ScanFace,
  PersonStanding,
  TrendingUp,
  Layers,
  SparklesIcon,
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
  Gauge,
  FastForward,
  Rewind,
  Play,
  Baseline,
  Volume2,
  Waves,
  Mic,
  Clapperboard,
  Type,
  Shuffle,
  Magnet,
  CameraOff,
  Bot,
  Eraser,
  Cloudy,
  Smile,
  Crop,
  Replace,
  GalleryHorizontalEnd,
  PaintBucket,
  Brush,
  Combine,
  Crosshair,
  ImageIcon,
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
    } catch (error) {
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
  
  const defaultOpen = fileType === 'image' ? ['quick-fixes', 'adjustments', 'ai-filters', 'enhancements', 'advanced-ai'] : ['quick-fixes', 'templates', 'adjustments', 'ai-assistant', 'soundtrack', 'voiceover', 'captions', 'enhancements', 'advanced-ai', 'history'];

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
           <AccordionItem value="quick-fixes">
              <AccordionTrigger>Quick Fixes</AccordionTrigger>
              <AccordionContent className="space-y-2 pt-4">
                 {fileType === 'image' && (
                  <Button
                    className="w-full"
                    onClick={() => handleEnhancementFeature('1-Click AI Enhance')}
                  >
                    <Sparkles className="mr-2 h-4 w-4" /> 1-Click AI Enhance
                  </Button>
                )}
                 {fileType === 'video' && (
                  <Button
                    className="w-full"
                    onClick={() => handleEnhancementFeature('Stabilize & Auto-Color')}
                  >
                    <Sparkles className="mr-2 h-4 w-4" /> Stabilize & Auto-Color
                  </Button>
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
                  onValuechange={handleSliderChange('brightness')}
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
             <>
              <AccordionItem value="ai-assistant">
                <AccordionTrigger>AI Assistant</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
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
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="speed-control">
                <AccordionTrigger>Speed Control</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label>Presets</Label>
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
                  </div>
                  <div className="space-y-2">
                    <Label>Custom Curve</Label>
                    <button
                      className="w-full h-24 rounded-md border border-dashed flex items-center justify-center text-muted-foreground hover:border-primary transition-colors"
                      onClick={() => handleEnhancementFeature('Custom Speed Curve')}
                    >
                      <Baseline className="mr-2"/> Click to edit curve
                    </button>
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="transitions">
                <AccordionTrigger>Transitions</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <Button
                    onClick={() => handleEnhancementFeature('AI Suggest Transitions')}
                    disabled={isLoadingAi}
                    className="w-full"
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    {isLoadingAi ? 'Analyzing...' : 'AI Suggest Transitions'}
                  </Button>
                  <div className="grid grid-cols-3 gap-2 pt-2">
                     <Button variant="outline" className="flex-col h-16" onClick={() => handleEnhancementFeature('Fade Transition')}>
                        <Shuffle className="h-6 w-6" />
                        <span className="text-xs">Fade</span>
                     </Button>
                     <Button variant="outline" className="flex-col h-16" onClick={() => handleEnhancementFeature('Wipe Transition')}>
                        <Shuffle className="h-6 w-6" />
                        <span className="text-xs">Wipe</span>
                     </Button>
                     <Button variant="outline" className="flex-col h-16" onClick={() => handleEnhancementFeature('Zoom Transition')}>
                        <Shuffle className="h-6 w-6" />
                        <span className="text-xs">Zoom</span>
                     </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
               <AccordionItem value="soundtrack">
                <AccordionTrigger>Smart Soundtrack</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-2">
                  <Button onClick={handleAiMusicSuggest} disabled={isLoadingAi} className="w-full">
                    <Sparkles className="mr-2 h-4 w-4" />
                    {isLoadingAi ? 'Analyzing...' : 'AI Suggest'}
                  </Button>
                   <Button onClick={() => handleEnhancementFeature('Music Detection')} disabled={isLoadingAi} className="w-full" variant="outline">
                    <Search className="mr-2 h-4 w-4" />
                    Detect Music
                  </Button>
                  </div>
                   <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search music by mood, genre, #tags..."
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
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="voiceover">
                <AccordionTrigger>AI Voiceover</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <Textarea
                    placeholder="Type the text for your voiceover here..."
                    value={voiceoverText}
                    onChange={(e) => setVoiceoverText(e.target.value)}
                  />
                  <div className="space-y-2">
                     <Label>AI Voice</Label>
                     <Select defaultValue="algenib" onValueChange={() => handleEnhancementFeature('AI Voice Selection')}>
                       <SelectTrigger>
                         <SelectValue placeholder="Select a voice" />
                       </SelectTrigger>
                       <SelectContent>
                          <SelectItem value="algenib">Algenib (Male, Confident)</SelectItem>
                          <SelectItem value="achernar">Achernar (Female, Calm)</SelectItem>
                          <SelectItem value="sirius">Sirius (Male, Energetic)</SelectItem>
                          <SelectItem value="procyon">Procyon (Female, Warm)</SelectItem>
                          <SelectItem value="canopus">Canopus (Male, Deep)</SelectItem>
                          <SelectItem value="vega">Vega (Female, Bright)</SelectItem>
                          <SelectItem value="rigel">Rigel (Male, Authoritative)</SelectItem>
                          <SelectItem value="altair">Altair (Female, Conversational)</SelectItem>
                       </SelectContent>
                     </Select>
                  </div>
                   <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                          <Label htmlFor="tts-speed">Speed</Label>
                          <Slider id="tts-speed" defaultValue={[1]} max={2} step={0.1} onValueChange={() => handleEnhancementFeature('TTS Speed')} />
                       </div>
                       <div className="space-y-2">
                          <Label htmlFor="tts-pitch">Pitch</Label>
                          <Slider id="tts-pitch" defaultValue={[1]} max={2} step={0.1} onValueChange={() => handleEnhancementFeature('TTS Pitch')} />
                       </div>
                    </div>
                  </div>
                  <Button
                    onClick={handleGenerateVoiceover}
                    disabled={isLoadingAi || !voiceoverText}
                    className="w-full"
                  >
                    <AudioLines className="mr-2 h-4 w-4" />
                    {isLoadingAi ? 'Generating...' : 'Generate Voiceover'}
                  </Button>
                  {generatedVoiceover && (
                    <div className="flex items-center justify-between p-2 rounded-md bg-secondary">
                      <audio src={generatedVoiceover} controls className="w-full h-10" />
                       <Button variant="outline" size="sm" onClick={() => onVoiceoverGenerated(generatedVoiceover)}>Add</Button>
                    </div>
                  )}
                   <div className="space-y-3 pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="auto-ducking" className="flex items-center gap-2">
                        <Volume2 className="h-4 w-4" /> Auto-ducking
                      </Label>
                      <Switch id="auto-ducking" onCheckedChange={() => handleEnhancementFeature('Auto-ducking')} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ducking-threshold">Threshold</Label>
                      <Slider
                        id="ducking-threshold"
                        defaultValue={[50]}
                        onValueChange={() => handleEnhancementFeature('Auto-ducking threshold')}
                      />
                    </div>
                  </div>
                   <div className="space-y-3 pt-4 border-t">
                    <Label>AI Voice Cleaner</Label>
                     <div className="flex items-center justify-between">
                      <Label htmlFor="remove-noise" className="font-normal flex items-center gap-2">
                        <Wind className="h-4 w-4" /> Remove Background Noise
                      </Label>
                      <Switch id="remove-noise" onCheckedChange={() => handleEnhancementFeature('Remove Background Noise')} />
                    </div>
                     <div className="flex items-center justify-between">
                      <Label htmlFor="voice-enhancer" className="font-normal flex items-center gap-2">
                        <Sparkles className="h-4 w-4" /> Voice Enhancer
                      </Label>
                      <Switch id="voice-enhancer" onCheckedChange={() => handleEnhancementFeature('Voice Enhancer')} />
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
               <AccordionItem value="voice-cloner">
                <AccordionTrigger>AI Voice Cloner (Pro)</AccordionTrigger>
                <AccordionContent className="space-y-2 pt-4">
                  <p className="text-sm text-muted-foreground">
                    Create a realistic AI voice from an audio sample.
                  </p>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleProFeatureClick('Clone Voice from Clip')}
                  >
                    <Clapperboard className="mr-2 h-4 w-4" /> Clone Voice from Clip
                  </Button>
                   <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleProFeatureClick('Upload to Clone')}
                  >
                    <Upload className="mr-2 h-4 w-4" /> Upload Audio to Clone
                  </Button>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="audio-visualizer">
                <AccordionTrigger>Audio Visualizer</AccordionTrigger>
                <AccordionContent className="pt-4">
                    <Button 
                      className="w-full" 
                      variant="outline"
                      onClick={() => handleEnhancementFeature('Audio Visualizer')}
                    >
                      <Waves className="mr-2 h-4 w-4" /> Add Beat-Synced Waveform
                    </Button>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="captions">
                <AccordionTrigger>Auto-Captions</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                   <Button
                    onClick={handleGenerateCaptions}
                    disabled={isLoadingAi}
                    className="w-full"
                  >
                    <Captions className="mr-2 h-4 w-4" />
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
                          <Type className="mr-2 h-4 w-4" />
                          Edit Caption Style & Animations
                       </Button>
                    </>
                  )}
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="b-roll">
                <AccordionTrigger>AI-Generated B-Roll</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <Button
                    onClick={() => handleEnhancementFeature('Generate B-Roll')}
                    className="w-full"
                  >
                    <Bot className="mr-2 h-4 w-4" />
                    Generate B-Roll Suggestions
                  </Button>
                </AccordionContent>
              </AccordionItem>
               <AccordionItem value="auto-hashtags">
                <AccordionTrigger>AI Auto-Hashtags</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <Button
                    onClick={() => handleEnhancementFeature('Auto-Hashtags')}
                    className="w-full"
                  >
                    <Hash className="mr-2 h-4 w-4" />
                    Generate Hashtags
                  </Button>
                </AccordionContent>
              </AccordionItem>
               <AccordionItem value="ai-script-generator">
                <AccordionTrigger>AI Script Generator</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                    <Textarea 
                      placeholder="e.g., 'a 30-second video script for a new tech gadget'"
                    />
                    <Button 
                      onClick={() => handleEnhancementFeature('AI Script Generation')}
                      className="w-full">
                      <SparklesIcon className="mr-2 h-4 w-4" />
                      Generate Script
                      </Button>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="color-grading">
                <AccordionTrigger>Color Grading (LUTs)</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Button
                      className="w-full"
                      onClick={() => handleEnhancementFeature('AI Color Match')}
                    >
                      <Palette className="mr-2 h-4 w-4" /> 1-Click AI Color Match
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => handleEnhancementFeature('LUT Import')}
                    >
                      <Upload className="mr-2 h-4 w-4" /> Import LUT File
                    </Button>
                    <p className="text-xs text-muted-foreground text-center">
                      Import .cube files to apply professional color grades.
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="meme-generator">
                <AccordionTrigger>Meme Generator</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleEnhancementFeature('Meme Generator')}
                  >
                    <Laugh className="mr-2 h-4 w-4" /> Browse Meme Templates
                  </Button>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="content-repurposing">
                <AccordionTrigger>Content Repurposing</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleEnhancementFeature('Video to Blog Post')}
                  >
                    <BookOpen className="mr-2 h-4 w-4" /> Create Blog Post from Video
                  </Button>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="reaction-creator">
                <AccordionTrigger>Reaction Video Maker</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleEnhancementFeature('Reaction Creator')}
                  >
                    <Camera className="mr-2 h-4 w-4" /> Record Reaction
                  </Button>
                </AccordionContent>
              </AccordionItem>
            </>
          )}
           <AccordionItem value="enhancements">
              <AccordionTrigger>AI Enhancer</AccordionTrigger>
              <AccordionContent className="space-y-6 pt-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="denoise" className="flex items-center gap-2">
                    <Film className="h-4 w-4" /> Denoise
                  </Label>
                  <Switch id="denoise" onCheckedChange={() => handleEnhancementFeature('Denoise')} />
                </div>
                 <div className="flex items-center justify-between">
                  <Label htmlFor="low-light" className="flex items-center gap-2">
                    <Moon className="h-4 w-4" /> Low Light Optimizer
                  </Label>
                  <Switch id="low-light" onCheckedChange={() => handleEnhancementFeature('Low Light Optimizer')} />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="stabilize" className="flex items-center gap-2">
                    <CameraOff className="h-4 w-4" /> Stabilize Footage
                  </Label>
                  <Switch id="stabilize" onCheckedChange={() => handleEnhancementFeature('Stabilize Footage')} />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="color-correction" className="flex items-center gap-2">
                    <Paintbrush className="h-4 w-4" /> Auto Color Correction
                  </Label>
                  <Switch id="color-correction" onCheckedChange={() => handleEnhancementFeature('Auto Color Correction')} />
                </div>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="advanced-ai">
                <AccordionTrigger>Advanced AI Tools (Pro)</AccordionTrigger>
                <AccordionContent className="space-y-2 pt-4">
                  {fileType === 'image' && (
                    <>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Object Eraser')}>
                        <Eraser className="h-4 w-4" /> Object Eraser
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Sky Replacement')}>
                        <Cloudy className="h-4 w-4" /> Sky Replacement
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Portrait Retouch')}>
                        <Smile className="h-4 w-4" /> Portrait Retouch
                      </Button>
                       <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI Auto-Crop')}>
                        <Crop className="h-4 w-4" /> AI Auto-Crop
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI Style Transfer')}>
                        <Palette className="h-4 w-4" /> AI Style Transfer
                      </Button>
                       <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Face Swap')}>
                        <Replace className="h-4 w-4" /> Face Swap
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI Panorama Fix')}>
                        <GalleryHorizontalEnd className="h-4 w-4" /> AI Panorama Fix
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI Colorize B&W')}>
                        <PaintBucket className="h-4 w-4" /> AI Colorize B&amp;W
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI Masking Brush')}>
                        <Brush className="h-4 w-4" /> AI Masking Brush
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
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AR Filters')}>
                        <Sparkle className="h-4 w-4" /> AR Filters
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Object Tracking')}>
                        <ScanFace className="h-4 w-4" /> Object Tracking
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Green Screen')}>
                        <PersonStanding className="h-4 w-4" /> Green Screen
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('AI Portrait Mode (Bokeh)')}>
                        <Aperture className="h-4 w-4" /> AI Portrait Mode (Bokeh)
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Batch Processing')}>
                        <Layers className="h-4 w-4" /> Batch Processing
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Silence Remover')}>
                        <Wind className="h-4 w-4" /> Silence Remover
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Trend Analyzer')}>
                        <TrendingUp className="h-4 w-4" /> Trend Analyzer
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2" onClick={() => handleProFeatureClick('Smart Audio Sync')}>
                        <Magnet className="h-4 w-4" /> Smart Audio Sync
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
