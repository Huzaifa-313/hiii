import { Button } from './ui/button';

export function Footer() {
  return (
    <footer className="border-t">
      <div className="container mx-auto py-6 px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <p className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} EditAI Express. All rights reserved.
        </p>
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
    </footer>
  );
}
