import type { EngineState, TrainRecord } from "./models";

const today = new Date();
const fmt = (offset = 0) => {
  const d = new Date(today);
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};
const isoDaysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

// Weekday shortcuts (0=Sun..6=Sat)
const DAILY = [0, 1, 2, 3, 4, 5, 6];
const NO_SUN = [1, 2, 3, 4, 5, 6];
const NO_TUE = [0, 1, 3, 4, 5, 6];
const NO_WED = [0, 1, 2, 4, 5, 6];
const NO_THU = [0, 1, 2, 3, 5, 6];
const ALT1 = [1, 3, 5];
const ALT2 = [0, 2, 4, 6];

// Shorthand train factory
function t(
  id: string, name: string, from: string, to: string,
  dep: string, arr: string, dayOffset: number, baseFare: number,
  SL: number, A3: number, A2: number, A1: number,
  days: number[]
): TrainRecord {
  return { id, name, from, to, departure: dep, arrival: arr, date: fmt(dayOffset), fare: baseFare, classes: { SL, "3A": A3, "2A": A2, "1A": A1 }, runningDays: days };
}

export const seedState: EngineState = {
  currentUserId: null,
  users: [
    { id: "UADMIN01", username: "admin", email: "admin@railway.io", password: "admin123", role: "admin", mobile: "9999999999", age: 35, createdAt: isoDaysAgo(120) },
    { id: "UUSER001", username: "arjun", email: "arjun@example.com", password: "user123", role: "user", mobile: "9876543210", age: 28, createdAt: isoDaysAgo(60) },
    { id: "UUSER002", username: "priya", email: "priya@example.com", password: "user123", role: "user", mobile: "9876500001", age: 24, createdAt: isoDaysAgo(30) },
  ],
  trains: [
    // Original 5 + new routes
    t("12951", "Rajdhani Express", "Mumbai", "New Delhi", "16:35", "08:35", 2, 1200, 80, 64, 32, 12, DAILY),
    t("12002", "Shatabdi Express", "New Delhi", "Bhopal", "06:00", "14:40", 1, 800, 80, 80, 40, 12, NO_SUN),
    t("12245", "Duronto Express", "Kolkata", "New Delhi", "12:35", "07:10", 3, 1500, 80, 48, 24, 8, ALT1),
    t("12621", "Tamil Nadu Express", "Chennai", "New Delhi", "22:00", "05:50", 4, 1100, 144, 64, 24, 8, DAILY),
    t("12137", "Punjab Mail", "Mumbai", "Firozpur", "19:40", "04:55", 5, 950, 120, 64, 24, 8, DAILY),

    // NEW: Patna ↔ Delhi routes (Multiple options)
    t("12393", "Sampoorna Kranti Express", "Patna", "New Delhi", "17:00", "07:40", 1, 1350, 144, 72, 32, 12, DAILY),
    t("12423", "Dibrugarh Rajdhani", "Patna", "New Delhi", "19:20", "08:50", 2, 1800, 0, 64, 40, 16, NO_TUE),
    t("13201", "Rajendra Nagar Express", "Patna", "New Delhi", "23:45", "12:10", 3, 1100, 120, 64, 24, 8, DAILY),
    t("12565", "Bihar Sampark Kranti", "Patna", "New Delhi", "08:30", "21:50", 4, 1250, 144, 64, 24, 8, NO_WED),
    t("13257", "Jan Sadharan Express", "Patna", "New Delhi", "15:55", "04:50", 5, 950, 160, 0, 0, 0, DAILY),
    t("12367", "Vikramshila Express", "Patna", "New Delhi", "20:40", "08:10", 6, 1280, 144, 64, 24, 8, DAILY),
    t("13237", "Patna Express", "Patna", "New Delhi", "11:50", "03:50", 0, 1050, 120, 56, 20, 8, ALT1),

    // NEW: Amritsar ↔ Delhi routes (Multiple options)
    t("12497", "Shan-e-Punjab Express", "Amritsar", "New Delhi", "15:10", "22:50", 1, 850, 120, 64, 24, 8, DAILY),
    t("12903", "Golden Temple Mail", "Amritsar", "Mumbai", "21:25", "12:45", 2, 1450, 144, 72, 32, 12, DAILY),
    t("12459", "Asr Ndls Express", "Amritsar", "New Delhi", "08:40", "17:30", 3, 780, 100, 48, 20, 8, NO_THU),
    t("14631", "Dehradun Express", "Amritsar", "New Delhi", "20:00", "05:40", 4, 920, 110, 56, 24, 8, DAILY),
    t("12413", "Pooja SF Express", "Amritsar", "Jaipur", "17:20", "09:50", 5, 1050, 120, 64, 24, 8, ALT2),
    t("14615", "Asr Lko Express", "Amritsar", "New Delhi", "19:35", "04:20", 6, 890, 130, 60, 22, 8, DAILY),
    t("12421", "Asr Ned Express", "Amritsar", "New Delhi", "14:30", "22:45", 0, 820, 110, 52, 18, 8, ALT2),

    // More routes
    t("12301", "Howrah Rajdhani", "New Delhi", "Howrah", "16:50", "10:05", 1, 1800, 0, 64, 32, 12, DAILY),
    t("12627", "Karnataka Express", "Bangalore", "New Delhi", "21:00", "13:40", 2, 2100, 144, 64, 24, 8, DAILY),
    t("12957", "Swarna Jayanti Rajdhani", "Ahmedabad", "New Delhi", "17:40", "10:55", 3, 1800, 0, 64, 32, 12, NO_TUE),
    t("12625", "Kerala Express", "Trivandrum", "New Delhi", "11:00", "13:40", 4, 2200, 144, 64, 24, 8, DAILY),
    t("12450", "Goa Sampark Kranti", "Hazrat Nizamuddin", "Madgaon", "06:20", "09:20", 5, 1950, 0, 64, 32, 12, NO_WED),
  ],
  bookings: [],
  waitlist: [],
  undoStack: [],
};