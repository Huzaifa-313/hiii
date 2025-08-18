
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Copy,
  Gauge,
  Plus,
  Scissors,
  Snowflake,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const actions = [
  { name: 'Split', icon: <Scissors /> },
  { name: 'Delete', icon: <Trash2 /> },
  { name: 'Duplicate', icon: <Copy /> },
  { name: 'Speed', icon: <Gauge /> },
  { name: 'Freeze Frame', icon: <Snowflake /> },
];

export function FloatingToolbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const handleActionClick = (actionName: string) => {
    toast({
      title: 'Coming Soon!',
      description: `${actionName} feature is under development.`,
    });
  };

  return (
    <TooltipProvider>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20">
        <div className="relative flex items-center justify-center">
          {/* Action Buttons */}
          <div
            className={cn(
              'flex items-center gap-2 transition-all duration-300 ease-in-out',
              isOpen ? 'opacity-100' : 'opacity-0'
            )}
            style={{ transform: isOpen ? 'translateX(0)' : 'translateX(20px)' }}
          >
            {actions.map((action, index) => (
              <Tooltip key={action.name}>
                <TooltipTrigger asChild>
                  <Button
                    variant="secondary"
                    size="icon"
                    className={cn(
                      'rounded-full h-12 w-12 transition-transform duration-300 ease-in-out',
                      isOpen ? 'scale-100' : 'scale-0'
                    )}
                    style={{
                      transitionDelay: isOpen ? `${index * 50}ms` : '0ms',
                      transform: isOpen ? 'translateY(0)' : 'translateY(10px)',
                    }}
                    onClick={() => handleActionClick(action.name)}
                  >
                    {action.icon}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{action.name}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>

          {/* Main Toggle Button */}
          <div className={cn('relative', isOpen && 'ml-2')}>
             <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        size="icon"
                        className={cn(
                        'rounded-full h-14 w-14 z-10 transition-transform duration-300 ease-in-out',
                        isOpen && 'rotate-45'
                        )}
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        <Plus className="h-6 w-6" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>{isOpen ? 'Close Toolbar' : 'Open Quick Actions'}</p>
                </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
