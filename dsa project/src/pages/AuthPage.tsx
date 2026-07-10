import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { engine } from "../lib/models";
import { Button, Input } from "../components/ui";
import { TrainFront, UserCircle2 } from "lucide-react";

type Mode = "login" | "register" | "admin";

export default function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("login");
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    mobile: "",
    age: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (engine.currentUser()) {
    navigate("/", { replace: true });
    return null;
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setTimeout(() => {
      let res: { ok: boolean; error?: string };
      if (mode === "register") {
        const r = engine.register({
          username: form.username,
          email: form.email,
          password: form.password,
          mobile: form.mobile,
          age: parseInt(form.age, 10),
        });
        res = r;
        if (r.ok) {
          engine.login(form.username, form.password);
          navigate("/");
        }
      } else if (mode === "admin") {
        res = engine.adminLogin(form.username, form.password);
        if (res.ok) navigate("/");
      } else {
        res = engine.login(form.username, form.password);
        if (res.ok) navigate("/");
      }
      if (!res.ok) setError(res.error || "Something went wrong");
      setLoading(false);
    }, 350); // fake loading for polish
  };

  const fillDemo = () => {
    setMode("login");
    setForm({ ...form, username: "arjun", password: "user123" });
  };

  return (
    <div className="min-h-screen bg-[#0b1220] text-slate-200 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-sky-500/10 blur-3xl" />
      </div>
      <div className="relative w-full max-w-md">
        <div className="flex items-center gap-2 mb-6 justify-center">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
            <TrainFront className="w-6 h-6" />
          </div>
          <div className="text-left">
            <div className="text-lg font-semibold text-slate-100">Railway Reservation</div>
            <div className="text-[11px] uppercase tracking-wider text-slate-500">System · v1.0</div>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur p-6 shadow-2xl">
          <div className="flex gap-1 p-1 bg-slate-950/60 rounded-xl mb-5">
            {(["login", "register"] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(null); }}
                className={
                  "flex-1 text-xs font-medium py-2 rounded-lg flex items-center justify-center gap-1.5 transition " +
                  (mode === m ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:text-slate-100")
                }
              >
                {m === "login" && <UserCircle2 className="w-3.5 h-3.5" />}
                {m === "register" && <UserCircle2 className="w-3.5 h-3.5" />}
                {m === "login" ? "Login" : "Register"}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="space-y-3">
            <Input
              label="Username"
              placeholder="e.g. arjun"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
            />
            {mode === "register" && (
              <>
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Mobile"
                    placeholder="10 digits"
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, "").slice(0, 10) })}
                    required
                  />
                  <Input
                    label="Age"
                    type="number"
                    placeholder="25"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                    required
                  />
                </div>
              </>
            )}
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            {error && (
              <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                {error}
              </div>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Please wait..." : mode === "register" ? "Create Account" : mode === "admin" ? "Admin Login" : "Sign In"}
            </Button>
          </form>
          <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>Demo account:</span>
            <button onClick={() => fillDemo()} className="text-emerald-300 hover:underline">arjun / user123</button>
          </div>
        </div>
        <div className="text-center mt-4 text-xs text-slate-500">
          Built with OOP · Array · Queue · Linked List · Stack · HashMap
        </div>
      </div>
    </div>
  );
}
