import { useEngine } from "../lib/store";
import { Modal, Button } from "./ui";
import type { BookingRecord } from "../lib/models";
import { Train, MapPin, Calendar, Hash, IndianRupee, User } from "lucide-react";

export default function TicketView({ pnr, onClose }: { pnr: string | null; onClose: () => void }) {
  const engine = useEngine();
  if (!pnr) return null;
  const b = engine.bookings.find((x) => x.pnr === pnr);
  if (!b) return null;
  const t = engine.trains.get(b.trainId);
  const rec: BookingRecord = b.toJSON();

  return (
    <Modal open onClose={onClose} title="Ticket" size="md">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500">PNR</div>
            <div className="text-xl font-mono font-bold text-emerald-300">{rec.pnr}</div>
          </div>
          <div className="text-right text-xs text-slate-500">
            <div>Booked</div>
            <div className="text-slate-300">{new Date(rec.bookedAt).toLocaleString()}</div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 space-y-3">
          <div className="flex items-center gap-2 text-slate-200"><Train className="w-4 h-4 text-emerald-300" /> <span className="font-semibold">{t?.name}</span> <span className="text-slate-500 text-xs">{t?.id}</span></div>
          <div className="flex items-center justify-between text-sm">
            <div>
              <div className="text-slate-100 font-medium">{t?.from}</div>
              <div className="text-xs text-slate-500">Dep {t?.departure}</div>
            </div>
            <div className="flex-1 mx-3 border-t border-dashed border-slate-700 relative">
              <div className="absolute left-0 -top-1 w-2 h-2 rounded-full bg-emerald-400" />
              <div className="absolute right-0 -top-1 w-2 h-2 rounded-full bg-sky-400" />
            </div>
            <div className="text-right">
              <div className="text-slate-100 font-medium">{t?.to}</div>
              <div className="text-xs text-slate-500">Arr {t?.arrival}</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400"><MapPin className="w-3 h-3" /> {t?.date}</div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-sm">
          <Info icon={<Hash className="w-3 h-3" />} label="Class" value={rec.travelClass} />
          <Info icon={<User className="w-3 h-3" />} label="Seats" value={rec.seats.join(", ") || "-"} />
          <Info icon={<IndianRupee className="w-3 h-3" />} label="Fare" value={`₹${rec.fare}`} />
          <Info icon={<Calendar className="w-3 h-3" />} label="Date" value={new Date(rec.bookedAt).toLocaleDateString()} />
          <Info icon={<Train className="w-3 h-3" />} label="Status" value={rec.status} />
          <Info icon={<User className="w-3 h-3" />} label="Passengers" value={String(rec.passengers.length)} />
        </div>

        <div className="rounded-xl border border-slate-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-950/60 text-slate-400 text-xs uppercase tracking-wider">
              <tr><th className="text-left py-2 px-3 font-medium">#</th><th className="text-left py-2 px-3 font-medium">Name</th><th className="text-left py-2 px-3 font-medium">Age</th><th className="text-left py-2 px-3 font-medium">Gender</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {rec.passengers.map((p, i) => (
                <tr key={i}><td className="py-2 px-3 text-slate-500">{i + 1}</td><td className="py-2 px-3 text-slate-100">{p.name}</td><td className="py-2 px-3 text-slate-300">{p.age}</td><td className="py-2 px-3 text-slate-300">{p.gender}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => window.print()}>Print</Button>
          <Button onClick={onClose}>Done</Button>
        </div>
      </div>
    </Modal>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-800 p-3 bg-slate-950/40">
      <div className="flex items-center gap-1 text-xs text-slate-500 mb-1">{icon} {label}</div>
      <div className="text-slate-100 font-medium">{value}</div>
    </div>
  );
}
