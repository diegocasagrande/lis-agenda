import { Instagram, Phone, Mail, MapPin } from "lucide-react";

const contactInfo = [
  {
    icon: Phone,
    label: "WhatsApp",
    value: "(11) 99999-9999",
    href: "https://wa.me/5511999999999",
  },
  {
    icon: Instagram,
    label: "Instagram",
    value: "@lisbeauty",
    href: "https://instagram.com/lisbeauty",
  },
  {
    icon: Mail,
    label: "E-mail",
    value: "contato@lisbeauty.com",
    href: "mailto:contato@lisbeauty.com",
  },
  {
    icon: MapPin,
    label: "Endereco",
    value: "Sao Paulo, SP",
    href: "#",
  },
];

export function ContactSection() {
  return (
    <section id="contato" className="bg-secondary/50 py-24 px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 text-center">
          <p className="mb-2 text-sm font-medium uppercase tracking-[0.3em] text-gold">
            Contato
          </p>
          <h2 className="font-serif text-4xl font-bold text-foreground md:text-5xl text-balance">
            Agende Seu Horario
          </h2>
          <div className="mx-auto mt-4 h-px w-16 bg-gold" />
          <p className="mx-auto mt-6 max-w-lg text-muted-foreground leading-relaxed">
            Entre em contato para agendar seu atendimento ou tirar suas duvidas.
            Estamos prontos para ajudar voce a realcar sua beleza.
          </p>
        </div>

        <div className="mx-auto grid max-w-3xl gap-6 sm:grid-cols-2">
          {contactInfo.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target={item.href.startsWith("http") ? "_blank" : undefined}
              rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="group flex items-center gap-4 rounded-lg border border-border/50 bg-card p-6 transition-all duration-300 hover:border-gold/40 hover:shadow-md"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-secondary">
                <item.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </p>
                <p className="text-sm font-medium text-foreground">{item.value}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
