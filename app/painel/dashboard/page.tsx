"use client";

import { useState, useMemo } from "react";
import useSWR from "swr";
import { format, startOfMonth, endOfMonth, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarDays, TrendingUp, Users, DollarSign, Loader2 } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const CHART_COLORS = [
  "hsl(340, 65%, 55%)",
  "hsl(38, 70%, 50%)",
  "hsl(340, 45%, 70%)",
  "hsl(38, 50%, 65%)",
  "hsl(340, 30%, 80%)",
];

interface DashboardData {
  total: number;
  byStatus: Record<string, number>;
  byDay: { date: string; count: number }[];
  byCollaborator: { name: string; count: number }[];
  revenue: number;
  collaborators: { _id: string; name: string }[];
}

export default function DashboardPage() {
  const today = new Date();
  const [period, setPeriod] = useState<"day" | "month" | "custom">("month");
  const [customStart, setCustomStart] = useState(format(startOfMonth(today), "yyyy-MM-dd"));
  const [customEnd, setCustomEnd] = useState(format(endOfMonth(today), "yyyy-MM-dd"));
  const [collaborator, setCollaborator] = useState("all");

  const { startDate, endDate } = useMemo(() => {
    if (period === "day") {
      const d = format(today, "yyyy-MM-dd");
      return { startDate: d, endDate: d };
    }
    if (period === "month") {
      return {
        startDate: format(startOfMonth(today), "yyyy-MM-dd"),
        endDate: format(endOfMonth(today), "yyyy-MM-dd"),
      };
    }
    return { startDate: customStart, endDate: customEnd };
  }, [period, customStart, customEnd]);

  const apiUrl = `/api/dashboard?startDate=${startDate}&endDate=${endDate}&collaborator=${collaborator}`;
  const { data, isLoading } = useSWR<DashboardData>(apiUrl, fetcher);

  const barChartData = useMemo(() => {
    if (!data?.byDay) return [];
    return data.byDay.map((d) => ({
      date: format(new Date(d.date + "T12:00:00"), "dd/MM", { locale: ptBR }),
      atendimentos: d.count,
    }));
  }, [data]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Visao geral dos atendimentos
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8 flex flex-col gap-4 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <Label className="text-xs text-muted-foreground">Periodo</Label>
          <Tabs value={period} onValueChange={(v) => setPeriod(v as "day" | "month" | "custom")}>
            <TabsList>
              <TabsTrigger value="day">Hoje</TabsTrigger>
              <TabsTrigger value="month">Este Mes</TabsTrigger>
              <TabsTrigger value="custom">Personalizado</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {period === "custom" && (
          <>
            <div className="flex flex-col gap-2">
              <Label className="text-xs text-muted-foreground">Inicio</Label>
              <Input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-xs text-muted-foreground">Fim</Label>
              <Input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
              />
            </div>
          </>
        )}

        <div className="flex flex-col gap-2">
          <Label className="text-xs text-muted-foreground">Colaborador</Label>
          <Select value={collaborator} onValueChange={setCollaborator}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {data?.collaborators?.map((c) => (
                <SelectItem key={c._id} value={c._id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : data ? (
        <>
          {/* Stats Cards */}
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total de Atendimentos
                </CardTitle>
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{data.total}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Receita Estimada
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gold">
                  {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(data.revenue)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Agendados
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">
                  {data.byStatus?.scheduled || 0}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Concluidos
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">
                  {data.byStatus?.completed || 0}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Bar Chart - By Day */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-foreground">Atendimentos por Dia</CardTitle>
              </CardHeader>
              <CardContent>
                {barChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={barChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(340, 20%, 88%)" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12, fill: "hsl(340, 10%, 45%)" }}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 12, fill: "hsl(340, 10%, 45%)" }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(0, 0%, 100%)",
                          border: "1px solid hsl(340, 20%, 88%)",
                          borderRadius: "8px",
                        }}
                      />
                      <Bar
                        dataKey="atendimentos"
                        fill="hsl(340, 65%, 55%)"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                    Nenhum dado para o periodo selecionado
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Pie Chart - By Collaborator */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-foreground">
                  Atendimentos por Colaborador
                </CardTitle>
              </CardHeader>
              <CardContent>
                {data.byCollaborator.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={data.byCollaborator}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        dataKey="count"
                        nameKey="name"
                        label={({ name, count }) => `${name}: ${count}`}
                        labelLine={false}
                      >
                        {data.byCollaborator.map((_entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                    Nenhum dado para o periodo selecionado
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
