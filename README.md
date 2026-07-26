# LabDental v2

App de gestión de laboratorio dental (React + Vite).

## Qué cambia respecto a la versión anterior

- **Login que funciona en Vercel** sin depender de Supabase (cuentas locales en el navegador).
- **Al crear la cuenta** se piden los doctores de los que vas a recibir trabajos.
- **Menú Doctores** para agregar o desactivar doctores después.
- **Moneda en pesos uruguayos** (`$` / UYU). IVA por defecto 22%.
- **Sin datos de demo**: arrancás vacío (solo lo que cargues vos).

## Desarrollo local

```bash
cd app
npm install
npm run dev
```

## Deploy en Vercel

1. En el proyecto de Vercel, poné **Root Directory** = `app`.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Redeploy.

Los rewrites de SPA ya están en `vercel.json`.

## Notas

- Los datos viven en `localStorage` del navegador (por cuenta).
- Si limpiás el storage del browser, se pierden las cuentas de ese dispositivo.
- Para multi-dispositivo / backend real se puede volver a enganchar Supabase después.
