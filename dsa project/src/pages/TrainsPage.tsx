import { useMemo, useState } from "react";
import { useEngine, useCurrentUser } from "../lib/store";
import { Card, Button, Input, Modal, EmptyState } from "../components/ui";
import { pushToast } from "../components/ui";
import { Train, Plus, Pencil, Trash2, Search, Calendar } from "lucide-react";
import type { TrainRecord, TravelClass } from "../lib/models";
import { TRAVEL_CLASSES, CLASS_LABEL, WEEKDAYS, engine } from "../lib/models";
import WeekdayPills from "../components/WeekdayPills";

const empty: TrainRecord = {
  id: "", name: "", from: "", to: "", departure: "06:00", arrival: "12:00",
  date: new Date().toISOString().slice(0, 10), fare: 500,
  classes: { SL: 120, "3A": 64, "2A": 24, "1A": 8 },
  runningDays: [0, 1, 2, 3, 4, 5, 6],
};

export default function TrainsPage() {
  useEngine();
  const user = useCurrentUser()!;
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<TrainRecord | null>(null);
  const [open, setOpen] = useState(false);
  const isAdmin = user.role === "admin";

  const list = useMemo(() => engine.searchTrain(q), [q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Trains</h1>
          <p className="text-sm text-slate-500">{list.length} train(s) · {isAdmin ? "Full CRUD enabled" : "Read-only view"}</p>
        </div>
        <div className="flex items-center gap-2 flex-1 sm:flex-initial">
          <Card className="!p-2 flex items-center gap-2 flex-1 sm:w-80">
            <Search className="w-4 h-4 text-slate-500 ml-2" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search trains..." className="flex-1 bg-transparent text-sm outline-none text-slate-100 placeholder:text-slate-500 pr-3 py-1.5" />
          </Card>
          {isAdmin && (
            <Button onClick={() => { setEditing({ ...empty, id: "" }); setOpen(true); }}><Plus className="w-4 h-4" /> Add Train</Button>
          )}
        </div>
      </div>

      {list.length === 0 ? (
        <Card><EmptyState icon={<Train className="w-8 h-8" />} title="No trains" description={isAdmin ? "Click 'Add Train' to create your first train." : "No trains match your search."} /></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.map((t) => {
            const av = t.availableByClass();
            return (
              <Card key={t.id} className="flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold text-slate-100">{t.name}</div>
                    <div className="text-xs text-slate-500 font-mono">{t.id}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    {isAdmin && (
                      <>
                        <button onClick={() => { setEditing(t.toJSON()); setOpen(true); }} className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center"><Pencil className="w-3.5 h-3.5" /></button>
                        <button onClick={() => { if (confirm(`Remove train ${t.name}?`)) { const r = engine.removeTrain(t.id); r.ok ? pushToast("Train removed", "success") : pushToast(r.error ?? "Failed", "error"); } }} className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-rose-300 flex items-center justify-center"><Trash2 className="w-3.5 h-3.5" /></button>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <span>{t.from}</span><span className="text-slate-600">→</span><span>{t.to}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-lg bg-slate-950/50 border border-slate-800 p-2">
                    <div className="text-slate-500">Dep</div><div className="text-slate-100 font-medium">{t.departure}</div>
                  </div>
                  <div className="rounded-lg bg-slate-950/50 border border-slate-800 p-2">
                    <div className="text-slate-500">Arr</div><div className="text-slate-100 font-medium">{t.arrival}</div>
                  </div>
                  <div className="rounded-lg bg-slate-950/50 border border-slate-800 p-2">
                    <div className="text-slate-500">Base Fare</div><div className="text-slate-100 font-medium">₹{t.fare}</div>
                  </div>
                </div>
                {/* Per-class availability */}
                <div className="grid grid-cols-4 gap-1.5">
                  {TRAVEL_CLASSES.map((c) => (
                    <div key={c} className="rounded-lg bg-slate-950/50 border border-slate-800 p-1.5 text-center">
                      <div className="text-[10px] text-slate-500" title={CLASS_LABEL[c]}>{c}</div>
                      <div className={"text-xs font-mono font-semibold " + (av[c] === 0 ? "text-rose-300" : "text-emerald-300")}>
                        {av[c]}<span className="text-slate-500">/{t.classes[c]}</span>
                      </div>
                    </div>
                  ))}
                </div>
                {/* Running days */}
                <div className="flex items-center justify-between">
                  <WeekdayPills days={t.runningDays} size="sm" highlightToday />
                  <span className="text-[10px] text-slate-500">running days</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <TrainFormModal
        open={open}
        onClose={() => setOpen(false)}
        initial={editing}
        onSave={(data) => {
          if (editing && engine.trains.has(editing.id)) {
            const r = engine.updateTrain(editing.id, data);
            r.ok ? pushToast("Train updated", "success") : pushToast(r.error ?? "Failed", "error");
          } else {
            const r = engine.addTrain(data as TrainRecord);
            r.ok ? pushToast("Train added", "success") : pushToast(r.error ?? "Failed", "error");
          }
          setOpen(false);
        }}
      />
    </div>
  );
}

function TrainFormModal({ open, onClose, initial, onSave }: { open: boolean; onClose: () => void; initial: TrainRecord | null; onSave: (t: TrainRecord) => void }) {
  const [form, setForm] = useState<TrainRecord>(empty);
  useMemo(() => { if (initial) setForm(initial); }, [initial, open]);
  if (!open || !initial) return null;
  const isEdit = engine.trains.has(initial.id);
  const set = (k: keyof TrainRecord, v: any) => setForm((f) => ({ ...f, [k]: v }));
  const setClass = (c: TravelClass, v: number) => setForm((f) => ({ ...f, classes: { ...f.classes, [c]: v } }));
  const toggleDay = (d: number) => setForm((f) => {
    const has = f.runningDays.includes(d);
    return { ...f, runningDays: has ? f.runningDays.filter((x) => x !== d) : [...f.runningDays, d].sort() };
  });
  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "Edit Train" : "Add Train"} size="lg">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input label="Train Number" value={form.id} onChange={(e) => set("id", e.target.value)} disabled={isEdit} />
        <Input label="Train Name" value={form.name} onChange={(e) => set("name", e.target.value)} />
        <Input label="From" value={form.from} onChange={(e) => set("from", e.target.value)} />
        <Input label="To" value={form.to} onChange={(e) => set("to", e.target.value)} />
        <Input label="Departure (HH:MM)" value={form.departure} onChange={(e) => set("departure", e.target.value)} />
        <Input label="Arrival (HH:MM)" value={form.arrival} onChange={(e) => set("arrival", e.target.value)} />
        <Input label="Date" type="date" value={form.date} onChange={(e) => set("date", e.target.value)} />
        <Input label="Base Fare (₹, Sleeper)" type="number" value={form.fare} onChange={(e) => set("fare", Number(e.target.value))} />
      </div>
      <div className="mt-4">
        <div className="text-xs font-medium text-slate-400 mb-2">Seats per class</div>
        <div className="grid grid-cols-4 gap-2">
          {TRAVEL_CLASSES.map((c) => (
            <Input key={c} label={c} type="number" value={form.classes[c]} onChange={(e) => setClass(c, Number(e.target.value))} />
          ))}
        </div>
      </div>
      <div className="mt-4">
        <div className="text-xs font-medium text-slate-400 mb-2">Running days</div>
        <div className="flex flex-wrap gap-2">
          {WEEKDAYS.map((label, i) => {
            const active = form.runningDays.includes(i);
            return (
              <button
                key={i}
                type="button"
                onClick={() => toggleDay(i)}
                className={
                  "px-3 py-1.5 rounded-lg text-xs font-medium border transition " +
                  (active ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200")
                }
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={() => onSave(form)}>Save</Button>
      </div>
    </Modal>
  );
}

export function SchedulePage() {
  useEngine();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [day, setDay] = useState<number | "">("");
  const list = engine.trains.values().filter(
    (t) =>
      (!from || t.from.toLowerCase().includes(from.toLowerCase())) &&
      (!to || t.to.toLowerCase().includes(to.toLowerCase())) &&
      (day === "" || t.runningDays.includes(day as number))
  );
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Schedule</h1>
        <p className="text-sm text-slate-500">Filter trains by origin, destination, or weekday.</p>
      </div>
      <Card className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Input label="From" placeholder="e.g. Mumbai" value={from} onChange={(e) => setFrom(e.target.value)} />
        <Input label="To" placeholder="e.g. New Delhi" value={to} onChange={(e) => setTo(e.target.value)} />
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Running day</label>
          <div className="flex flex-wrap gap-1.5">
            <button onClick={() => setDay("")} className={"px-2.5 py-1.5 rounded-lg text-xs border transition " + (day === "" ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" : "bg-slate-900/60 border-slate-800 text-slate-400")}>All</button>
            {WEEKDAYS.map((l, i) => (
              <button key={i} onClick={() => setDay(i)} className={"px-2.5 py-1.5 rounded-lg text-xs border transition " + (day === i ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" : "bg-slate-900/60 border-slate-800 text-slate-400")}>{l}</button>
            ))}
          </div>
        </div>
      </Card>
      {list.length === 0 ? (
        <Card><EmptyState icon={<Calendar className="w-8 h-8" />} title="No schedules" description="No trains match your filters." /></Card>
      ) : (
        <Card className="!p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-950/60 text-xs uppercase text-slate-400 tracking-wider">
                <tr>
                  <th className="text-left py-3 px-4 font-medium">Train</th>
                  <th className="text-left py-3 px-4 font-medium">Route</th>
                  <th className="text-left py-3 px-4 font-medium">Dep / Arr</th>
                  <th className="text-left py-3 px-4 font-medium">Seats (SL / 3A / 2A / 1A)</th>
                  <th className="text-left py-3 px-4 font-medium">Runs on</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {list.map((t) => {
                  const av = t.availableByClass();
                  return (
                    <tr key={t.id} className="hover:bg-slate-950/30 align-middle">
                      <td className="py-3 px-4"><div className="text-slate-100 font-medium">{t.name}</div><div className="text-xs text-slate-500 font-mono">{t.id}</div></td>
                      <td className="py-3 px-4 text-slate-300">{t.from} → {t.to}</td>
                      <td className="py-3 px-4 text-slate-300">{t.departure} / {t.arrival}</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2 font-mono text-xs">
                          {TRAVEL_CLASSES.map((c) => (
                            <span key={c} className={av[c] === 0 ? "text-rose-300" : "text-emerald-300"} title={CLASS_LABEL[c]}>
                              <span className="text-slate-500">{c}</span> {av[c]}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4"><WeekdayPills days={t.runningDays} size="sm" highlightToday /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
