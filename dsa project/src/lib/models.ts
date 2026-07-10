// ============================================================
// OOP Domain Models + Reservation Engine
// Per-class seat management (SL / 3A / 2A / 1A) and weekly
// running-day schedule.
// ============================================================

import { HashMap, LinkedList, Queue, SeatArray, Stack } from "./dsa";

export type UserRole = "admin" | "user";
export type TravelClass = "SL" | "3A" | "2A" | "1A";
export const TRAVEL_CLASSES: TravelClass[] = ["SL", "3A", "2A", "1A"];
export const CLASS_LABEL: Record<TravelClass, string> = {
  SL: "Sleeper",
  "3A": "Third AC",
  "2A": "Second AC",
  "1A": "First AC",
};
export const FARE_MULTIPLIER: Record<TravelClass, number> = {
  SL: 1,
  "3A": 2.2,
  "2A": 3.2,
  "1A": 5.0,
};
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export function fareForClass(baseFare: number, cls: TravelClass): number {
  return Math.round((baseFare * FARE_MULTIPLIER[cls]) / 10) * 10;
}

export interface UserRecord {
  id: string;
  username: string;
  email: string;
  password: string;
  role: UserRole;
  mobile: string;
  age: number;
  createdAt: string;
}

export interface ClassSeats {
  SL: number;
  "3A": number;
  "2A": number;
  "1A": number;
}

export interface TrainRecord {
  id: string;
  name: string;
  from: string;
  to: string;
  departure: string;
  arrival: string;
  date: string;
  fare: number; // base fare = Sleeper
  classes: ClassSeats; // total seats per class
  runningDays: number[]; // 0=Sun..6=Sat
  // Legacy fields kept optional for backward-compat
  capacity?: number;
  coaches?: number;
}

export type BookingStatus = "CONFIRMED" | "WAITING" | "CANCELLED";

export interface PassengerInfo {
  name: string;
  age: number;
  gender: "Male" | "Female" | "Other";
}

export interface BookingRecord {
  pnr: string;
  userId: string;
  trainId: string;
  passengers: PassengerInfo[];
  coach: string;
  seats: string[]; // format "SL-12", "3A-5", etc.
  travelClass: TravelClass;
  status: BookingStatus;
  fare: number;
  bookedAt: string;
  cancelledAt?: string;
  waitlistPosition?: number;
}

export interface WaitlistEntry {
  pnr: string;
  trainId: string;
  userId: string;
  passengers: PassengerInfo[];
  travelClass: TravelClass;
  fare: number;
  enqueuedAt: string;
}

export class User {
  constructor(
    public id: string,
    public username: string,
    public email: string,
    private _password: string,
    public role: UserRole,
    public mobile: string,
    public age: number,
    public createdAt: string
  ) {}
  checkPassword(p: string): boolean {
    return this._password === p;
  }
  toJSON(): UserRecord {
    return { id: this.id, username: this.username, email: this.email, password: this._password, role: this.role, mobile: this.mobile, age: this.age, createdAt: this.createdAt };
  }
  static fromJSON(r: UserRecord): User {
    return new User(r.id, r.username, r.email, r.password, r.role, r.mobile, r.age, r.createdAt);
  }
}

export class Train {
  public seatArrays: Record<TravelClass, SeatArray>;
  constructor(
    public id: string,
    public name: string,
    public from: string,
    public to: string,
    public departure: string,
    public arrival: string,
    public date: string,
    public fare: number,
    public classes: ClassSeats,
    public runningDays: number[]
  ) {
    this.seatArrays = {
      SL: new SeatArray(classes.SL, "SL-"),
      "3A": new SeatArray(classes["3A"], "3A-"),
      "2A": new SeatArray(classes["2A"], "2A-"),
      "1A": new SeatArray(classes["1A"], "1A-"),
    };
  }
  get totalSeats(): number {
    return this.classes.SL + this.classes["3A"] + this.classes["2A"] + this.classes["1A"];
  }
  get availableSeats(): number {
    return (
      this.seatArrays.SL.available().length +
      this.seatArrays["3A"].available().length +
      this.seatArrays["2A"].available().length +
      this.seatArrays["1A"].available().length
    );
  }
  availableByClass(): ClassSeats {
    return {
      SL: this.seatArrays.SL.available().length,
      "3A": this.seatArrays["3A"].available().length,
      "2A": this.seatArrays["2A"].available().length,
      "1A": this.seatArrays["1A"].available().length,
    };
  }
  runsOn(d: Date | number): boolean {
    const day = typeof d === "number" ? d : d.getDay();
    return this.runningDays.includes(day);
  }
  toJSON(): TrainRecord {
    return {
      id: this.id, name: this.name, from: this.from, to: this.to,
      departure: this.departure, arrival: this.arrival, date: this.date,
      fare: this.fare, classes: this.classes, runningDays: this.runningDays,
    };
  }
  static fromJSON(r: TrainRecord, bookedByClass: Partial<Record<TravelClass, string[]>> = {}): Train {
    // Backward compat: if classes missing, derive
    const classes: ClassSeats = r.classes || {
      SL: (r.capacity || 40) * (r.coaches || 1),
      "3A": 0, "2A": 0, "1A": 0,
    };
    const runningDays = r.runningDays && r.runningDays.length ? r.runningDays : [0, 1, 2, 3, 4, 5, 6];
    const t = new Train(r.id, r.name, r.from, r.to, r.departure, r.arrival, r.date, r.fare, classes, runningDays);
    (Object.keys(t.seatArrays) as TravelClass[]).forEach((cls) => {
      const arr = bookedByClass[cls] || [];
      t.seatArrays[cls].seats.forEach((s) => {
        if (arr.includes(s.id)) s.status = "BOOKED";
      });
    });
    return t;
  }
}

