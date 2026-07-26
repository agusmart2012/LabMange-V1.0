import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useData } from "@/context/DataContext";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import {
  CircleDollarSign,
  ClipboardList,
  Stethoscope,
  TrendingUp,
} from "lucide-react";
import { WORK_TYPE_LABELS, type WorkType } from "@/types";

export function ReportsPage() {
  const { orders, invoices, doctors, loading } = useData();

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const delivered = orders.filter((o) => o.status === "entregada").length;
    const deliveryRate =
      totalOrders === 0 ? 0 : Math.round((delivered / totalOrders) * 100);
    const billed = invoices
      .filter((i) => i.status !== "anulada" && i.status !== "borrador")
      .reduce((s, i) => s + i.total, 0);
    const paid = invoices
      .filter((i) => i.status === "pagada")
      .reduce((s, i) => s + i.total, 0);

    const byDoctor = doctors
      .map((d) => ({
        name: d.name.split(" ").slice(0, 2).join(" "),
        ordenes: orders.filter((o) => o.doctor_id === d.id).length,
        facturado: invoices
          .filter((i) => i.doctor_id === d.id && i.status !== "anulada")
          .reduce((s, i) => s + i.total, 0),
      }))
      .filter((d) => d.ordenes > 0 || d.facturado > 0)
      .sort((a, b) => b.ordenes - a.ordenes)
      .slice(0, 8);

    const byType = (Object.keys(WORK_TYPE_LABELS) as WorkType[])
      .map((type) => ({
        name: WORK_TYPE_LABELS[type],
        cantidad: orders.filter((o) => o.work_type === type).length,
        ingresos: orders
          .filter((o) => o.work_type === type)
          .reduce((s, o) => s + o.price, 0),
      }))
      .filter((d) => d.cantidad > 0);

    return {
      totalOrders,
      deliveryRate,
      billed,
      paid,
      byDoctor,
      byType,
      doctorsCount: doctors.filter((d) => d.active).length,
    };
  }, [orders, invoices, doctors]);

  if (loading) {
    return <p className="text-muted-foreground">Cargando reportes…</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reportes</h1>
        <p className="text-muted-foreground">Indicadores del laboratorio (en pesos)</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total órdenes" value={stats.totalOrders} icon={ClipboardList} />
        <StatCard
          title="Tasa de entrega"
          value={`${stats.deliveryRate}%`}
          subtitle={`${stats.doctorsCount} doctores activos`}
          icon={TrendingUp}
        />
        <StatCard
          title="Facturado"
          value={formatCurrency(stats.billed)}
          icon={CircleDollarSign}
        />
        <StatCard
          title="Cobrado"
          value={formatCurrency(stats.paid)}
          icon={Stethoscope}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Órdenes por doctor</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {stats.byDoctor.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin datos todavía</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.byDoctor} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="ordenes" fill="hsl(199 89% 38%)" name="Órdenes" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ingresos por tipo ($)</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {stats.byType.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin datos todavía</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.byType}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Legend />
                  <Bar
                    dataKey="ingresos"
                    fill="hsl(160 60% 40%)"
                    name="Ingresos ($)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
