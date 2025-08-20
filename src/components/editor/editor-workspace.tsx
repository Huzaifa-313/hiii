
'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  FilePlus2,
  FolderOpen,
  Save,
  Download,
  HelpCircle,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { Button } from '../ui/button';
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

export default function EditorWorkspace() {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const handleProFeatureClick = () => {
    setShowUpgradeModal(true);
  };
  
  return (
    <div className="flex flex-col h-full w-full bg-zinc-900 text-white">
      {showUpgradeModal && <UpgradeModal onClose={() => setShowUpgradeModal(false)} />}
      <div className="flex items-center justify-between p-2 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                File <ChevronDown className="ml-1 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>
                <FilePlus2 className="mr-2 h-4 w-4" /> New Project
              </DropdownMenuItem>
              <DropdownMenuItem>
                <FolderOpen className="mr-2 h-4 w-4" /> Open Project
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Save className="mr-2 h-4 w-4" /> Save
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Download className="mr-2 h-4 w-4" /> Export
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="sm">
            Edit
          </Button>
          <Button variant="ghost" size="sm">
            View
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                Help <ChevronDown className="ml-1 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>
                <HelpCircle className="mr-2 h-4 w-4" /> Help Center
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button>
                Export <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Export as MP4</DropdownMenuItem>
              <DropdownMenuItem>Export as GIF</DropdownMenuItem>
              <DropdownMenuItem>Export as MP3</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleProFeatureClick}>
                <Sparkles className="mr-2 h-4 w-4 text-primary" />
                AI Upscale to 8K (Pro)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
