import { useState } from "react";
import { Plus, Search, Package } from "lucide-react";
import { useData } from "@/context/DataContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { MATERIAL_CATEGORY_LABELS, type MaterialCategory } from "@/types";

const emptyForm = {
  name: "",
  sku: "",
  category: "otro" as MaterialCategory,
  unit: "ud",
  stock_qty: "",
  min_stock: "",
  unit_cost: "",
  supplier: "",
  notes: "",
};

export function InventoryPage() {
  const { materials, addMaterial, updateMaterial, loading } = useData();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const filtered = materials.filter((m) => {
    const q = search.toLowerCase();
    return (
      !q ||
      m.name.toLowerCase().includes(q) ||
      (m.sku ?? "").toLowerCase().includes(q) ||
      (m.supplier ?? "").toLowerCase().includes(q)
    );
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addMaterial({
      name: form.name.trim(),
      sku: form.sku.trim() || null,
      category: form.category,
      unit: form.unit || "ud",
      stock_qty: Number(form.stock_qty) || 0,
      min_stock: Number(form.min_stock) || 0,
      unit_cost: Number(form.unit_cost) || 0,
      supplier: form.supplier.trim() || null,
      notes: form.notes.trim() || null,
      active: true,
    });
    setForm(emptyForm);
    setShowForm(false);
  };

  if (loading) {
    return <p className="text-muted-foreground">Cargando inventario…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventario</h1>
          <p className="text-muted-foreground">Materiales y consumibles del lab</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" />
          Nuevo material
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Alta de material</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <Label>Nombre *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>SKU</Label>
                <Input
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Categoría</Label>
                <Select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as MaterialCategory })
                  }
                >
                  {(Object.keys(MATERIAL_CATEGORY_LABELS) as MaterialCategory[]).map(
                    (c) => (
                      <option key={c} value={c}>
                        {MATERIAL_CATEGORY_LABELS[c]}
                      </option>
                    )
                  )}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Unidad</Label>
                <Input
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  placeholder="ud, g, ml, kg…"
                />
              </div>
              <div className="space-y-2">
                <Label>Stock actual</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.stock_qty}
                  onChange={(e) => setForm({ ...form, stock_qty: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Stock mínimo</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.min_stock}
                  onChange={(e) => setForm({ ...form, min_stock: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Costo unitario ($)</Label>
                <Input
                  type="number"
                  min="0"
                  step="1"
                  value={form.unit_cost}
                  onChange={(e) => setForm({ ...form, unit_cost: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Proveedor</Label>
                <Input
                  value={form.supplier}
                  onChange={(e) => setForm({ ...form, supplier: e.target.value })}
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
                <Button type="submit">Guardar</Button>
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
          placeholder="Buscar material…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Package className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {materials.length === 0
                ? "Inventario vacío. Cargá tus materiales cuando quieras."
                : "Ningún material coincide con la búsqueda."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-muted-foreground">
                <th className="px-4 py-3 font-medium">Material</th>
                <th className="px-4 py-3 font-medium">Categoría</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Costo</th>
                <th className="px-4 py-3 font-medium">Proveedor</th>
                <th className="px-4 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => {
                const low = m.stock_qty <= m.min_stock;
                return (
                  <tr key={m.id} className="border-b last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium">{m.name}</p>
                      <p className="text-xs text-muted-foreground">{m.sku ?? "—"}</p>
                    </td>
                    <td className="px-4 py-3">
                      {MATERIAL_CATEGORY_LABELS[m.category]}
                    </td>
                    <td
                      className={`px-4 py-3 font-semibold ${low ? "text-amber-700" : ""}`}
                    >
                      {m.stock_qty} {m.unit}
                      {low && (
                        <Badge variant="warning" className="ml-2">
                          Bajo
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">{formatCurrency(m.unit_cost)}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {m.supplier ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateMaterial(m.id, { active: !m.active })}
                      >
                        {m.active ? "Activo" : "Inactivo"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
