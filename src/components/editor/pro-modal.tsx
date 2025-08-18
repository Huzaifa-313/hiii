
'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ProModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureName: string;
}

export function ProModal({ isOpen, onClose, featureName }: ProModalProps) {
  const router = useRouter();
  const { toast } = useToast();

  const handleUpgrade = () => {
    onClose();
    router.push('/pricing');
  };
  
  const handleWatchAds = () => {
    onClose();
    router.push('/pricing');
    setTimeout(() => {
        toast({
            title: 'Watch Ads to Unlock',
            description: 'You have been redirected to the pricing page. Scroll down to watch ads.',
        });
    }, 500);
  };

  if (!isOpen) {
    return null;
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Star className="text-primary" /> Unlock Pro Feature
          </AlertDialogTitle>
          <AlertDialogDescription>
            The &quot;{featureName}&quot; is a Pro feature. Upgrade your plan to use it, or
            watch a few short ads to unlock it for 24 hours.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button variant="outline" onClick={handleWatchAds}>
            <Sparkles className="mr-2 h-4 w-4" /> Watch Ads
          </Button>
          <AlertDialogAction onClick={handleUpgrade}>
            Upgrade to Pro
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
