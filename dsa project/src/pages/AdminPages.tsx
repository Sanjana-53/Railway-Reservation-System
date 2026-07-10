import { useMemo, useState } from "react";
import { useEngine, useCurrentUser } from "../lib/store";
import { Card, EmptyState, Button, Badge, Input } from "../components/ui";
import { pushToast } from "../components/ui";
import { UsersRound, Trash2, Search } from "lucide-react";
import { seedState } from "../lib/seed";

export function WaitingListPage() {
  const engine = useEngine();
  const list = engine.waitlist.toArray();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Waiting List</h1>
        <p className="text-sm text-slate-500">FIFO queue — {list.length} pending · auto-confirmed when seats free up.</p>
      </div>
      {list.length === 0 ? (
        <Card><EmptyState icon={<UsersRound className="w-8 h-8" />} title="Waiting list is empty" description="No passengers are waiting right now. Cancellations will pull entries from here." /></Card>
      ) : (
        <div className="grid gap-3">
          {list.map((w, idx) => {
            const t = engine.trains.get(w.trainId);
            return (
              <Card key={w.pnr} className="!p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-300 flex items-center justify-center font-mono font-bold">{idx + 1}</div>
                  <div>
                    <div className="font-mono text-sm text-slate-100">{w.pnr}</div>
                    <div className="text-xs text-slate-500">{t?.name} · {t?.from} → {t?.to}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-slate-100">{w.travelClass} · {w.passengers.length} pax · ₹{w.fare}</div>
                  <div className="text-xs text-slate-500">{new Date(w.enqueuedAt).toLocaleString()}</div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ReportsPage() {
  const engine = useEngine();
  const stats = engine.stats();
  const chart = engine.bookingsLast7Days();
  const perTrain = engine.trains.values().map((t) => ({
    train: t.name,
    bookings: engine.bookingsForTrain(t.id).filter((b) => b.status !== "CANCELLED").length,
    revenue: engine.bookingsForTrain(t.id).filter((b) => b.status === "CONFIRMED").reduce((s, b) => s + b.fare, 0),
  }));
  const totalRevenue = perTrain.reduce((s, x) => s + x.revenue, 0);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Reports</h1>
        <p className="text-sm text-slate-500">Aggregated statistics across all bookings.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Total Trains" value={stats.totalTrains} />
        <Stat label="Total Bookings" value={stats.totalBookings} />
        <Stat label="Total Passengers" value={stats.totalPassengers} />
        <Stat label="Revenue" value={`₹${totalRevenue.toLocaleString()}`} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="font-semibold text-slate-100 mb-3">Last 7 Days</h3>
          <div className="space-y-2">
            {chart.map((d) => (
              <div key={d.day} className="flex items-center gap-3 text-sm">
                <span className="w-12 text-slate-400">{d.day}</span>
                <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, d.count * 20)}%` }} />
                </div>
                <span className="w-8 text-right text-slate-300 font-mono">{d.count}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h3 className="font-semibold text-slate-100 mb-3">Per Train</h3>
          <div className="space-y-2">
            {perTrain.map((p) => (
              <div key={p.train} className="flex items-center justify-between text-sm rounded-lg bg-slate-950/40 border border-slate-800 px-3 py-2">
                <span className="text-slate-200">{p.train}</span>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-slate-400">{p.bookings} bookings</span>
                  <span className="text-emerald-300 font-mono">₹{p.revenue}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-2xl font-bold text-slate-100 mt-1">{value}</div>
    </Card>
  );
}

export function UsersPage() {
  const engine = useEngine();
  const [q, setQ] = useState("");
  const [pnr, setPnr] = useState("");
  const list = engine.users.values().filter(
    (u) => !q || u.username.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase())
  );
  const searchResults = useMemo(() => (pnr ? engine.searchPassenger(pnr) : []), [engine, pnr]);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Users</h1>
        <p className="text-sm text-slate-500">Registered users · passenger search (HashMap index).</p>
      </div>
      <Card>
        <div className="flex items-center gap-2 mb-3">
          <Search className="w-4 h-4 text-slate-500" />
          <input value={pnr} onChange={(e) => setPnr(e.target.value)} placeholder="Search passenger by name..." className="flex-1 bg-transparent text-sm outline-none text-slate-100 placeholder:text-slate-500 py-1" />
        </div>
        {searchResults.length > 0 && (
          <div className="space-y-2">
            {searchResults.map((b) => (
              <div key={b.pnr} className="flex items-center justify-between text-sm rounded-lg bg-slate-950/40 border border-slate-800 px-3 py-2">
                <span className="text-slate-200">{b.passengers.map((p) => p.name).join(", ")}</span>
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-mono text-slate-400">{b.pnr}</span>
                  <Badge status={b.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
      <Card className="!p-0 overflow-hidden">
        <div className="px-4 py-3 flex items-center justify-between border-b border-slate-800">
          <h3 className="font-semibold text-slate-100">All Users</h3>
          <Input placeholder="Search user..." value={q} onChange={(e) => setQ(e.target.value)} className="!py-1.5 w-56" />
        </div>
        <table className="w-full text-sm">
          <thead className="bg-slate-950/60 text-xs uppercase text-slate-400 tracking-wider">
            <tr><th className="text-left py-2 px-4 font-medium">User</th><th className="text-left py-2 px-4 font-medium">Email</th><th className="text-left py-2 px-4 font-medium">Mobile</th><th className="text-left py-2 px-4 font-medium">Age</th><th className="text-left py-2 px-4 font-medium">Role</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {list.map((u) => (
              <tr key={u.id}>
                <td className="py-2 px-4 text-slate-100">{u.username}</td>
                <td className="py-2 px-4 text-slate-400">{u.email}</td>
                <td className="py-2 px-4 text-slate-400 font-mono">{u.mobile}</td>
                <td className="py-2 px-4 text-slate-400">{u.age}</td>
                <td className="py-2 px-4"><Badge status={u.role} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

export function SettingsPage() {
  const engine = useEngine();
  const user = useCurrentUser()!;
  const [name, setName] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [mobile, setMobile] = useState(user.mobile);
  const [age, setAge] = useState(String(user.age));

  const save = () => {
    const u = engine.users.get(user.id);
    if (!u) return;
    u.username = name;
    u.email = email;
    u.mobile = mobile;
    u.age = parseInt(age || "0", 10);
    engine.save();
    pushToast("Profile updated", "success");
  };

  const reset = () => {
    if (confirm("Reset all data to demo seed? This will log you out.")) {
      engine.replaceAll(seedState);
      pushToast("Data reset to demo seed", "success");
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Settings</h1>
        <p className="text-sm text-slate-500">Manage your profile and system data.</p>
      </div>
      <Card>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-sky-500 flex items-center justify-center text-slate-950 font-bold">{user.username[0].toUpperCase()}</div>
          <div>
            <div className="font-semibold text-slate-100">{user.username}</div>
            <div className="text-xs text-slate-500 capitalize">{user.role}</div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Username" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="Mobile" value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} />
          <Input label="Age" type="number" value={age} onChange={(e) => setAge(e.target.value)} />
        </div>
        <div className="mt-4 flex justify-end"><Button onClick={save}>Save Profile</Button></div>
      </Card>
      <Card>
        <h3 className="font-semibold text-slate-100 mb-1">Danger zone</h3>
        <p className="text-xs text-slate-500 mb-3">Reset all users, trains, bookings, and waiting list back to the demo seed.</p>
        <Button variant="danger" onClick={reset}><Trash2 className="w-4 h-4" /> Reset to Demo Data</Button>
      </Card>
      <Card>
        <h3 className="font-semibold text-slate-100 mb-2">About the engine</h3>
        <ul className="text-sm text-slate-400 space-y-1">
          <li>• Array — seat management per coach</li>
          <li>• Queue — waiting list (FIFO)</li>
          <li>• Linked List — booking records</li>
          <li>• Stack — undo cancellation</li>
          <li>• HashMap — passenger & user search</li>
        </ul>
      </Card>
    </div>
  );
}
