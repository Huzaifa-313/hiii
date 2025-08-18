
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mic, Rss, Video } from "lucide-react";

export default function LivePage() {
  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline">
          Live Streaming Mode
        </h1>
        <p className="max-w-2xl mx-auto text-muted-foreground md:text-lg mt-4">
          This feature is under development. Soon you'll be able to edit your content in real-time while streaming.
        </p>
      </div>
       <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Coming Soon!</CardTitle>
            <CardDescription>
              Our live editing suite will allow you to apply AI effects, switch scenes, and manage your stream, all from one place.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-3">
            <div className="flex flex-col items-center text-center gap-2">
                <div className="bg-primary/10 p-4 rounded-full">
                    <Rss className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold">RTMP Integration</h3>
                <p className="text-sm text-muted-foreground">Connect to any streaming platform.</p>
            </div>
             <div className="flex flex-col items-center text-center gap-2">
                <div className="bg-primary/10 p-4 rounded-full">
                    <Video className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold">Real-Time Editing</h3>
                <p className="text-sm text-muted-foreground">Apply effects and transitions on the fly.</p>
            </div>
             <div className="flex flex-col items-center text-center gap-2">
                <div className="bg-primary/10 p-4 rounded-full">
                    <Mic className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold">Multi-Source Input</h3>
                <p className="text-sm text-muted-foreground">Mix cameras, screen shares, and more.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
