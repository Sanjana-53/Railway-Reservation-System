import { useState } from "react";
import { useEngine } from "../lib/store";
import { Button, Card, Input, Select, EmptyState } from "../components/ui";
import { pushToast } from "../components/ui";
import { Search, ArrowRightLeft, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { PassengerInfo, TravelClass, Train } from "../lib/models";
import { TRAVEL_CLASSES, CLASS_LABEL, fareForClass } from "../lib/models";
import TicketView from "../components/TicketView";
import WeekdayPills from "../components/WeekdayPills";
import PaymentModal from "../components/PaymentModal";

export default function BookTicketPage() {
  const engine = useEngine();
  const navigate = useNavigate();
  const user = engine.currentUser();

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedClass, setSelectedClass] = useState<"ALL" | TravelClass>("ALL");
  const [results, setResults] = useState<Train[]>([]);
  const [searched, setSearched] = useState(false);

  // Booking state
  const [selectedTrain, setSelectedTrain] = useState<Train | null>(null);
  const [travelClass, setTravelClass] = useState<TravelClass>("SL");
  const [passengerCount, setPassengerCount] = useState(1);
  const [passengers, setPassengers] = useState<PassengerInfo[]>([{ name: "", age: 0, gender: "Male" }]);
  const [ticketPnr, setTicketPnr] = useState<string | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [pendingBooking, setPendingBooking] = useState<any>(null);

  if (!user) {
    navigate("/login");
    return null;
  }

  // Get all unique stations
  const allTrains = engine.trains.values();
  const stations = Array.from(new Set(allTrains.flatMap(t => [t.from, t.to]))).sort();

  const searchTrains = () => {
    if (!from || !to) {
      pushToast("Please select From and To stations", "error");
      return;
    }
    let filtered = allTrains.filter(t =>
      t.from.toLowerCase() === from.toLowerCase() &&
      t.to.toLowerCase() === to.toLowerCase() &&
      t.date >= date
    );

    if (selectedClass !== "ALL") {
      filtered = filtered.filter(t => t.classes[selectedClass] > 0);
    }

    setResults(filtered);
    setSearched(true);
  };

  const swapStations = () => {
    const temp = from;
    setFrom(to);
    setTo(temp);
  };

  const updatePassenger = (i: number, patch: Partial<PassengerInfo>) => {
    setPassengers(arr => arr.map((p, idx) => idx === i ? { ...p, ...patch } : p));
  };

  const startBooking = (train: Train) => {
    setSelectedTrain(train);
    setTravelClass("SL");
    setPassengerCount(1);
    setPassengers([{ name: user.username, age: user.age, gender: "Male" }]);
  };

  const confirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrain) return;

    const totalAmount = fareForClass(selectedTrain.fare, travelClass) * passengerCount;
    
    // Show payment modal
    setPendingBooking({
      trainId: selectedTrain.id,
      passengerCount,
      passengers: passengers.map(p => ({ ...p, age: Number(p.age) })),
      travelClass,
      amount: totalAmount,
    });
    setShowPayment(true);
    setSelectedTrain(null);
  };

  const completePayment = () => {
    if (!pendingBooking) return;

    const res = engine.bookTicket(pendingBooking);

    if (!res.ok) {
      pushToast(res.error ?? "Booking failed", "error");
      setShowPayment(false);
      setPendingBooking(null);
      return;
    }

    pushToast(res.booking.status === "CONFIRMED" 
      ? `Payment successful! Booked in ${CLASS_LABEL[pendingBooking.travelClass as TravelClass]}` 
      : `Payment successful! Added to waiting list`, "success");
    setTicketPnr(res.booking.pnr);
    setShowPayment(false);
    setPendingBooking(null);
  };

  const filteredTrains = results;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center pt-4">
        <h1 className="text-3xl font-bold text-white">BOOK TICKET</h1>
        <p className="text-slate-400 mt-1">Search trains between stations</p>
      </div>

      {/* Search Form - Station to Station */}
      <Card className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          {/* From */}
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-400 mb-1.5">From</label>
            <div className="relative">
              <select 
                value={from} 
                onChange={(e) => setFrom(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-3 text-white outline-none focus:border-emerald-500"
              >
                <option value="">Select station</option>
                {stations.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center md:pb-2">
            <button 
              onClick={swapStations}
              className="w-10 h-10 rounded-full bg-slate-800 hover:bg-emerald-500/20 text-emerald-400 flex items-center justify-center transition"
            >
              <ArrowRightLeft className="w-4 h-4" />
            </button>
          </div>

          {/* To */}
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-400 mb-1.5">To</label>
            <div className="relative">
              <select 
                value={to} 
                onChange={(e) => setTo(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-3 text-white outline-none focus:border-emerald-500"
              >
                <option value="">Select station</option>
                {stations.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Journey Date</label>
            <Input 
              type="date" 
              value={date} 
              onChange={(e) => setDate(e.target.value)} 
              className="py-3"
            />
          </div>

          {/* Class */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Class</label>
            <Select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value as any)}>
              <option value="ALL">All Classes</option>
              {TRAVEL_CLASSES.map(c => (
                <option key={c} value={c}>{CLASS_LABEL[c]}</option>
              ))}
            </Select>
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <Button onClick={searchTrains} className="px-12 py-3 text-base">
            <Search className="w-4 h-4" /> Search Trains
          </Button>
        </div>
      </Card>

      {/* Results */}
      {searched && (
        <div>
          <div className="flex items-center justify-between mb-4 px-1">
            <div className="text-sm text-slate-400">
              {filteredTrains.length} train{filteredTrains.length !== 1 ? 's' : ''} found
            </div>
          </div>

          {filteredTrains.length === 0 ? (
            <Card>
              <EmptyState 
                icon={<Users className="w-8 h-8" />} 
                title="No trains available" 
                description="Try different stations or date" 
              />
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredTrains.map(train => {
                const av = train.availableByClass();
                return (
                  <Card key={train.id} className="hover:border-emerald-500/30 transition">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <div className="font-bold text-xl text-white">{train.name}</div>
                          <div className="text-xs px-2 py-0.5 rounded bg-slate-800 text-emerald-400 font-mono">{train.id}</div>
                        </div>
                        <div className="text-sm text-slate-400 mt-1">
                          {train.from} → {train.to} • {train.departure} - {train.arrival}
                        </div>
                        <div className="mt-2">
                          <WeekdayPills days={train.runningDays} size="sm" highlightToday />
                        </div>
                      </div>

                      {/* Sleeper Availability - Highlighted */}
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <div className="text-[10px] text-slate-500 tracking-wider">SLEEPER</div>
                          <div className={`text-3xl font-bold tabular-nums ${av.SL > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {av.SL}
                          </div>
                          <div className="text-[10px] text-slate-500">/ {train.classes.SL}</div>
                        </div>

                        <div className="h-10 w-px bg-slate-700" />

                        <div className="grid grid-cols-3 gap-4 text-center">
                          {(["3A", "2A", "1A"] as const).map(c => (
                            <div key={c}>
                              <div className="text-[10px] text-slate-500">{c}</div>
                              <div className={`text-lg font-semibold tabular-nums ${av[c] > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {av[c]}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <div className="text-right">
                          <div className="text-xs text-slate-500">from</div>
                          <div className="text-xl font-bold text-white">₹{train.fare}</div>
                        </div>
                        <Button onClick={() => startBooking(train)} className="px-6">
                          Book Now
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Booking Modal */}
      {selectedTrain && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <Card className="w-full max-w-lg">
            <div className="flex justify-between items-center mb-4">
              <div>
                <div className="font-bold text-lg">{selectedTrain.name}</div>
                <div className="text-sm text-slate-400">{selectedTrain.from} → {selectedTrain.to}</div>
              </div>
              <button onClick={() => setSelectedTrain(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={confirmBooking} className="space-y-4">
              <Select 
                label="Travel Class" 
                value={travelClass} 
                onChange={(e) => setTravelClass(e.target.value as TravelClass)}
              >
                {TRAVEL_CLASSES.map(c => {
                  const free = selectedTrain.availableByClass()[c];
                  return (
                    <option key={c} value={c}>
                      {CLASS_LABEL[c]} ({free} available)
                    </option>
                  );
                })}
              </Select>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Passengers</label>
                <div className="flex items-center gap-3 mb-3">
                  <button type="button" onClick={() => setPassengerCount(Math.max(1, passengerCount - 1))} className="w-8 h-8 rounded bg-slate-800">-</button>
                  <span className="font-mono w-6 text-center">{passengerCount}</span>
                  <button type="button" onClick={() => setPassengerCount(Math.min(6, passengerCount + 1))} className="w-8 h-8 rounded bg-slate-800">+</button>
                </div>

                {Array.from({ length: passengerCount }).map((_, i) => (
                  <div key={i} className="mb-3 grid grid-cols-3 gap-2">
                    <Input 
                      placeholder="Name" 
                      value={passengers[i]?.name || ""} 
                      onChange={e => {
                        const next = [...passengers];
                        next[i] = { ...(next[i] || { name: "", age: 0, gender: "Male" }), name: e.target.value };
                        setPassengers(next);
                      }} 
                    />
                    <Input 
                      type="number" 
                      placeholder="Age" 
                      value={passengers[i]?.age || ""} 
                      onChange={e => updatePassenger(i, { age: parseInt(e.target.value) || 0 })} 
                    />
                    <Select value={passengers[i]?.gender} onChange={e => updatePassenger(i, { gender: e.target.value as any })}>
                      <option>Male</option><option>Female</option><option>Other</option>
                    </Select>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-between items-center border-t border-slate-800">
                <div>
                  <div className="text-xs text-slate-500">Total Fare</div>
                  <div className="text-2xl font-bold text-emerald-400">
                    ₹{fareForClass(selectedTrain.fare, travelClass) * passengerCount}
                  </div>
                </div>
                <Button type="submit">Confirm Booking</Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      <TicketView pnr={ticketPnr} onClose={() => setTicketPnr(null)} />

      {/* Payment Modal */}
      {showPayment && pendingBooking && (
        <PaymentModal 
          amount={pendingBooking.amount} 
          onSuccess={completePayment}
          onClose={() => {
            setShowPayment(false);
            setPendingBooking(null);
          }} 
        />
      )}
    </div>
  );
}
