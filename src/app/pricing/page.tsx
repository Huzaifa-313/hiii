import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Check } from 'lucide-react';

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
    name: 'Pro',
    price: '$12',
    period: '/month',
    description: 'For professionals who need more power and features.',
    features: [
      'All Basic Editing Tools',
      'Full Access to AI Filters',
      'High-Resolution Export',
      'No Watermark',
      'Priority Support',
    ],
    cta: 'Go Pro',
    popular: true,
  },
  {
    name: 'Business',
    price: '$40',
    period: '/month',
    description: 'For teams and agencies managing multiple projects.',
    features: [
      'All Pro Features',
      'Team Collaboration Tools',
      '4K Export Quality',
      'Dedicated Account Manager',
      'Custom Integrations',
    ],
    cta: 'Contact Sales',
  },
];

export default function PricingPage() {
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
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 items-start">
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
              <Button className="w-full" variant={plan.popular ? 'default' : 'outline'}>
                {plan.cta}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
