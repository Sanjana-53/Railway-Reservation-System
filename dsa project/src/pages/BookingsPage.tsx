import { useMemo, useState } from "react";
import { useEngine, useCurrentUser } from "../lib/store";
import { Card, Badge, Button, EmptyState, Input } from "../components/ui";
import { pushToast } from "../components/ui";
import { Bookmark, Search, XCircle, Ticket } from "lucide-react";
import TicketView from "../components/TicketView";

export default function MyBookingsPage() {
  const engine = useEngine();
  const user = useCurrentUser()!;
  const [q, setQ] = useState("");
  const [pnr, setPnr] = useState<string | null>(null);

  const list = useMemo(() => {
    const all = user.role === "admin" ? engine.bookings.toArray() : engine.bookingsForUser(user.id);
    const query = q.trim().toLowerCase();
    if (!query) return all;
    return all.filter(
      (b) =>
        b.pnr.includes(query) ||
        b.trainId.toLowerCase().includes(query) ||
        b.passengers.some((p) => p.name.toLowerCase().includes(query))
    );
  }, [engine, user, q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">{user.role === "admin" ? "All Bookings" : "My Bookings"}</h1>
          <p className="text-sm text-slate-500">{list.length} booking(s) · stored in linked list</p>
        </div>
        <Card className="!p-2 flex items-center gap-2 w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 ml-2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search PNR, train, name..." className="flex-1 bg-transparent text-sm outline-none text-slate-100 placeholder:text-slate-500 pr-3 py-1.5" />
        </Card>
      </div>

      {list.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Bookmark className="w-8 h-8" />}
            title="No bookings yet"
            description="Your ticket history will appear here as soon as you make your first booking."
          />
        </Card>
      ) : (
        <div className="grid gap-3">
          {list.map((b) => {
            const t = engine.trains.get(b.trainId);
            return (
              <Card key={b.pnr} className="!p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-300 flex items-center justify-center">
                      <Ticket className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-sm text-slate-100">{b.pnr}</span>
                        <Badge status={b.status} />
                        {b.status === "WAITING" && b.waitlistPosition && (
                          <span className="text-xs text-amber-300">WL #{b.waitlistPosition}</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {t ? `${t.name} · ${t.from} → ${t.to}` : b.trainId} · {new Date(b.bookedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <div className="text-sm font-semibold text-slate-100">₹{b.fare}</div>
                      <div className="text-xs text-slate-500">{b.passengers.length} pax · {b.seats.join(", ") || "—"}</div>
                    </div>
                    <Button variant="secondary" onClick={() => setPnr(b.pnr)}>View</Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      <TicketView pnr={pnr} onClose={() => setPnr(null)} />
    </div>
  );
}

export function CancelTicketPage() {
  const engine = useEngine();
  const user = useCurrentUser()!;
  const [pnr, setPnr] = useState("");
  const [searched, setSearched] = useState(false);

  const booking = useMemo(() => engine.bookings.find((b) => b.pnr === pnr.trim()), [engine, pnr]);
  const train = booking ? engine.trains.get(booking.trainId) : null;
  const owned = !booking || user.role === "admin" || booking.userId === user.id;

  const cancel = () => {
    if (!booking) return;
    const r = engine.cancelTicket(booking.pnr);
    if (!r.ok) return pushToast(r.error, "error");
    pushToast("Ticket cancelled", "success");
    setPnr("");
    setSearched(false);
  };

  const undo = () => {
    const r = engine.undoCancellation();
    if (!r.ok) return pushToast(r.error, "error");
    pushToast(`Restored PNR ${r.booking.pnr}`, "success");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Cancel Ticket</h1>
        <p className="text-sm text-slate-500">Enter a PNR to cancel. Cancellations can be undone via the undo stack.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="space-y-3">
            <Input label="PNR Number" placeholder="10-digit PNR" value={pnr} onChange={(e) => { setPnr(e.target.value.replace(/\D/g, "").slice(0, 10)); setSearched(false); }} />
            <Button onClick={() => setSearched(true)} disabled={!pnr} className="w-full"><Search className="w-4 h-4" /> Find Booking</Button>
            {searched && !booking && <div className="text-sm text-rose-400">No booking found with this PNR.</div>}
            {booking && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 space-y-2 text-sm">
                <div className="flex items-center justify-between"><span className="text-slate-500">PNR</span><span className="font-mono text-slate-100">{booking.pnr}</span></div>
                <div className="flex items-center justify-between"><span className="text-slate-500">Train</span><span className="text-slate-100">{train?.name} ({train?.id})</span></div>
                <div className="flex items-center justify-between"><span className="text-slate-500">Status</span><Badge status={booking.status} /></div>
                <div className="flex items-center justify-between"><span className="text-slate-500">Fare</span><span className="text-slate-100">₹{booking.fare}</span></div>
                <div className="flex items-center justify-between"><span className="text-slate-500">Seats</span><span className="text-slate-100">{booking.seats.join(", ") || "-"}</span></div>
                {!owned && <div className="text-xs text-rose-400">You can only cancel your own bookings.</div>}
                <div className="flex gap-2 pt-2">
                  <Button variant="danger" onClick={cancel} disabled={!owned || booking.status === "CANCELLED"} className="flex-1"><XCircle className="w-4 h-4" /> Cancel</Button>
                  {user.role === "admin" && (
                    <Button variant="secondary" onClick={undo}>Undo Last</Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-slate-100 mb-3">Recent activity</h3>
          {engine.bookings.filter((b) => b.status === "CANCELLED").length === 0 ? (
            <EmptyState icon={<XCircle className="w-8 h-8" />} title="No cancellations yet" description="Cancelled tickets will show up here." />
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {engine.bookings.filter((b) => b.status === "CANCELLED").slice(0, 10).map((b) => (
                <div key={b.pnr} className="flex items-center justify-between text-sm rounded-lg bg-slate-950/40 border border-slate-800 px-3 py-2">
                  <span className="font-mono text-xs text-slate-300">{b.pnr}</span>
                  <span className="text-slate-500 text-xs">{b.cancelledAt ? new Date(b.cancelledAt).toLocaleDateString() : ""}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