export class Booking {
  constructor(
    public pnr: string,
    public userId: string,
    public trainId: string,
    public passengers: PassengerInfo[],
    public coach: string,
    public seats: string[],
    public travelClass: TravelClass,
    public status: BookingStatus,
    public fare: number,
    public bookedAt: string,
    public cancelledAt?: string,
    public waitlistPosition?: number
  ) {}
  toJSON(): BookingRecord {
    return { pnr: this.pnr, userId: this.userId, trainId: this.trainId, passengers: this.passengers, coach: this.coach, seats: this.seats, travelClass: this.travelClass, status: this.status, fare: this.fare, bookedAt: this.bookedAt, cancelledAt: this.cancelledAt, waitlistPosition: this.waitlistPosition };
  }
  static fromJSON(r: BookingRecord): Booking {
    return new Booking(r.pnr, r.userId, r.trainId, r.passengers, r.coach, r.seats, r.travelClass || "SL", r.status, r.fare, r.bookedAt, r.cancelledAt, r.waitlistPosition);
  }
}

// ---------------- Reservation Engine ----------------
export interface EngineState {
  users: UserRecord[];
  trains: TrainRecord[];
  bookings: BookingRecord[];
  waitlist: WaitlistEntry[];
  undoStack: BookingRecord[];
  currentUserId: string | null;
}

const STORAGE_KEY = "railway_reservation_system_v5";

export class ReservationEngine {
  public users = new HashMap<string, User>();
  public usersByUsername = new HashMap<string, User>();
  public trains = new HashMap<string, Train>();
  public bookings = new LinkedList<Booking>();
  public waitlist = new Queue<WaitlistEntry>();
  public undoStack = new Stack<Booking>();
  public passengerIndex = new HashMap<string, Booking[]>();

  public currentUserId: string | null = null;
  private listeners = new Set<() => void>();

