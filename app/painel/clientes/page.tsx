"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DeleteDialog } from "@/components/painel/delete-dialog";
import { Plus, Pencil, Trash2, Loader2, Users, Search } from "lucide-react";
import { formatPhone, formatCPF } from "@/lib/utils";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const MONTHS = [
  "Janeiro", "Fevereiro", "Marco", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

interface Client {
  _id: string;
  name: string;
  lastName: string;
  birthDay?: number;
  birthMonth?: number;
  instagram?: string;
  cpf?: string;
  email?: string;
  phone?: string;
}

export default function ClientesPage() {
  const [search, setSearch] = useState("");
  const { data: clients, mutate } = useSWR<Client[]>(
    `/api/clients${search ? `?search=${encodeURIComponent(search)}` : ""}`,
    fetcher
  );
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [deleting, setDeleting] = useState<Client | null>(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    lastName: "",
    birthDay: "",
    birthMonth: "",
    instagram: "",
    cpf: "",
    email: "",
    phone: "",
  });

  function updateForm(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function openCreate() {
    setEditing(null);
    setForm({ name: "", lastName: "", birthDay: "", birthMonth: "", instagram: "", cpf: "", email: "", phone: "" });
    setFormOpen(true);
  }

  function openEdit(c: Client) {
    setEditing(c);
    setForm({
      name: c.name,
      lastName: c.lastName,
      birthDay: c.birthDay ? String(c.birthDay) : "",
      birthMonth: c.birthMonth ? String(c.birthMonth) : "",
      instagram: c.instagram || "",
      cpf: c.cpf || "",
      email: c.email || "",
      phone: c.phone || "",
    });
    setFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const body = {
      ...form,
      birthDay: form.birthDay ? Number(form.birthDay) : undefined,
      birthMonth: form.birthMonth ? Number(form.birthMonth) : undefined,
    };

    try {
      if (editing) {
        const res = await fetch(`/api/clients/${editing._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error();
        toast.success("Cliente atualizado com sucesso");
      } else {
        const res = await fetch("/api/clients", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error();
        toast.success("Cliente cadastrado com sucesso");
      }
      mutate();
      setFormOpen(false);
    } catch {
      toast.error("Erro ao salvar cliente");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/clients/${deleting._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Cliente excluido com sucesso");
      mutate();
      setDeleteOpen(false);
      setDeleting(null);
    } catch {
      toast.error("Erro ao excluir cliente");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Clientes</h1>
          <p className="mt-1 text-sm text-muted-foreground">Gerencie sua base de clientes</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Cliente
        </Button>
      </div>

      <div className="mb-6 relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por nome, email ou telefone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {!clients ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : clients.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="mb-4 h-12 w-12 text-muted-foreground/50" />
            <p className="text-muted-foreground">
              {search ? "Nenhum cliente encontrado" : "Nenhum cliente cadastrado"}
            </p>
            {!search && (
              <Button onClick={openCreate} variant="outline" className="mt-4">
                Adicionar primeiro cliente
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Nome</th>
                <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground md:table-cell">Celular</th>
                <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">E-mail</th>
                <th className="hidden px-4 py-3 text-left font-medium text-muted-foreground lg:table-cell">Instagram</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Acoes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {clients.map((c) => (
                <tr key={c._id} className="bg-card hover:bg-accent/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-foreground">
                    {c.name} {c.lastName}
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                    {c.phone ? formatPhone(c.phone) : "-"}
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                    {c.email || "-"}
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell">
                    {c.instagram || "-"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(c)} aria-label="Editar">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => { setDeleting(c); setDeleteOpen(true); }}
                        aria-label="Excluir"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Form Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar Cliente" : "Novo Cliente"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Nome *</Label>
                <Input value={form.name} onChange={(e) => updateForm("name", e.target.value)} required />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Sobrenome *</Label>
                <Input value={form.lastName} onChange={(e) => updateForm("lastName", e.target.value)} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Dia Aniversario</Label>
                <Input type="number" min="1" max="31" value={form.birthDay} onChange={(e) => updateForm("birthDay", e.target.value)} placeholder="Dia" />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Mes Aniversario</Label>
                <Select value={form.birthMonth} onValueChange={(v) => updateForm("birthMonth", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecionar" />
                  </SelectTrigger>
                  <SelectContent>
                    {MONTHS.map((m, i) => (
                      <SelectItem key={i} value={String(i + 1)}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Instagram</Label>
              <Input value={form.instagram} onChange={(e) => updateForm("instagram", e.target.value)} placeholder="@usuario" />
            </div>
            <div className="flex flex-col gap-2">
              <Label>CPF</Label>
              <Input value={form.cpf} onChange={(e) => updateForm("cpf", e.target.value)} placeholder="000.000.000-00" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>E-mail</Label>
                <Input type="email" value={form.email} onChange={(e) => updateForm("email", e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Celular</Label>
                <Input value={form.phone} onChange={(e) => updateForm("phone", e.target.value)} placeholder="(00) 00000-0000" />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {editing ? "Salvar" : "Cadastrar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteDialog
        open={deleteOpen}
        onClose={() => { setDeleteOpen(false); setDeleting(null); }}
        onConfirm={handleDelete}
        loading={loading}
        title="Excluir Cliente"
        description={`Tem certeza que deseja excluir o cliente "${deleting?.name} ${deleting?.lastName}"?`}
      />
    </div>
  );
}
