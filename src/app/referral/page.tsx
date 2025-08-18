
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Check, Copy, Gift } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ReferralPage() {
  const { toast } = useToast();
  const [invitedFriends] = useState(4);
  const [copied, setCopied] = useState(false);
  const referralCode = 'FRIEND-1234';
  const referralLink = `https://editai.express/join?ref=${referralCode}`;
  const invitesNeeded = 10;

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink).then(() => {
      setCopied(true);
      toast({
        title: 'Copied to clipboard!',
        description: 'You can now share your referral link.',
      });
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit mb-4">
              <Gift className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="font-headline text-3xl">
              Refer a Friend, Get Rewarded
            </CardTitle>
            <CardDescription className="text-lg">
              Invite 10 friends and you'll both get 1 month of EditAI Express Pro for free!
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <p className="font-medium">Your unique referral link</p>
              <div className="flex gap-2">
                <Input value={referralLink} readOnly />
                <Button onClick={handleCopy} variant="outline" size="icon">
                  {copied ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
            <div className="space-y-3">
                <div className='flex justify-between items-baseline'>
                    <p className="font-medium">Your Progress</p>
                    <p className='text-sm text-muted-foreground'>
                        {invitedFriends} / {invitesNeeded} invites
                    </p>
                </div>
              <Progress value={(invitedFriends / invitesNeeded) * 100} />
              <p className="text-sm text-muted-foreground text-center">
                You're {invitesNeeded - invitedFriends} invites away from a free month of Pro!
              </p>
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full" onClick={handleCopy}>
              <Copy className="mr-2 h-4 w-4" />
              Copy Link
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
