
'use client';

import { Button } from './ui/button';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { useToast } from '@/hooks/use-toast';

export function Footer() {
  const { toast } = useToast();

  const handleDataSaverToggle = (isChecked: boolean) => {
    toast({
      title: 'Data Saver Mode',
      description: `Data Saver mode has been ${isChecked ? 'enabled' : 'disabled'}.`,
    });
  };

  const handleGpuToggle = (isChecked: boolean) => {
    toast({
      title: 'GPU Acceleration',
      description: `Hardware acceleration has been ${isChecked ? 'enabled' : 'disabled'}.`,
    });
  };

  return (
    <footer className="border-t">
      <div className="container mx-auto py-6 px-4 flex flex-col sm:flex-row justify-between items-center gap-6">
        <p className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} EditAI Express. All rights reserved.
        </p>
        <div className="flex flex-col sm:flex-row items-center gap-4">
           <div className="flex items-center space-x-2">
            <Switch id="gpu-acceleration" onCheckedChange={handleGpuToggle} />
            <Label htmlFor="gpu-acceleration">GPU Acceleration</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Switch id="data-saver" onCheckedChange={handleDataSaverToggle} />
            <Label htmlFor="data-saver">Data Saver</Label>
          </div>
          <Button variant="outline" asChild>
            <a
              href="https://docs.google.com/forms/d/e/1FAIpQLSe_9-_U0S3g-IRlFk5Cl9qQ0t_q2f3z8a_X8b9c7d_0g1f2h3g/viewform"
              target="_blank"
              rel="noopener noreferrer"
            >
              Suggest a Feature
            </a>
          </Button>
        </div>
      </div>
    </footer>
  );
}
