import { Sidebar } from "@/components/painel/sidebar";

export default function PainelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:pl-64">
        <div className="px-4 py-8 pt-16 lg:px-8 lg:pt-8">{children}</div>
      </main>
    </div>
  );
}
