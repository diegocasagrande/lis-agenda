import Link from "next/link";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="absolute top-0 z-20 w-full">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-serif text-2xl font-bold text-primary-foreground">
            Lis Beauty
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <a
            href="#servicos"
            className="text-sm font-medium text-primary-foreground/80 transition-colors hover:text-primary-foreground"
          >
            Servicos
          </a>
          <a
            href="#contato"
            className="text-sm font-medium text-primary-foreground/80 transition-colors hover:text-primary-foreground"
          >
            Contato
          </a>
          <Button variant="gold" size="sm" asChild>
            <Link href="/login">
              <LogIn className="mr-1 h-4 w-4" />
              Acessar Sistema
            </Link>
          </Button>
        </nav>

        <Button variant="gold" size="sm" className="md:hidden" asChild>
          <Link href="/login">
            <LogIn className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </header>
  );
}
