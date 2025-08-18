
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LayoutGrid, PodcastIcon, Users } from "lucide-react";

export default function PodcastPage() {
  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline">
          Video Podcast Mode
        </h1>
        <p className="max-w-2xl mx-auto text-muted-foreground md:text-lg mt-4">
          This feature is under development. Get ready to produce professional-quality video podcasts with ease.
        </p>
      </div>
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Coming Soon!</CardTitle>
            <CardDescription>
                Our video podcast mode will provide you with all the tools you need to record, edit, and publish engaging conversations.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-3">
            <div className="flex flex-col items-center text-center gap-2">
                <div className="bg-primary/10 p-4 rounded-full">
                    <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold">Multi-Cam Layouts</h3>
                <p className="text-sm text-muted-foreground">Easily switch between different speaker layouts.</p>
            </div>
             <div className="flex flex-col items-center text-center gap-2">
                <div className="bg-primary/10 p-4 rounded-full">
                    <LayoutGrid className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold">Synced Editing</h3>
                <p className="text-sm text-muted-foreground">Edit all camera angles on a single timeline.</p>
            </div>
             <div className="flex flex-col items-center text-center gap-2">
                <div className="bg-primary/10 p-4 rounded-full">
                    <PodcastIcon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold">One-Click Publishing</h3>
                <p className="text-sm text-muted-foreground">Export directly to podcasting platforms.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
