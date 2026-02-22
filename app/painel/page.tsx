"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { format, addDays, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Calendar,
  Clock,
  User,
  Scissors,
  Pencil,
  Trash2,
  UserCheck,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface PopulatedRef {
  _id: string;
  name: string;
  lastName?: string;
  price?: number;
  durationMinutes?: number;
}

interface Appointment {
  _id: string;
  client: PopulatedRef;
  service: PopulatedRef;
  collaborator: PopulatedRef;
  date: string;
  startTime: string;
  endTime: string;
  notes?: string;
  status: "scheduled" | "completed" | "cancelled";
}

const STATUS_MAP: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "gold" }> = {
  scheduled: { label: "Agendado", variant: "default" },
  completed: { label: "Concluido", variant: "gold" },
  cancelled: { label: "Cancelado", variant: "destructive" },
};

export default function AgendaPage() {
  const [selectedDate, setSelectedDate] = useState(
    format(new Date(), "yyyy-MM-dd")
  );

  const { data: appointments, mutate } = useSWR<Appointment[]>(
    `/api/appointments?date=${selectedDate}`,
    fetcher
  );
  const { data: clients } = useSWR<PopulatedRef[]>("/api/clients", fetcher);
  const { data: services } = useSWR<(PopulatedRef & { durationMinutes: number })[]>("/api/services", fetcher);
  const { data: collaborators } = useSWR<PopulatedRef[]>("/api/collaborators", fetcher);

  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [deleting, setDeleting] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    client: "",
    service: "",
    collaborator: "",
    date: "",
    startTime: "",
    endTime: "",
    notes: "",
    status: "scheduled",
  });

  function updateForm(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  const formattedDate = useMemo(() => {
    const d = new Date(selectedDate + "T12:00:00");
    return format(d, "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  }, [selectedDate]);

  function goToDate(offset: number) {
    const current = new Date(selectedDate + "T12:00:00");
    const next = offset > 0 ? addDays(current, offset) : subDays(current, Math.abs(offset));
    setSelectedDate(format(next, "yyyy-MM-dd"));
  }

  function openCreate() {
    setEditing(null);
    setForm({
      client: "",
      service: "",
      collaborator: "",
      date: selectedDate,
      startTime: "",
      endTime: "",
      notes: "",
      status: "scheduled",
    });
    setFormOpen(true);
  }

  function openEdit(a: Appointment) {
    setEditing(a);
    setForm({
      client: a.client._id,
      service: a.service._id,
      collaborator: a.collaborator._id,
      date: selectedDate,
      startTime: a.startTime,
      endTime: a.endTime,
      notes: a.notes || "",
      status: a.status,
    });
    setFormOpen(true);
  }

  // Auto-calculate end time based on service duration
  function handleServiceChange(serviceId: string) {
    updateForm("service", serviceId);
    if (form.startTime && services) {
      const svc = services.find((s) => s._id === serviceId);
      if (svc) {
        const [h, m] = form.startTime.split(":").map(Number);
        const totalMin = h * 60 + m + svc.durationMinutes;
        const endH = Math.floor(totalMin / 60)
          .toString()
          .padStart(2, "0");
        const endM = (totalMin % 60).toString().padStart(2, "0");
        updateForm("endTime", `${endH}:${endM}`);
      }
    }
  }

  function handleStartTimeChange(time: string) {
    updateForm("startTime", time);
    if (form.service && services) {
      const svc = services.find((s) => s._id === form.service);
      if (svc) {
        const [h, m] = time.split(":").map(Number);
        const totalMin = h * 60 + m + svc.durationMinutes;
        const endH = Math.floor(totalMin / 60)
          .toString()
          .padStart(2, "0");
        const endM = (totalMin % 60).toString().padStart(2, "0");
        updateForm("endTime", `${endH}:${endM}`);
      }
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      if (editing) {
        const res = await fetch(`/api/appointments/${editing._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error();
        toast.success("Agendamento atualizado");
      } else {
        const res = await fetch("/api/appointments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error();
        toast.success("Agendamento criado");
      }
      mutate();
      setFormOpen(false);
    } catch {
      toast.error("Erro ao salvar agendamento");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/appointments/${deleting._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Agendamento excluido");
      mutate();
      setDeleteOpen(false);
      setDeleting(null);
    } catch {
      toast.error("Erro ao excluir agendamento");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Agenda</h1>
          <p className="mt-1 text-sm capitalize text-muted-foreground">{formattedDate}</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Agendamento
        </Button>
      </div>

      {/* Date Navigation */}
      <div className="mb-6 flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => goToDate(-1)} aria-label="Dia anterior">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="w-auto"
        />
        <Button variant="outline" size="icon" onClick={() => goToDate(1)} aria-label="Proximo dia">
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setSelectedDate(format(new Date(), "yyyy-MM-dd"))}
        >
          Hoje
        </Button>
      </div>

      {/* Appointments List */}
      {!appointments ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : appointments.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Calendar className="mb-4 h-12 w-12 text-muted-foreground/50" />
            <p className="text-muted-foreground">Nenhum agendamento para este dia</p>
            <Button onClick={openCreate} variant="outline" className="mt-4">
              Agendar atendimento
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {appointments.map((a) => {
            const status = STATUS_MAP[a.status] || STATUS_MAP.scheduled;
            return (
              <Card key={a._id} className="group transition-all hover:shadow-md">
                <CardContent className="flex items-center gap-4 p-4">
                  {/* Time */}
                  <div className="flex shrink-0 flex-col items-center rounded-lg bg-secondary px-3 py-2">
                    <Clock className="mb-1 h-4 w-4 text-primary" />
                    <span className="text-sm font-bold text-foreground">{a.startTime}</span>
                    <span className="text-xs text-muted-foreground">{a.endTime}</span>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <User className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-sm font-medium text-foreground truncate">
                        {a.client?.name} {a.client?.lastName}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Scissors className="h-3 w-3" />
                        {a.service?.name}
                      </span>
                      <span className="flex items-center gap-1">
                        <UserCheck className="h-3 w-3" />
                        {a.collaborator?.name} {a.collaborator?.lastName}
                      </span>
                      {a.service?.price != null && (
                        <span className="font-medium text-gold">{formatCurrency(a.service.price)}</span>
                      )}
                    </div>
                    {a.notes && (
                      <p className="mt-1 text-xs text-muted-foreground italic truncate">{a.notes}</p>
                    )}
                  </div>

                  {/* Status + Actions */}
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge variant={status.variant}>{status.label}</Badge>
                    <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(a)} aria-label="Editar">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => { setDeleting(a); setDeleteOpen(true); }}
                        aria-label="Excluir"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Form Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar Agendamento" : "Novo Agendamento"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label>Cliente *</Label>
              <Select value={form.client} onValueChange={(v) => updateForm("client", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clients?.map((c) => (
                    <SelectItem key={c._id} value={c._id}>
                      {c.name} {c.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Servico *</Label>
              <Select value={form.service} onValueChange={handleServiceChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar servico" />
                </SelectTrigger>
                <SelectContent>
                  {services?.map((s) => (
                    <SelectItem key={s._id} value={s._id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Colaborador *</Label>
              <Select value={form.collaborator} onValueChange={(v) => updateForm("collaborator", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar colaborador" />
                </SelectTrigger>
                <SelectContent>
                  {collaborators?.map((c) => (
                    <SelectItem key={c._id} value={c._id}>
                      {c.name} {c.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Data *</Label>
              <Input
                type="date"
                value={form.date}
                onChange={(e) => updateForm("date", e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Inicio *</Label>
                <Input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => handleStartTimeChange(e.target.value)}
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Termino *</Label>
                <Input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => updateForm("endTime", e.target.value)}
                  required
                />
              </div>
            </div>

            {editing && (
              <div className="flex flex-col gap-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => updateForm("status", v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Agendado</SelectItem>
                    <SelectItem value="completed">Concluido</SelectItem>
                    <SelectItem value="cancelled">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <Label>Observacoes</Label>
              <Input
                value={form.notes}
                onChange={(e) => updateForm("notes", e.target.value)}
                placeholder="Anotacoes sobre o atendimento..."
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {editing ? "Salvar" : "Agendar"}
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
        title="Excluir Agendamento"
        description="Tem certeza que deseja excluir este agendamento? Esta acao nao pode ser desfeita."
      />
    </div>
  );
}
