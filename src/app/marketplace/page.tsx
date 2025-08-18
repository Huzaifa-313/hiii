
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Star } from 'lucide-react';

const freelancers = [
  {
    name: 'Jane Doe',
    title: 'Pro Video Editor',
    rating: 4.9,
    reviews: 128,
    skills: ['Color Grading', 'VFX', 'Motion Graphics'],
    avatar: 'https://placehold.co/100x100.png',
  },
  {
    name: 'John Smith',
    title: 'Social Media Specialist',
    rating: 4.8,
    reviews: 92,
    skills: ['TikTok', 'Reels', 'Shorts', 'Subtitles'],
    avatar: 'https://placehold.co/100x100.png',
  },
  {
    name: 'Alex Johnson',
    title: 'AI Enhancement Expert',
    rating: 5.0,
    reviews: 75,
    skills: ['Upscaling', 'Denoise', 'AI Color'],
    avatar: 'https://placehold.co/100x100.png',
  },
   {
    name: 'Emily White',
    title: 'Quick Turnaround Editor',
    rating: 4.9,
    reviews: 210,
    skills: ['Vlogs', 'Corporate', '24h Delivery'],
    avatar: 'https://placehold.co/100x100.png',
  },
];

export default function MarketplacePage() {
  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline">
          Freelancer Marketplace
        </h1>
        <p className="max-w-2xl mx-auto text-muted-foreground md:text-lg mt-4">
          Hire talented editors to bring your vision to life.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {freelancers.map((freelancer) => (
          <Card key={freelancer.name}>
            <CardHeader className="items-center text-center">
              <Avatar className="w-24 h-24 mb-4">
                <AvatarImage src={freelancer.avatar} alt={freelancer.name} />
                <AvatarFallback>{freelancer.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <CardTitle>{freelancer.name}</CardTitle>
              <CardDescription>{freelancer.title}</CardDescription>
              <div className="flex items-center gap-1 pt-2">
                <Star className="w-4 h-4 text-primary fill-primary" />
                <span className="font-semibold">{freelancer.rating}</span>
                <span className="text-muted-foreground">({freelancer.reviews} reviews)</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 justify-center">
                {freelancer.skills.map(skill => (
                    <Badge key={skill} variant="secondary">{skill}</Badge>
                ))}
              </div>
            </CardContent>
            <CardFooter>
                <Button className="w-full">View Profile</Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
