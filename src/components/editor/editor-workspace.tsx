
'use client';

import { useState, useRef, useCallback } from 'react';
import { suggestAiFilters } from '@/ai/flows/ai-filter-suggestions';
import { useToast } from '@/hooks/use-toast';
import { UploadZone } from './upload-zone';
import { ToolsSidebar } from './tools-sidebar';
import { Button } from '../ui/button';
import { Download, Share2, SplitSquareHorizontal, MoreVertical, Wand2, Unlink, PlusSquare, View, Hand } from 'lucide-react';
import type { Edits } from './tools-sidebar';
import type { MusicTrack } from '@/services/music-library';
import {
  suggestVideoEdits,
  type VideoEditOutput,
} from '@/ai/flows/ai-video-edit-suggestions';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Timeline } from './timeline';
import { cn } from '@/lib/utils';
import { FloatingToolbar } from './floating-toolbar';
import { ProModal } from './pro-modal';

export function EditorWorkspace() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'image' | 'video' | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [edits, setEdits] = useState<Edits>({
    brightness: 100,
    contrast: 100,
    saturate: 100,
    rotation: 0,
    highlights: 100,
    shadows: 0,
    whites: 100,
    blacks: 0,
    temperature: 50,
    tint: 50,
  });
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [musicTrack, setMusicTrack] = useState<MusicTrack | null>(null);
  const [voiceoverTrack, setVoiceoverTrack] = useState<string | null>(null);
  const [showSplitView, setShowSplitView] = useState(false);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [proModalFeatureName, setProModalFeatureName] = useState('');


  const imageRef = useRef<HTMLImageElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const musicAudioRef = useRef<HTMLAudioElement>(null);
  const voiceoverAudioRef = useRef<HTMLAudioElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleProFeatureClick = (featureName: string) => {
    setProModalFeatureName(featureName);
    setIsProModalOpen(true);
  };

  const resetState = () => {
    setFile(null);
    setFilePreviewUrl(null);
    setFileType(null);
    setIsLoadingAi(false);
    setAiSuggestions([]);
    setEdits({
      brightness: 100,
      contrast: 100,
      saturate: 100,
      rotation: 0,
      highlights: 100,
      shadows: 0,
      whites: 100,
      blacks: 0,
      temperature: 50,
      tint: 50,
    });
    setActiveFilter(null);
    setMusicTrack(null);
    setVoiceoverTrack(null);
    setShowSplitView(false);
  };
  
  const handleMusicSelect = (track: MusicTrack | null) => {
    setMusicTrack(track);
    if (musicAudioRef.current && videoRef.current) {
        if (track) {
            musicAudioRef.current.src = track.url;
            if (!videoRef.current.paused) {
                musicAudioRef.current.play();
            }
        } else {
            musicAudioRef.current.pause();
            musicAudioRef.current.src = '';
        }
    }
  }

  const handleVoiceoverGenerated = (audioDataUri: string | null) => {
    setVoiceoverTrack(audioDataUri);
    if (voiceoverAudioRef.current && videoRef.current) {
      if (audioDataUri) {
        voiceoverAudioRef.current.src = audioDataUri;
        if (!videoRef.current.paused) {
          voiceoverAudioRef.current.play();
        }
      } else {
        voiceoverAudioRef.current.pause();
        voiceoverAudioRef.current.src = '';
      }
    }
  };


  const handleFileChange = useCallback(
    async (uploadedFile: File | null) => {
      if (!uploadedFile) return;

      const isImage = uploadedFile.type.startsWith('image/');
      const isVideo = uploadedFile.type.startsWith('video/');

      if (!isImage && !isVideo) {
        toast({
          title: 'Unsupported File Type',
          description: 'Please upload an image or video file.',
          variant: 'destructive',
        });
        return;
      }

      resetState();
      setFile(uploadedFile);
      const url = URL.createObjectURL(uploadedFile);
      setFilePreviewUrl(url);
      setFileType(isImage ? 'image' : 'video');

      if (isImage) {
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
      } else {
        setAiSuggestions([]);
      }
    },
    [toast]
  );

  const handleAiVideoEdit = async (prompt: string) => {
    if (!file || !file.type.startsWith('video/')) return;
    setIsLoadingAi(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        const { edits: suggestedEdits } = await suggestVideoEdits({
          contentDataUri: base64data,
          prompt,
        });

        const newEdits: Partial<Edits> = {};
        if (suggestedEdits.brightness) {
          newEdits.brightness = suggestedEdits.brightness;
        }
        if (suggestedEdits.contrast) {
          newEdits.contrast = suggestedEdits.contrast;
        }
        if (suggestedEdits.saturate) {
          newEdits.saturate = suggestedEdits.saturate;
        }

        setEdits(prev => ({...prev, ...newEdits}));

        if (suggestedEdits.filter) {
          setActiveFilter(suggestedEdits.filter);
        }

        if (videoRef.current) {
          if (suggestedEdits.playbackRate) {
            videoRef.current.playbackRate = suggestedEdits.playbackRate;
          }
        }
        toast({
          title: 'AI Edits Applied',
          description: 'The AI suggestions have been applied to your video.',
        });
      };
    } catch (error) {
      console.error('Error applying AI video edits:', error);
      toast({
        title: 'AI Error',
        description: 'Could not apply AI video edits.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingAi(false);
    }
  };

  const getCssFilterString = (
    filterName: string | null,
    currentEdits: Edits
  ) => {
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
  
  const handleFeatureClick = (featureName: string) => {
    toast({
      title: 'Coming Soon!',
      description: `${featureName} is currently in development.`,
    });
  };


  const handleExport = (format?: string) => {
    // Simulate AI Moderation & Pro plan check
    toast({
      title: 'Preparing Export',
      description: 'Checking for copyrighted content...',
    });
    
    setTimeout(() => {
        toast({
            title: 'AI Moderation Passed',
            description: 'No copyrighted content found.',
        });

        // Simulate checking for Pro plan
        const isProUser = false; // Change to true to simulate a pro user
        if (!isProUser) {
             toast({
                title: 'Free Plan Export',
                description: 'Your export will include an EditAI watermark. Upgrade to Pro to remove it.',
            });
        }

        setTimeout(() => {
          if (fileType === 'video') {
             toast({
              title: 'Exporting Video...',
              description: `Your video will be exported ${format ? `in ${format} format.` : 'with current settings.'}`,
            });
            return;
          }
          
          if (!imageRef.current || !canvasRef.current) {
              toast({
                  title: 'Error',
                  description: 'Could not export image.',
                  variant: 'destructive',
              });
              return;
          }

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
          ctx.drawImage(image, -width / 2, -width / 2, width, height);
          ctx.restore();

          const link = document.createElement('a');
          link.download = `edited-${file?.name || 'image.png'}`;
          link.href = canvas.toDataURL('image/png');
          link.click();
        }, 1500)
    }, 2000);
  };
  
    const syncAudio = (e: React.SyntheticEvent<HTMLVideoElement, Event>) => {
        const video = e.currentTarget;

        [musicAudioRef.current, voiceoverAudioRef.current].forEach(audio => {
            if (!audio) return;
            if (video.paused && !audio.paused) {
                audio.pause();
            } else if (!video.paused && audio.paused) {
                audio.play();
            }
            audio.currentTime = video.currentTime;
        });
    };

  if (!filePreviewUrl) {
    return <UploadZone onFileChange={handleFileChange} />;
  }

  const mediaStyle = {
    transform: `rotate(${edits.rotation}deg)`,
    filter: getCssFilterString(activeFilter, edits),
  };
  
  const originalMediaStyle = {
     transform: `rotate(0deg)`,
     filter: `brightness(100%) contrast(100%) saturate(100%)`,
  };

  const renderMedia = (isOriginal = false) => {
    const style = isOriginal ? originalMediaStyle : mediaStyle;
    if (fileType === 'image') {
      return (
        <img
          ref={isOriginal ? null : imageRef}
          src={filePreviewUrl}
          alt="Preview"
          className="max-w-full max-h-full object-contain"
          style={style}
          crossOrigin="anonymous"
        />
      );
    }
    return (
        <>
            <video
              ref={isOriginal ? null : videoRef}
              src={filePreviewUrl}
              className="max-w-full max-h-full object-contain"
              style={style}
              controls={!isOriginal}
              autoPlay={!isOriginal}
              loop
              muted={isOriginal || !!musicTrack || !!voiceoverTrack}
              onPlay={isOriginal ? undefined : syncAudio}
              onPause={isOriginal ? undefined : syncAudio}
              onSeeked={isOriginal ? undefined : syncAudio}
            />
            {!isOriginal && musicTrack && <audio ref={musicAudioRef} loop />}
            {!isOriginal && voiceoverTrack && <audio ref={voiceoverAudioRef} />}
        </>
    )
  }

  return (
    <>
      <ProModal 
          isOpen={isProModalOpen}
          onClose={() => setIsProModalOpen(false)}
          featureName={proModalFeatureName}
      />
      <div className="grid lg:grid-cols-3 gap-8 h-full">
        <div className="lg:col-span-2 flex flex-col h-full">
          <div className="bg-card p-4 rounded-lg flex flex-col items-center justify-center relative flex-1 min-h-[300px] lg:min-h-0">
            <div className="absolute top-4 right-4 z-10 flex gap-2">
              <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleFeatureClick('One-Handed Mode')}
                  className="md:hidden"
              >
                  <Hand className="h-4 w-4" />
              </Button>
              <Button
                  variant={showSplitView ? "secondary" : "outline"}
                  size="icon"
                  onClick={() => setShowSplitView(!showSplitView)}
              >
                  <SplitSquareHorizontal className="h-4 w-4" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <View className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel>Workspace</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => handleFeatureClick('Save Layout')}>
                    Save Layout
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleFeatureClick('Default View')}>
                    Default View
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleFeatureClick('Minimalist View')}>
                    Minimalist View
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel>Clip Actions</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => handleFeatureClick('AI Enhance Clip')}>
                    <Wand2 className="mr-2 h-4 w-4" /> AI Enhance Clip
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleFeatureClick('Detach Audio')}>
                    <Unlink className="mr-2 h-4 w-4" /> Detach Audio
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleFeatureClick('Add to Template Library')}>
                    <PlusSquare className="mr-2 h-4 w-4" /> Add to Template Library
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                variant="outline"
                onClick={() =>
                  toast({
                    title: 'Coming Soon!',
                    description: 'Collaborative editing is in development.',
                  })
                }
              >
                <Share2 className="mr-2 h-4 w-4" /> Share
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button>
                    <Download className="mr-2 h-4 w-4" />
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel>Social Media</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => handleExport('TikTok/Reels (9:16)')}>
                    TikTok/Reels (9:16)
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('Instagram Post (1:1)')}>

                    Instagram Post (1:1)
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Format</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => handleExport('Original Format')}>
                    Original Format
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleProFeatureClick('AI Upscale to 8K')}>
                    <Wand2 className="mr-2 h-4 w-4" /> AI Upscale to 8K
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => toast({ title: 'Custom format is coming soon!' })}>
                    Custom Format
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className={cn("flex-grow flex items-center justify-center w-full h-full overflow-hidden", showSplitView && "grid grid-cols-2 gap-2")}>
              {showSplitView && (
                  <div className="w-full h-full flex flex-col items-center justify-center relative">
                      {renderMedia(true)}
                      <div className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">Original</div>
                  </div>
              )}
              <div className="w-full h-full flex flex-col items-center justify-center relative">
                  {renderMedia()}
                  {showSplitView && <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">Edited</div>}
              </div>
            </div>
            <FloatingToolbar />
            <canvas ref={canvasRef} className="hidden" />
          </div>
          <Timeline />
        </div>
        <div className="lg:col-span-1">
          <ToolsSidebar
            file={file}
            edits={edits}
            setEdits={setEdits}
            aiSuggestions={aiSuggestions}
            isLoadingAi={isLoadingAi}
            setIsLoadingAi={setIsLoadingAi}
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
            fileType={fileType}
            onAiVideoEdit={handleAiVideoEdit}
            onMusicSelect={handleMusicSelect}
            activeMusicTrack={musicTrack}
            onVoiceoverGenerated={handleVoiceoverGenerated}
            onNewFile={() => {
              const fileInput = document.createElement('input');
              fileInput.type = 'file';
              fileInput.accept = 'image/*,video/*';
              fileInput.onchange = e => {
                const target = e.target as HTMLInputElement;
                if (target.files && target.files.length > 0) {
                  handleFileChange(target.files[0]);
                }
              };
              fileInput.click();
            }}
          />
        </div>
      </div>
    </>
  );
}
