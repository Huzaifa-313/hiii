
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { ThemeToggle } from './theme-toggle';

export function Header() {
  return (
    <header className="border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
      <div className="container mx-auto px-4 flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg font-headline">EditAI Express</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link
            href="/"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Home
          </Link>
          <Link
            href="/editor"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Editor
          </Link>
           <Link
            href="/live"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Live
          </Link>
           <Link
            href="/podcast"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Podcast
          </Link>
          <Link
            href="/pricing"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Pricing
          </Link>
           <Link
            href="/marketplace"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Marketplace
          </Link>
          <Link
            href="/referral"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Referral
          </Link>
           <Link
            href="/admin"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Admin
          </Link>
          <Link
            href="/account"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Account
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Button asChild>
            <Link href="/editor">Get Started</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
