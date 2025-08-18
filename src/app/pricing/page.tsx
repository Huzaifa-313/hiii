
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
import { Check, Clapperboard } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: '/month',
    description: 'For individuals starting out with content creation.',
    features: [
      'Basic Editing Tools',
      'Limited AI-Powered Filters',
      'Standard Export Quality',
      'Content with Watermark',
    ],
    cta: 'Start for Free',
  },
  {
    name: 'Monthly',
    price: '$15',
    period: '/month',
    description: 'For professionals who need more power and features.',
    features: [
      'All Basic Editing Tools',
      'Full Access to AI Filters',
      'High-Resolution Export',
      'No Watermark',
      'Priority Support',
    ],
    cta: 'Choose Monthly',
  },
  {
    name: '6 Months',
    price: '$80',
    period: '/6 months',
    description: 'A great option for short-term projects.',
    features: [
        'All Monthly Features',
        'Priority Support',
    ],
    cta: 'Choose 6 Months',
  },
  {
    name: '9 Months',
    price: '$115',
    period: '/9 months',
    description: 'Perfect for medium-length creative endeavors.',
    features: [
        'All Monthly Features',
        'Priority Support',
    ],
    cta: 'Choose 9 Months',
  },
  {
    name: 'Yearly',
    price: '$99',
    period: '/year',
    description: 'Save 45% with our most popular plan for dedicated creators.',
    features: [
      'All Monthly Features',
      'Team Collaboration Tools',
      '4K Export Quality',
      'Dedicated Account Manager',
    ],
    cta: 'Choose Yearly',
    popular: true,
  },
  {
    name: '2 Years',
    price: '$189',
    period: '/2 years',
    description: 'Commit for two years and save even more.',
    features: [
      'All Yearly Features',
      'Team Collaboration Tools',
    ],
    cta: 'Choose 2 Years',
  },
  {
    name: '3 Years',
    price: '$269',
    period: '/3 years',
    description: 'A plan for serious creators with long-term vision.',
    features: [
      'All Yearly Features',
      'Custom Integrations',
    ],
    cta: 'Choose 3 Years',
  },
  {
    name: '4 Years',
    price: '$339',
    period: '/4 years',
    description: 'Lock in your price and features for the long haul.',
    features: [
      'All Yearly Features',
      'Beta Access to New Features',
    ],
    cta: 'Choose 4 Years',
  },
   {
    name: '5 Years',
    price: '$299',
    period: '/5 years',
    description: 'The best value for long-term projects and professionals.',
    features: [
      'All Yearly Features',
      'Custom Integrations',
      'Beta Access to New Features',
      'Personalized Onboarding',
    ],
    cta: 'Choose 5 Years',
  },
];

export default function PricingPage() {
  const { toast } = useToast();
  const [adProgress, setAdProgress] = useState(0);
  const [isWatchingAds, setIsWatchingAds] = useState(false);
  const totalAds = 12;

  const handleWatchAds = () => {
    setIsWatchingAds(true);
    setAdProgress(0);

    const interval = setInterval(() => {
      setAdProgress((prev) => {
        const nextProgress = prev + 1;
        if (nextProgress >= totalAds) {
          clearInterval(interval);
          setIsWatchingAds(false);
          toast({
            title: 'Pro Access Unlocked!',
            description: 'You now have Pro access for 24 hours.',
          });
          return totalAds;
        }
        return nextProgress;
      });
    }, 500);
  };

  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline">
          Choose Your Plan
        </h1>
        <p className="max-w-2xl mx-auto text-muted-foreground md:text-lg mt-4">
          Unlock more features and take your content to the next level.
        </p>
      </div>
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 items-start">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={plan.popular ? 'border-primary' : ''}
          >
            <CardHeader>
              {plan.popular && (
                <div className="text-right">
                  <span className="inline-block bg-primary text-primary-foreground text-xs font-semibold px-2 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>
              )}
              <CardTitle className="font-headline">{plan.name}</CardTitle>
              <div className="flex items-baseline">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground ml-1">
                  {plan.period}
                </span>
              </div>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-primary" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                variant={plan.popular ? 'default' : 'outline'}
              >
                {plan.cta}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      <div className="mt-16 text-center">
         <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline">
          Get Pro for Free
        </h2>
      </div>
      <div className="max-w-md mx-auto mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Clapperboard className="h-6 w-6" /> Pro for a Day
            </CardTitle>
            <CardDescription>
              Watch 12 short ads to unlock all Pro features for 24 hours.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isWatchingAds ? (
              <div className="space-y-3">
                <div className="flex justify-between items-baseline">
                  <p className="font-medium">Watching Ad...</p>
                  <p className="text-sm text-muted-foreground">
                    {adProgress} / {totalAds}
                  </p>
                </div>
                <Progress value={(adProgress / totalAds) * 100} />
              </div>
            ) : (
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  <span>Full Access to AI Filters</span>
                </li>
                 <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  <span>High-Resolution Export</span>
                </li>
                 <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  <span>No Watermark</span>
                </li>
              </ul>
            )}
          </CardContent>
          <CardFooter>
            <Button
              className="w-full"
              onClick={handleWatchAds}
              disabled={isWatchingAds}
            >
              {isWatchingAds ? 'Watching...' : 'Watch Ads'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