  constructor() {
    this.load();
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private emit() {
    this.listeners.forEach((fn) => fn());
  }

  save(): void {
    const state: EngineState = {
      users: this.users.values().map((u) => u.toJSON()),
      trains: this.trains.values().map((t) => t.toJSON()),
      bookings: this.bookings.toArray().map((b) => b.toJSON()),
      waitlist: this.waitlist.toArray(),
      undoStack: this.undoStack.toArray().map((b) => b.toJSON()),
      currentUserId: this.currentUserId,
    };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  load(): void {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const s: EngineState = JSON.parse(raw);
      this.users = new HashMap();
      this.usersByUsername = new HashMap();
      s.users.forEach((u) => {
        const user = User.fromJSON(u);
        this.users.set(user.id, user);
        this.usersByUsername.set(user.username.toLowerCase(), user);
      });
      this.trains = new HashMap();
      const bookedByTrain = new Map<string, Partial<Record<TravelClass, string[]>>>();
      s.bookings.forEach((b) => {
        if (b.status === "CONFIRMED") {
          const cls = b.travelClass || "SL";
          const map = bookedByTrain.get(b.trainId) || {};
          const arr = map[cls] || [];
          arr.push(...b.seats);
          map[cls] = arr;
          bookedByTrain.set(b.trainId, map);
        }
      });
      s.trains.forEach((t) => {
        const train = Train.fromJSON(t, bookedByTrain.get(t.id) || {});
        this.trains.set(train.id, train);
      });
      this.bookings = LinkedList.fromArray(s.bookings.map(Booking.fromJSON));
      this.waitlist = Queue.fromArray(s.waitlist);
      this.undoStack = Stack.fromArray(s.undoStack.map(Booking.fromJSON));
      this.currentUserId = s.currentUserId;
      this.rebuildPassengerIndex();
    } catch {}
  }

  rebuildPassengerIndex(): void {
    this.passengerIndex = new HashMap();
    this.bookings.toArray().forEach((b) => {
      b.passengers.forEach((p) => {
        const key = p.name.trim().toLowerCase();
        if (!key) return;
        const arr = this.passengerIndex.get(key) || [];
        arr.push(b);
        this.passengerIndex.set(key, arr);
      });
    });
  }

  register(input: { username: string; email: string; password: string; mobile: string; age: number }) {
    const v = validateRegister(input);
    if (v) return { ok: false, error: v };
    if (this.usersByUsername.has(input.username.toLowerCase())) return { ok: false, error: "Username already exists" };
    if (this.users.values().some((u) => u.email === input.email)) return { ok: false, error: "Email already registered" };
    const user = new User(uid("U"), input.username, input.email, input.password, "user", input.mobile, input.age, new Date().toISOString());
    this.users.set(user.id, user);
    this.usersByUsername.set(user.username.toLowerCase(), user);
    this.save(); this.emit();
    return { ok: true, user };
  }

  login(username: string, password: string): { ok: true; user: User } | { ok: false; error: string } {
    const u = this.usersByUsername.get(username.toLowerCase());
    if (!u) return { ok: false, error: "User not found" };
    if (!u.checkPassword(password)) return { ok: false, error: "Invalid password" };
    this.currentUserId = u.id;
    this.save(); this.emit();
    return { ok: true, user: u };
  }

  adminLogin(username: string, password: string) {
    const r = this.login(username, password);
    if (!r.ok) return r;
    if (r.user.role !== "admin") {
      this.currentUserId = null; this.save(); this.emit();
      return { ok: false as const, error: "Not an admin account" };
    }
    return r;
  }

  logout() { this.currentUserId = null; this.save(); this.emit(); }

  currentUser(): User | null {
    if (!this.currentUserId) return null;
    return this.users.get(this.currentUserId) || null;
  }

  addTrain(input: TrainRecord & { id?: string }): { ok: true; train: Train } | { ok: false; error: string } {
    const err = validateTrain(input);
    if (err) return { ok: false, error: err };
    const id = input.id || uid("T");
    if (this.trains.has(id)) return { ok: false, error: "Train number already exists" };
    const train = new Train(id, input.name, input.from, input.to, input.departure, input.arrival, input.date, input.fare, input.classes, input.runningDays);
    this.trains.set(id, train);
    this.save(); this.emit();
    return { ok: true, train };
  }

  updateTrain(id: string, patch: Partial<TrainRecord>): { ok: true } | { ok: false; error: string } {
    const t = this.trains.get(id);
    if (!t) return { ok: false, error: "Train not found" };
    const merged = { ...t.toJSON(), ...patch } as TrainRecord;
    const err = validateTrain(merged);
    if (err) return { ok: false, error: err };
    const bookedByClass: Partial<Record<TravelClass, string[]>> = {};
    (Object.keys(t.seatArrays) as TravelClass[]).forEach((cls) => {
      bookedByClass[cls] = t.seatArrays[cls].seats.filter((s) => s.status === "BOOKED").map((s) => s.id);
    });
    const newTrain = Train.fromJSON(merged, bookedByClass);
    this.trains.set(id, newTrain);
    this.save(); this.emit();
    return { ok: true };
  }

  removeTrain(id: string): { ok: true } | { ok: false; error: string } {
    if (!this.trains.has(id)) return { ok: false, error: "Train not found" };
    this.bookings.toArray().forEach((b) => {
      if (b.trainId === id && b.status === "CONFIRMED") {
        b.status = "CANCELLED";
        b.cancelledAt = new Date().toISOString();
      }
    });
    this.trains.delete(id);
    this.save(); this.emit();
    return { ok: true };
  }

  bookTicket(input: {
    trainId: string;
    passengerCount: number;
    passengers: PassengerInfo[];
    travelClass: TravelClass;
  }): { ok: true; booking: Booking } | { ok: false; error: string } {
    const user = this.currentUser();
    if (!user) return { ok: false, error: "Not logged in" };
    const train = this.trains.get(input.trainId);
    if (!train) return { ok: false, error: "Invalid train" };
    if (input.passengerCount <= 0 || input.passengerCount > 6) return { ok: false, error: "Passenger count must be between 1 and 6" };
    if (input.passengers.length !== input.passengerCount) return { ok: false, error: "Passenger details mismatch" };
    for (const p of input.passengers) {
      const e = validatePassenger(p);
      if (e) return { ok: false, error: e };
    }
    const perHead = fareForClass(train.fare, input.travelClass);
    const fare = perHead * input.passengerCount;
    const pnr = generatePNR();
    const now = new Date().toISOString();
    const arr = train.seatArrays[input.travelClass];
    if (arr.available().length >= input.passengerCount) {
      const seats = arr.book(input.passengerCount);
      const booking = new Booking(pnr, user.id, train.id, input.passengers, input.travelClass, seats, input.travelClass, "CONFIRMED", fare, now);
      this.bookings.prepend(booking);
      this.indexBooking(booking);
      this.save(); this.emit();
      return { ok: true, booking };
    } else {
      const entry: WaitlistEntry = { pnr, trainId: train.id, userId: user.id, passengers: input.passengers, travelClass: input.travelClass, fare, enqueuedAt: now };
      this.waitlist.enqueue(entry);
      const position = this.waitlist.size;
      const booking = new Booking(pnr, user.id, train.id, input.passengers, "-", [], input.travelClass, "WAITING", fare, now, undefined, position);
      this.bookings.prepend(booking);
      this.indexBooking(booking);
      this.save(); this.emit();
      return { ok: true, booking };
    }
  }

  private indexBooking(b: Booking) {
    b.passengers.forEach((p) => {
      const key = p.name.trim().toLowerCase();
      if (!key) return;
      const arr = this.passengerIndex.get(key) || [];
      arr.push(b);
      this.passengerIndex.set(key, arr);
    });
  }

  cancelTicket(pnr: string): { ok: true } | { ok: false; error: string } {
    const booking = this.bookings.find((b) => b.pnr === pnr);
    if (!booking) return { ok: false, error: "Booking not found" };
    if (booking.status === "CANCELLED") return { ok: false, error: "Already cancelled" };
    const user = this.currentUser();
    const isAdmin = user?.role === "admin";
    if (!isAdmin && booking.userId !== user?.id) return { ok: false, error: "Not authorized" };

    if (booking.status === "CONFIRMED") {
      const train = this.trains.get(booking.trainId);
      if (train) train.seatArrays[booking.travelClass].release(booking.seats);
      booking.status = "CANCELLED";
      booking.cancelledAt = new Date().toISOString();
      this.undoStack.push(Booking.fromJSON(booking.toJSON()));
      this.processWaitlist(booking.trainId);
    } else if (booking.status === "WAITING") {
      this.waitlist.remove((w) => w.pnr === pnr);
      booking.status = "CANCELLED";
      booking.cancelledAt = new Date().toISOString();
      const remaining = this.waitlist.toArray();
      remaining.forEach((w, idx) => {
        const b = this.bookings.find((x) => x.pnr === w.pnr);
        if (b) b.waitlistPosition = idx + 1;
      });
    }
    this.save(); this.emit();
    return { ok: true };
  }

  undoCancellation(): { ok: true; booking: Booking } | { ok: false; error: string } {
    const last = this.undoStack.pop();
    if (!last) return { ok: false, error: "Nothing to undo" };
    const train = this.trains.get(last.trainId);
    if (!train) return { ok: false, error: "Train removed" };
    const needed = last.passengers.length;
    const arr = train.seatArrays[last.travelClass];
    if (arr.available().length < needed) {
      this.undoStack.push(last);
      return { ok: false, error: "No seats available to restore" };
    }
    const seats = arr.book(needed);
    last.seats = seats;
    last.status = "CONFIRMED";
    last.cancelledAt = undefined;
    this.bookings.remove((b) => b.pnr === last.pnr);
    this.bookings.prepend(last);
    this.save(); this.emit();
    return { ok: true, booking: last };
  }

  private processWaitlist(trainId: string) {
    const train = this.trains.get(trainId);
    if (!train) return;
    // Try to confirm waiting entries whose class has enough seats
    const arr = this.waitlist.toArray();
    const remaining: WaitlistEntry[] = [];
    arr.forEach((w) => {
      const seatArr = train.seatArrays[w.travelClass];
      if (seatArr.available().length >= w.passengers.length) {
        const seats = seatArr.book(w.passengers.length);
        const booking = this.bookings.find((b) => b.pnr === w.pnr);
        if (booking) {
          booking.status = "CONFIRMED";
          booking.coach = w.travelClass;
          booking.seats = seats;
          booking.waitlistPosition = undefined;
        }
      } else {
        remaining.push(w);
      }
    });
    // Rebuild queue
    this.waitlist = Queue.fromArray(remaining);
    remaining.forEach((w, idx) => {
      const b = this.bookings.find((x) => x.pnr === w.pnr);
      if (b) b.waitlistPosition = idx + 1;
    });
  }

  searchPassenger(name: string): Booking[] {
    const key = name.trim().toLowerCase();
    if (!key) return [];
    const exact = this.passengerIndex.get(key);
    if (exact) return exact;
    const out: Booking[] = [];
    this.passengerIndex.entries().forEach(([k, v]) => {
      if (k.includes(key)) out.push(...v);
    });
    return out;
  }

  searchTrain(query: string): Train[] {
    const q = query.trim().toLowerCase();
    if (!q) return this.trains.values();
    return this.trains.values().filter(
      (t) => t.id.toLowerCase().includes(q) || t.name.toLowerCase().includes(q) ||
        t.from.toLowerCase().includes(q) || t.to.toLowerCase().includes(q)
    );
  }

  bookingsForUser(userId: string): Booking[] { return this.bookings.filter((b) => b.userId === userId); }
  bookingsForTrain(trainId: string): Booking[] { return this.bookings.filter((b) => b.trainId === trainId); }

  stats() {
    const allBookings = this.bookings.toArray();
    const confirmedToday = allBookings.filter((b) => b.status === "CONFIRMED" && sameDay(b.bookedAt, new Date())).length;
    const totalPassengers = allBookings.filter((b) => b.status === "CONFIRMED").reduce((s, b) => s + b.passengers.length, 0);
    return {
      totalTrains: this.trains.size,
      totalBookings: allBookings.filter((b) => b.status !== "CANCELLED").length,
      confirmedToday,
      totalPassengers,
      waitingList: this.waitlist.size,
    };
  }

  bookingsLast7Days() {
    const out: { day: string; count: number; date: Date }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
      const count = this.bookings.toArray().filter((b) => sameDay(b.bookedAt, d) && b.status !== "CANCELLED").length;
      out.push({ day: d.toLocaleDateString(undefined, { weekday: "short" }), count, date: d });
    }
    return out;
  }

