import { useEngine, useCurrentUser } from "../lib/store";
import { Card, Badge } from "../components/ui";
import { Link } from "react-router-dom";
import { Train, Ticket, Users, Clock, ArrowRight } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import WeekdayPills from "../components/WeekdayPills";

export default function Dashboard() {
  const engine = useEngine();
  const user = useCurrentUser()!;
  const stats = engine.stats();
  const chart = engine.bookingsLast7Days();
  const trains = engine.trains.values().slice(0, 4);
  const recent = (user.role === "admin"
    ? engine.bookings.toArray()
    : engine.bookingsForUser(user.id)
  ).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Hero Banner - Matching Reference Image */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0b1220] via-[#10204a] to-[#1e3a8a] p-8 md:p-12 min-h-[380px] flex items-center">
        {/* Background Image Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1200&q=80')"
          }}
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b1220] via-[#0b1220]/95 to-transparent" />
        
        <div className="relative max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight tracking-tight">
            Welcome to Railway<br />Reservation System
          </h1>
          <p className="mt-4 text-base md:text-lg text-slate-300 max-w-xl">
            Book your tickets, check schedules, and manage your journeys with ease — 
            powered by an OOP reservation engine with live DSA operations.
          </p>
          
          <div className="mt-8 flex flex-wrap gap-4">
            <Link 
              to="/book" 
              className="inline-flex items-center gap-2.5 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 font-semibold rounded-xl px-6 py-3.5 text-sm transition shadow-lg shadow-emerald-500/30"
            >
              <Ticket className="w-4 h-4" /> Book Ticket
            </Link>
            <Link 
              to="/trains" 
              className="inline-flex items-center gap-2.5 bg-slate-800/90 hover:bg-slate-700 border border-slate-600 text-white font-medium rounded-xl px-6 py-3.5 text-sm transition"
            >
              <Train className="w-4 h-4" /> Search Trains
            </Link>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Train className="w-5 h-5" />} color="emerald" value={stats.totalTrains} label="Total Trains" />
        <StatCard icon={<Ticket className="w-5 h-5" />} color="amber" value={stats.totalBookings} label="Total Bookings" />
        <StatCard icon={<Users className="w-5 h-5" />} color="violet" value={stats.totalPassengers} label="Total Passengers" />
        <StatCard icon={<Clock className="w-5 h-5" />} color="rose" value={stats.waitingList} label="Waiting List" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-100">Trains Overview</h3>
            <Link to="/trains" className="text-xs text-emerald-300 hover:underline inline-flex items-center gap-1">View All <ArrowRight className="w-3 h-3" /></Link>
          </div>
          {trains.length === 0 ? (
            <div className="text-sm text-slate-500 py-8 text-center">No trains yet</div>
          ) : (
            <div className="divide-y divide-slate-800">
              {trains.map((t) => {
                const av = t.availableByClass();
                return (
                  <div key={t.id} className="py-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium text-slate-100">{t.name}</div>
                        <div className="text-xs text-slate-500">{t.id} · {t.from} → {t.to}</div>
                      </div>
                      <div className="text-right text-xs">
                        <div className="text-emerald-300 font-mono">{av.SL} SL</div>
                        <div className="text-slate-400">₹{t.fare}</div>
                      </div>
                    </div>
                    <div className="mt-2">
                      <WeekdayPills days={t.runningDays} size="sm" highlightToday />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-100">Booking Overview</h3>
            <span className="text-xs text-slate-500">Last 7 days</span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12 }}
                  labelStyle={{ color: "#e2e8f0" }}
                />
                <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={2} dot={{ r: 3, fill: "#10b981" }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-100">Recent Bookings</h3>
          <Link to="/bookings" className="text-xs text-emerald-300 hover:underline inline-flex items-center gap-1">View All <ArrowRight className="w-3 h-3" /></Link>
        </div>
        {recent.length === 0 ? (
          <div className="text-sm text-slate-500 py-8 text-center">No bookings yet. Book your first ticket!</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-slate-500 uppercase tracking-wider text-left">
                  <th className="pb-2 font-medium">PNR</th>
                  <th className="pb-2 font-medium">Passenger</th>
                  <th className="pb-2 font-medium">Train</th>
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {recent.map((b) => {
                  const t = engine.trains.get(b.trainId);
                  return (
                    <tr key={b.pnr} className="text-slate-200">
                      <td className="py-3 font-mono text-xs">{b.pnr}</td>
                      <td className="py-3">{b.passengers[0]?.name}</td>
                      <td className="py-3 text-slate-300">{t?.name || b.trainId}</td>
                      <td className="py-3 text-slate-400">{new Date(b.bookedAt).toLocaleDateString()}</td>
                      <td className="py-3 text-right"><Badge status={b.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function StatCard({ icon, value, label, color }: { icon: React.ReactNode; value: number; label: string; color: "emerald" | "amber" | "violet" | "rose" }) {
  const colors: Record<string, string> = {
    emerald: "bg-emerald-500/15 text-emerald-300",
    amber: "bg-amber-500/15 text-amber-300",
    violet: "bg-violet-500/15 text-violet-300",
    rose: "bg-rose-500/15 text-rose-300",
  };
  return (
    <Card className="flex items-center gap-4">
      <div className={"w-11 h-11 rounded-xl flex items-center justify-center " + colors[color]}>{icon}</div>
      <div>
        <div className="text-2xl font-bold text-slate-100">{value}</div>
        <div className="text-xs text-slate-500 truncate max-w-[120px]">{label}</div>
      </div>
    </Card>
  );
}
