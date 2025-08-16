import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Crop, Sparkles, UploadCloud } from 'lucide-react';
import Link from 'next/link';

const features = [
  {
    icon: <UploadCloud className="h-8 w-8 text-primary" />,
    title: 'Easy Upload',
    description: 'Quickly upload your videos and images to get started.',
  },
  {
    icon: <Crop className="h-8 w-8 text-primary" />,
    title: 'Basic Editing Tools',
    description:
      'Crop, rotate, and adjust brightness, contrast, and saturation with intuitive controls.',
  },
  {
    icon: <Sparkles className="h-8 w-8 text-primary" />,
    title: 'AI-Powered Filters',
    description:
      'Get intelligent filter suggestions to enhance your content instantly.',
  },
  {
    icon: <CheckCircle className="h-8 w-8 text-primary" />,
    title: 'Flexible Export',
    description:
      'Export your creations in various formats, optimized for all your social platforms.',
  },
];

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center">
      <section className="w-full py-20 md:py-32 lg:py-40 text-center bg-card">
        <div className="container px-4 md:px-6">
          <div className="max-w-3xl mx-auto space-y-4">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline">
              Unleash Your Creativity with AI
            </h1>
            <p className="text-muted-foreground md:text-xl">
              EditAI Express is a modern, AI-powered editor that helps you
              transform your photos and videos effortlessly.
            </p>
            <div className="flex justify-center">
              <Button asChild size="lg">
                <Link href="/editor">Get Started Now</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
      <section className="w-full py-12 md:py-24">
        <div className="container px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline">
              Features
            </h2>
            <p className="max-w-2xl mx-auto text-muted-foreground md:text-lg">
              Everything you need for stunning edits, powered by AI.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title} className="text-center">
                <CardHeader>
                  <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    {feature.icon}
                  </div>
                  <CardTitle className="mt-4">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
