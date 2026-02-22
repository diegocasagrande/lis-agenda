import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-beauty.jpg"
          alt="Lis Beauty - Design de Sobrancelhas"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/50 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-24">
        <div className="max-w-xl">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.3em] text-gold">
            Especialista em Sobrancelhas
          </p>
          <h1 className="mb-6 font-serif text-5xl font-bold leading-tight text-primary-foreground md:text-6xl lg:text-7xl text-balance">
            Realce Sua Beleza Natural
          </h1>
          <p className="mb-8 text-lg leading-relaxed text-primary-foreground/80 text-pretty">
            Design de sobrancelhas e micropigmentacao com tecnicas exclusivas
            para valorizar seus tracos unicos. Resultado natural e duradouro.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button variant="gold" size="lg" asChild>
              <a href="#servicos">Conhecer Servicos</a>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              asChild
            >
              <a href="#contato">Entrar em Contato</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
