import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Filter } from "lucide-react";
import { useData } from "@/context/DataContext";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  STATUS_LABELS,
  WORK_TYPE_LABELS,
  type OrderStatus,
  type WorkType,
} from "@/types";

const ALL_STATUSES = Object.keys(STATUS_LABELS) as OrderStatus[];
const ALL_TYPES = Object.keys(WORK_TYPE_LABELS) as WorkType[];

const emptyForm = {
  doctor_id: "",
  patient_name: "",
  work_type: "corona" as WorkType,
  description: "",
  tooth_numbers: "",
  material: "",
  color_shade: "",
  status: "recibida" as OrderStatus,
  priority: "normal" as "normal" | "urgente",
  due_date: "",
  price: "",
  notes: "",
};

export function OrdersPage() {
  const { orders, doctors, addOrder, updateOrderStatus, loading } = useData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const doctorMap = useMemo(
    () => Object.fromEntries(doctors.map((d) => [d.id, d])),
    [doctors]
  );

  const activeDoctors = doctors.filter((d) => d.active);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        o.order_number.toLowerCase().includes(q) ||
        o.patient_name.toLowerCase().includes(q) ||
        (doctorMap[o.doctor_id]?.name ?? "").toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [orders, search, statusFilter, doctorMap]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.doctor_id || !form.patient_name) return;
    setSaving(true);
    addOrder({
      doctor_id: form.doctor_id,
      patient_name: form.patient_name,
      work_type: form.work_type,
      description: form.description || null,
      tooth_numbers: form.tooth_numbers || null,
      material: form.material || null,
      color_shade: form.color_shade || null,
      status: form.status,
      priority: form.priority,
      received_at: new Date().toISOString(),
      due_date: form.due_date || null,
      delivered_at: null,
      price: Number(form.price) || 0,
      notes: form.notes || null,
    });
    setForm(emptyForm);
    setShowForm(false);
    setSaving(false);
  };

  if (loading) {
    return <p className="text-muted-foreground">Cargando órdenes…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Órdenes de trabajo</h1>
          <p className="text-muted-foreground">Gestioná el flujo del laboratorio</p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          disabled={activeDoctors.length === 0}
          title={
            activeDoctors.length === 0
              ? "Primero agregá al menos un doctor"
              : undefined
          }
        >
          <Plus className="h-4 w-4" />
          Nueva orden
        </Button>
      </div>

      {activeDoctors.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-6 text-center text-sm text-muted-foreground">
            Para crear órdenes necesitás al menos un doctor.{" "}
            <Link to="/doctores" className="font-medium text-primary hover:underline">
              Ir a Doctores
            </Link>
          </CardContent>
        </Card>
      )}

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Nueva orden de trabajo</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleCreate}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <div className="space-y-2">
                <Label>Doctor / clínica *</Label>
                <Select
                  value={form.doctor_id}
                  onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
                  required
                >
                  <option value="">Seleccionar…</option>
                  {activeDoctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                      {d.clinic_name ? ` — ${d.clinic_name}` : ""}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Paciente *</Label>
                <Input
                  value={form.patient_name}
                  onChange={(e) => setForm({ ...form, patient_name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Tipo de trabajo</Label>
                <Select
                  value={form.work_type}
                  onChange={(e) =>
                    setForm({ ...form, work_type: e.target.value as WorkType })
                  }
                >
                  {ALL_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {WORK_TYPE_LABELS[t]}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Piezas / dientes</Label>
                <Input
                  value={form.tooth_numbers}
                  onChange={(e) => setForm({ ...form, tooth_numbers: e.target.value })}
                  placeholder="ej. 11, 12, 21"
                />
              </div>
              <div className="space-y-2">
                <Label>Material</Label>
                <Input
                  value={form.material}
                  onChange={(e) => setForm({ ...form, material: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Color / tono</Label>
                <Input
                  value={form.color_shade}
                  onChange={(e) => setForm({ ...form, color_shade: e.target.value })}
                  placeholder="ej. A2"
                />
              </div>
              <div className="space-y-2">
                <Label>Fecha de entrega</Label>
                <Input
                  type="date"
                  value={form.due_date}
                  onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Precio ($)</Label>
                <Input
                  type="number"
                  min="0"
                  step="1"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label>Prioridad</Label>
                <Select
                  value={form.priority}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      priority: e.target.value as "normal" | "urgente",
                    })
                  }
                >
                  <option value="normal">Normal</option>
                  <option value="urgente">Urgente</option>
                </Select>
              </div>
              <div className="space-y-2 sm:col-span-2 lg:col-span-3">
                <Label>Descripción / notas</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
                <Button type="submit" disabled={saving}>
                  {saving ? "Guardando…" : "Crear orden"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Buscar por nº, paciente o doctor…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-48"
          >
            <option value="all">Todos los estados</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {orders.length === 0
              ? "No hay órdenes. Creá la primera cuando tengas un doctor cargado."
              : "Ninguna orden coincide con el filtro."}
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-muted-foreground">
                <th className="px-4 py-3 font-medium">Nº</th>
                <th className="px-4 py-3 font-medium">Paciente</th>
                <th className="px-4 py-3 font-medium">Doctor</th>
                <th className="px-4 py-3 font-medium">Tipo</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Entrega</th>
                <th className="px-4 py-3 font-medium">Precio</th>
                <th className="px-4 py-3 font-medium">Cambiar estado</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">
                    {o.order_number}
                    {o.priority === "urgente" && (
                      <Badge variant="warning" className="ml-2">
                        Urgente
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3">{o.patient_name}</td>
                  <td className="px-4 py-3">{doctorMap[o.doctor_id]?.name ?? "—"}</td>
                  <td className="px-4 py-3">{WORK_TYPE_LABELS[o.work_type]}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {o.due_date ? formatDate(o.due_date) : "—"}
                  </td>
                  <td className="px-4 py-3">{formatCurrency(o.price)}</td>
                  <td className="px-4 py-3">
                    <Select
                      value={o.status}
                      onChange={(e) =>
                        updateOrderStatus(o.id, e.target.value as OrderStatus)
                      }
                      className="h-8 w-40 text-xs"
                    >
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </option>
                      ))}
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
