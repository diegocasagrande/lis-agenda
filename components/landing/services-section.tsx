import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Eye, Heart } from "lucide-react";

const services = [
  {
    icon: Eye,
    title: "Design de Sobrancelhas",
    description:
      "Modelagem personalizada que respeita o formato do seu rosto, realcando seus tracos com harmonia e naturalidade.",
    price: "A partir de R$ 50",
  },
  {
    icon: Sparkles,
    title: "Micropigmentacao de Sobrancelhas",
    description:
      "Tecnica fio a fio que proporciona sobrancelhas naturais e definidas. Resultado que dura ate 18 meses.",
    price: "A partir de R$ 350",
  },
  {
    icon: Heart,
    title: "Micropigmentacao de Labios",
    description:
      "Contorno e preenchimento labial com cor natural e duradoura. Labios mais definidos e com aparencia saudavel.",
    price: "A partir de R$ 400",
  },
];

export function ServicesSection() {
  return (
    <section id="servicos" className="py-24 px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 text-center">
          <p className="mb-2 text-sm font-medium uppercase tracking-[0.3em] text-gold">
            Nossos Servicos
          </p>
          <h2 className="font-serif text-4xl font-bold text-foreground md:text-5xl text-balance">
            Tratamentos Especializados
          </h2>
          <div className="mx-auto mt-4 h-px w-16 bg-gold" />
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {services.map((service) => (
            <Card
              key={service.title}
              className="group border-border/50 transition-all duration-300 hover:border-gold/40 hover:shadow-lg"
            >
              <CardHeader className="pb-4">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-secondary">
                  <service.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="font-serif text-xl text-foreground">
                  {service.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                  {service.description}
                </p>
                <p className="text-sm font-semibold text-gold">{service.price}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