  replaceAll(state: EngineState) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    this.load(); this.emit();
  }

  dispose() { this.listeners.clear(); }
}

// ---------- Validation ----------
function validateRegister(input: { username: string; email: string; password: string; mobile: string; age: number }): string | null {
  if (!input.username || input.username.length < 3) return "Username must be at least 3 characters";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) return "Invalid email";
  if (!input.password || input.password.length < 4) return "Password must be at least 4 characters";
  if (!/^\d{10}$/.test(input.mobile)) return "Mobile must be 10 digits";
  if (!Number.isFinite(input.age) || input.age < 1 || input.age > 120) return "Invalid age";
  return null;
}
function validatePassenger(p: PassengerInfo): string | null {
  if (!p.name || p.name.trim().length < 2) return "Passenger name too short";
  if (!Number.isFinite(p.age) || p.age < 1 || p.age > 120) return `Invalid age for ${p.name}`;
  return null;
}
function validateTrain(t: Partial<TrainRecord>): string | null {
  if (!t.id || !/^\d{4,6}$/.test(t.id)) return "Train number must be 4-6 digits";
  if (!t.name || t.name.trim().length < 2) return "Train name too short";
  if (!t.from || !t.to || t.from === t.to) return "Invalid route";
  if (!/^\d{2}:\d{2}$/.test(t.departure || "") || !/^\d{2}:\d{2}$/.test(t.arrival || "")) return "Invalid time format";
  if (!t.date) return "Invalid date";
  if (!Number.isFinite(t.fare) || (t.fare as number) <= 0) return "Invalid fare";
  const c = t.classes;
  if (!c || (c.SL + c["3A"] + c["2A"] + c["1A"]) <= 0) return "At least one class must have seats";
  if (!t.runningDays || t.runningDays.length === 0) return "Select at least one running day";
  return null;
}

function uid(prefix: string): string { return `${prefix}${Math.random().toString(36).slice(2, 8).toUpperCase()}`; }
function generatePNR(): string { let s = ""; for (let i = 0; i < 10; i++) s += Math.floor(Math.random() * 10); return s; }
function sameDay(iso: string, d: Date): boolean {
  const x = new Date(iso);
  return x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth() && x.getDate() === d.getDate();
}

export const engine = new ReservationEngine();
