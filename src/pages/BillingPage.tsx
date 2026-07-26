import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { useData } from "@/context/DataContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  DEFAULT_TAX_RATE,
  INVOICE_STATUS_LABELS,
  type InvoiceStatus,
} from "@/types";

const STATUS_VARIANT: Record<
  InvoiceStatus,
  "default" | "secondary" | "success" | "warning" | "destructive" | "outline"
> = {
  borrador: "secondary",
  emitida: "default",
  pagada: "success",
  vencida: "destructive",
  anulada: "outline",
};

const emptyForm = {
  doctor_id: "",
  status: "borrador" as InvoiceStatus,
  issue_date: new Date().toISOString().slice(0, 10),
  due_date: "",
  subtotal: "",
  tax_rate: String(DEFAULT_TAX_RATE),
  notes: "",
};

export function BillingPage() {
  const { invoices, doctors, addInvoice, updateInvoice, loading } = useData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const doctorMap = useMemo(
    () => Object.fromEntries(doctors.map((d) => [d.id, d])),
    [doctors]
  );

  const activeDoctors = doctors.filter((d) => d.active);

  const filtered = invoices.filter((inv) => {
    const q = search.toLowerCase();
    const doctorName = doctorMap[inv.doctor_id]?.name ?? "";
    const matchSearch =
      !q ||
      inv.invoice_number.toLowerCase().includes(q) ||
      doctorName.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || inv.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totals = useMemo(() => {
    const pagado = invoices
      .filter((i) => i.status === "pagada")
      .reduce((s, i) => s + i.total, 0);
    const pendiente = invoices
      .filter((i) => ["emitida", "vencida"].includes(i.status))
      .reduce((s, i) => s + i.total, 0);
    return { pagado, pendiente };
  }, [invoices]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.doctor_id) return;
    const subtotal = Number(form.subtotal) || 0;
    const tax_rate = Number(form.tax_rate) || DEFAULT_TAX_RATE;
    const tax_amount = Math.round(subtotal * (tax_rate / 100) * 100) / 100;
    const total = Math.round((subtotal + tax_amount) * 100) / 100;

    addInvoice({
      doctor_id: form.doctor_id,
      status: form.status,
      issue_date: form.issue_date,
      due_date: form.due_date || null,
      subtotal,
      tax_rate,
      tax_amount,
      total,
      notes: form.notes || null,
      paid_at: form.status === "pagada" ? new Date().toISOString() : null,
    });
    setForm({ ...emptyForm, issue_date: new Date().toISOString().slice(0, 10) });
    setShowForm(false);
  };

  if (loading) {
    return <p className="text-muted-foreground">Cargando facturación…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Facturación</h1>
          <p className="text-muted-foreground">Montos en pesos uruguayos ($)</p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          disabled={activeDoctors.length === 0}
        >
          <Plus className="h-4 w-4" />
          Nueva factura
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Cobrado</p>
            <p className="text-2xl font-bold text-emerald-700">
              {formatCurrency(totals.pagado)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Por cobrar</p>
            <p className="text-2xl font-bold text-amber-700">
              {formatCurrency(totals.pendiente)}
            </p>
          </CardContent>
        </Card>
      </div>

      {activeDoctors.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-6 text-center text-sm text-muted-foreground">
            Para facturar necesitás doctores cargados.{" "}
            <Link to="/doctores" className="font-medium text-primary hover:underline">
              Ir a Doctores
            </Link>
          </CardContent>
        </Card>
      )}

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Nueva factura</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <Label>Doctor *</Label>
                <Select
                  value={form.doctor_id}
                  onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
                  required
                >
                  <option value="">Seleccionar…</option>
                  {activeDoctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Estado</Label>
                <Select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as InvoiceStatus })
                  }
                >
                  {(Object.keys(INVOICE_STATUS_LABELS) as InvoiceStatus[]).map((s) => (
                    <option key={s} value={s}>
                      {INVOICE_STATUS_LABELS[s]}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Fecha emisión</Label>
                <Input
                  type="date"
                  value={form.issue_date}
                  onChange={(e) => setForm({ ...form, issue_date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Vencimiento</Label>
                <Input
                  type="date"
                  value={form.due_date}
                  onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Subtotal ($)</Label>
                <Input
                  type="number"
                  min="0"
                  step="1"
                  value={form.subtotal}
                  onChange={(e) => setForm({ ...form, subtotal: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>IVA (%)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.tax_rate}
                  onChange={(e) => setForm({ ...form, tax_rate: e.target.value })}
                />
              </div>
              <div className="space-y-2 sm:col-span-2 lg:col-span-3">
                <Label>Notas</Label>
                <Textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
                <Button type="submit">Crear factura</Button>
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
            placeholder="Buscar factura o doctor…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-48"
        >
          <option value="all">Todos los estados</option>
          {(Object.keys(INVOICE_STATUS_LABELS) as InvoiceStatus[]).map((s) => (
            <option key={s} value={s}>
              {INVOICE_STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {invoices.length === 0
              ? "No hay facturas todavía."
              : "Ninguna factura coincide con el filtro."}
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-muted-foreground">
                <th className="px-4 py-3 font-medium">Nº</th>
                <th className="px-4 py-3 font-medium">Doctor</th>
                <th className="px-4 py-3 font-medium">Emisión</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv) => (
                <tr key={inv.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{inv.invoice_number}</td>
                  <td className="px-4 py-3">
                    {doctorMap[inv.doctor_id]?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(inv.issue_date)}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    {formatCurrency(inv.total)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_VARIANT[inv.status]}>
                      {INVOICE_STATUS_LABELS[inv.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {inv.status !== "pagada" && inv.status !== "anulada" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateInvoice(inv.id, {
                            status: "pagada",
                            paid_at: new Date().toISOString(),
                          })
                        }
                      >
                        Marcar pagada
                      </Button>
                    )}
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
