import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  Doctor,
  Invoice,
  Material,
  OrderStatus,
  WorkOrder,
} from "@/types";
import { emptyLabData, getLabData, saveLabData } from "@/lib/storage";
import { uid } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

interface DataContextValue {
  doctors: Doctor[];
  orders: WorkOrder[];
  materials: Material[];
  invoices: Invoice[];
  loading: boolean;
  addDoctor: (doctor: Omit<Doctor, "id" | "created_at">) => void;
  updateDoctor: (id: string, patch: Partial<Doctor>) => void;
  removeDoctor: (id: string) => void;
  addOrder: (
    order: Omit<WorkOrder, "id" | "created_at" | "updated_at" | "order_number">
  ) => void;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  updateOrder: (id: string, patch: Partial<WorkOrder>) => void;
  addMaterial: (material: Omit<Material, "id" | "created_at">) => void;
  updateMaterial: (id: string, patch: Partial<Material>) => void;
  addInvoice: (
    invoice: Omit<Invoice, "id" | "created_at" | "invoice_number">
  ) => void;
  updateInvoice: (id: string, patch: Partial<Invoice>) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

function nextOrderNumber(orders: WorkOrder[]) {
  const year = new Date().getFullYear();
  const seq = orders.length + 1;
  return `OT-${year}-${String(seq).padStart(3, "0")}`;
}

function nextInvoiceNumber(invoices: Invoice[]) {
  const year = new Date().getFullYear();
  const seq = invoices.length + 1;
  return `FAC-${year}-${String(seq).padStart(3, "0")}`;
}

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const readyRef = useRef(false);

  useEffect(() => {
    readyRef.current = false;
    if (!user) {
      setDoctors([]);
      setOrders([]);
      setMaterials([]);
      setInvoices([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const data = getLabData(user.id) ?? emptyLabData();
    setDoctors(data.doctors);
    setOrders(data.orders);
    setMaterials(data.materials);
    setInvoices(data.invoices);
    setLoading(false);
    // permitir persistir después del hidrate
    queueMicrotask(() => {
      readyRef.current = true;
    });
  }, [user]);

  useEffect(() => {
    if (!user || !readyRef.current || loading) return;
    saveLabData(user.id, { doctors, orders, materials, invoices });
  }, [user, doctors, orders, materials, invoices, loading]);

  const addDoctor = useCallback((doctor: Omit<Doctor, "id" | "created_at">) => {
    const row: Doctor = {
      ...doctor,
      id: uid(),
      created_at: new Date().toISOString(),
    };
    setDoctors((prev) => [row, ...prev]);
  }, []);

  const updateDoctor = useCallback((id: string, patch: Partial<Doctor>) => {
    setDoctors((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  }, []);

  const removeDoctor = useCallback((id: string) => {
    setDoctors((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const addOrder = useCallback(
    (order: Omit<WorkOrder, "id" | "created_at" | "updated_at" | "order_number">) => {
      const now = new Date().toISOString();
      setOrders((prev) => {
        const row: WorkOrder = {
          ...order,
          id: uid(),
          order_number: nextOrderNumber(prev),
          created_at: now,
          updated_at: now,
        };
        return [row, ...prev];
      });
    },
    []
  );

  const updateOrderStatus = useCallback((id: string, status: OrderStatus) => {
    const delivered_at = status === "entregada" ? new Date().toISOString() : undefined;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              status,
              delivered_at: delivered_at ?? o.delivered_at,
              updated_at: new Date().toISOString(),
            }
          : o
      )
    );
  }, []);

  const updateOrder = useCallback((id: string, patch: Partial<WorkOrder>) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, ...patch, updated_at: new Date().toISOString() } : o
      )
    );
  }, []);

  const addMaterial = useCallback((material: Omit<Material, "id" | "created_at">) => {
    const row: Material = {
      ...material,
      id: uid(),
      created_at: new Date().toISOString(),
    };
    setMaterials((prev) => [row, ...prev]);
  }, []);

  const updateMaterial = useCallback((id: string, patch: Partial<Material>) => {
    setMaterials((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }, []);

  const addInvoice = useCallback(
    (invoice: Omit<Invoice, "id" | "created_at" | "invoice_number">) => {
      setInvoices((prev) => {
        const row: Invoice = {
          ...invoice,
          id: uid(),
          invoice_number: nextInvoiceNumber(prev),
          created_at: new Date().toISOString(),
        };
        return [row, ...prev];
      });
    },
    []
  );

  const updateInvoice = useCallback((id: string, patch: Partial<Invoice>) => {
    setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }, []);

  const value = useMemo(
    () => ({
      doctors,
      orders,
      materials,
      invoices,
      loading,
      addDoctor,
      updateDoctor,
      removeDoctor,
      addOrder,
      updateOrderStatus,
      updateOrder,
      addMaterial,
      updateMaterial,
      addInvoice,
      updateInvoice,
    }),
    [
      doctors,
      orders,
      materials,
      invoices,
      loading,
      addDoctor,
      updateDoctor,
      removeDoctor,
      addOrder,
      updateOrderStatus,
      updateOrder,
      addMaterial,
      updateMaterial,
      addInvoice,
      updateInvoice,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData debe usarse dentro de DataProvider");
  return ctx;
}
