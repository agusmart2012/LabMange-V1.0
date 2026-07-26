import { useState } from "react";
import { Navigate } from "react-router-dom";
import { FlaskConical, Plus, Trash2, ArrowLeft, ArrowRight, Stethoscope } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Mode = "login" | "register";

interface DoctorDraft {
  name: string;
  clinic_name: string;
  email: string;
  phone: string;
}

const emptyDoctor = (): DoctorDraft => ({
  name: "",
  clinic_name: "",
  email: "",
  phone: "",
});

export function LoginPage() {
  const { user, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [labName, setLabName] = useState("");
  const [doctors, setDoctors] = useState<DoctorDraft[]>([emptyDoctor()]);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const resetToLogin = () => {
    setMode("login");
    setStep(1);
    setError("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await signIn(email, password);
    setLoading(false);
    if (result.error) setError(result.error);
  };

  const goToDoctorsStep = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!fullName.trim() || !email.trim() || password.length < 6) {
      setError("Completá nombre, email y contraseña (mín. 6 caracteres)");
      return;
    }
    setStep(2);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await signUp({
      email,
      password,
      fullName,
      labName,
      doctors: doctors
        .filter((d) => d.name.trim())
        .map((d) => ({
          name: d.name,
          clinic_name: d.clinic_name || undefined,
          email: d.email || undefined,
          phone: d.phone || undefined,
        })),
    });
    setLoading(false);
    if (result.error) setError(result.error);
  };

  const updateDoctor = (index: number, patch: Partial<DoctorDraft>) => {
    setDoctors((prev) => prev.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  };

  const removeDoctor = (index: number) => {
    setDoctors((prev) => (prev.length <= 1 ? [emptyDoctor()] : prev.filter((_, i) => i !== index)));
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 via-background to-cyan-50 p-4">
      <Card className="w-full max-w-lg shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
            <FlaskConical className="h-7 w-7" />
          </div>
          <CardTitle className="text-2xl">LabDental</CardTitle>
          <CardDescription>
            {mode === "login"
              ? "Iniciar sesión"
              : step === 1
                ? "Crear cuenta — paso 1 de 2"
                : "Doctores que te envían trabajos — paso 2 de 2"}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {mode === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="vos@laboratorio.com"
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>

              {error && (
                <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Entrando…" : "Iniciar sesión"}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                ¿No tenés cuenta?{" "}
                <button
                  type="button"
                  className="font-medium text-primary hover:underline"
                  onClick={() => {
                    setMode("register");
                    setStep(1);
                    setError("");
                  }}
                >
                  Crear cuenta
                </button>
              </p>
            </form>
          )}

          {mode === "register" && step === 1 && (
            <form onSubmit={goToDoctorsStep} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Tu nombre *</Label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="Nombre y apellido"
                  autoComplete="name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="labName">Nombre del laboratorio</Label>
                <Input
                  id="labName"
                  value={labName}
                  onChange={(e) => setLabName(e.target.value)}
                  placeholder="ej. Lab Dental del Sur"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-email">Email *</Label>
                <Input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="vos@laboratorio.com"
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-password">Contraseña *</Label>
                <Input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Mínimo 6 caracteres"
                  autoComplete="new-password"
                />
              </div>

              {error && (
                <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full">
                Siguiente: cargar doctores
                <ArrowRight className="h-4 w-4" />
              </Button>

              <button
                type="button"
                className="flex w-full items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
                onClick={resetToLogin}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Ya tengo cuenta
              </button>
            </form>
          )}

          {mode === "register" && step === 2 && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="rounded-lg border border-dashed bg-muted/40 p-3 text-sm text-muted-foreground">
                <div className="mb-1 flex items-center gap-2 font-medium text-foreground">
                  <Stethoscope className="h-4 w-4 text-primary" />
                  Doctores / clínicas
                </div>
                Cargá los dentistas de los que vas a recibir trabajos. Podés agregar más después
                desde el menú <strong>Doctores</strong>. Si preferís, saltá este paso.
              </div>

              <div className="max-h-[50vh] space-y-4 overflow-y-auto pr-1">
                {doctors.map((doc, index) => (
                  <div key={index} className="space-y-3 rounded-lg border p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">Doctor {index + 1}</p>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeDoctor(index)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label>Nombre del doctor</Label>
                        <Input
                          value={doc.name}
                          onChange={(e) => updateDoctor(index, { name: e.target.value })}
                          placeholder="Dr/a. …"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Clínica</Label>
                        <Input
                          value={doc.clinic_name}
                          onChange={(e) => updateDoctor(index, { clinic_name: e.target.value })}
                          placeholder="Nombre de la clínica"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Teléfono</Label>
                        <Input
                          value={doc.phone}
                          onChange={(e) => updateDoctor(index, { phone: e.target.value })}
                          placeholder="09x xxx xxx"
                        />
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label>Email</Label>
                        <Input
                          type="email"
                          value={doc.email}
                          onChange={(e) => updateDoctor(index, { email: e.target.value })}
                          placeholder="doctor@clinica.com"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => setDoctors((prev) => [...prev, emptyDoctor()])}
              >
                <Plus className="h-4 w-4" />
                Agregar otro doctor
              </Button>

              {error && (
                <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {error}
                </p>
              )}

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4" />
                  Atrás
                </Button>
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? "Creando…" : "Crear cuenta y entrar"}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
