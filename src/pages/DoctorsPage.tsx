import { useMemo, useState } from "react";
import { Plus, Search, Building2, Mail, Phone, Stethoscope } from "lucide-react";
import { useData } from "@/context/DataContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const emptyForm = {
  name: "",
  clinic_name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  notes: "",
};

export function DoctorsPage() {
  const { doctors, orders, addDoctor, updateDoctor, loading } = useData();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const orderCount = useMemo(() => {
    const map: Record<string, number> = {};
    orders.forEach((o) => {
      map[o.doctor_id] = (map[o.doctor_id] ?? 0) + 1;
    });
    return map;
  }, [orders]);

  const filtered = doctors.filter((d) => {
    const q = search.toLowerCase();
    return (
      !q ||
      d.name.toLowerCase().includes(q) ||
      (d.clinic_name ?? "").toLowerCase().includes(q) ||
      (d.city ?? "").toLowerCase().includes(q) ||
      (d.email ?? "").toLowerCase().includes(q)
    );
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addDoctor({
      name: form.name.trim(),
      clinic_name: form.clinic_name.trim() || null,
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      address: form.address.trim() || null,
      city: form.city.trim() || null,
      notes: form.notes.trim() || null,
      active: true,
    });
    setForm(emptyForm);
    setShowForm(false);
  };

  if (loading) {
    return <p className="text-muted-foreground">Cargando doctores…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Doctores</h1>
          <p className="text-muted-foreground">
            Dentistas y clínicas de los que recibís trabajos
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" />
          Nuevo doctor
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Alta de doctor</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Nombre del doctor *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  placeholder="Dr/a. …"
                />
              </div>
              <div className="space-y-2">
                <Label>Clínica</Label>
                <Input
                  value={form.clinic_name}
                  onChange={(e) => setForm({ ...form, clinic_name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Teléfono</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Dirección</Label>
                <Input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Ciudad</Label>
                <Input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Notas</Label>
                <Textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit">Guardar doctor</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Buscar por nombre, clínica o ciudad…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Stethoscope className="h-10 w-10 text-muted-foreground" />
            <div>
              <p className="font-medium">Todavía no hay doctores</p>
              <p className="text-sm text-muted-foreground">
                Agregá los dentistas de los que vas a recibir órdenes de trabajo.
              </p>
            </div>
            <Button onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4" />
              Agregar primer doctor
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((d) => (
            <Card key={d.id}>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{d.name}</p>
                    {d.clinic_name && (
                      <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Building2 className="h-3.5 w-3.5" />
                        {d.clinic_name}
                      </p>
                    )}
                  </div>
                  <Badge variant={d.active ? "success" : "secondary"}>
                    {d.active ? "Activo" : "Inactivo"}
                  </Badge>
                </div>
                {d.email && (
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Mail className="h-3.5 w-3.5" />
                    {d.email}
                  </p>
                )}
                {d.phone && (
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Phone className="h-3.5 w-3.5" />
                    {d.phone}
                  </p>
                )}
                <div className="flex items-center justify-between border-t pt-3 text-sm">
                  <span className="text-muted-foreground">
                    {orderCount[d.id] ?? 0} órdenes
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateDoctor(d.id, { active: !d.active })}
                  >
                    {d.active ? "Desactivar" : "Activar"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
