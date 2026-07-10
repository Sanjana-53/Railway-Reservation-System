# Railway Reservation System— Train Reservation System 

A full-featured, client-side train ticket reservation system built with
React 19, TypeScript, and Tailwind CSS. The project's core purpose is
academic: it demonstrates classic data structures — arrays, linked lists,
stacks, queues, and hash maps — implemented from scratch and wired into a
real reservation engine that handles booking, cancellation, waitlist
promotion, undo, and search. All state persists to `localStorage`, so the
app runs entirely in the browser with no backend server or database.

## Overview

RailBook simulates an IRCTC-style railway booking platform:

- **Users** register, log in, search trains, book tickets across four
  travel classes, and manage or cancel their bookings.
- When a class is fully booked, new requests are placed on a **FIFO
  waiting list** and automatically promoted to `CONFIRMED` as seats free up
  from cancellations.
- **Admins** manage the train catalogue (add/update/remove trains and
  schedules), monitor the waiting list, and view booking analytics.
- Every booking action funnels through a single `ReservationEngine` class
  (`src/lib/models.ts`) that owns and coordinates all the underlying data
  structures.

## Features

- **Authentication** — user sign-up/login plus a separate admin login, with role-based route protection (`admin` / `user`)
- **Train search & schedule** — search by name, route, or ID; trains only "run" on their configured weekdays (`runningDays`)
- **Multi-class booking** — Sleeper (SL), 3A, 2A, 1A, each with independent seat inventories and a class-specific fare multiplier
- **Group bookings** — 1–6 passengers per booking, with per-passenger name/age/gender validation
- **PNR generation** — every booking (confirmed or waiting) gets a unique PNR
- **Automatic waitlisting** — if a class has insufficient seats, the booking is queued instead of rejected, and shown its live queue position
- **Waitlist auto-promotion** — cancelling a confirmed ticket frees seats and immediately re-checks the queue, confirming eligible waiting passengers in order
- **Cancel + Undo** — cancel a ticket and undo the very last cancellation (single-level undo via a stack), restoring seats if still available
- **Passenger search** — look up a passenger's bookings by name (hash map index, exact + partial match)
- **Admin dashboard** — train CRUD, schedule view, waiting list view, booking stats/analytics (via Recharts), and settings
- **Persistence** — entire app state (users, trains, bookings, waitlist, undo stack) serialized to `localStorage` and rehydrated on load
- **Theming** — switchable UI themes via `ThemeSelector`

## Data Structures & Algorithms

All core structures are implemented **from scratch** (no built-in `Array.push`-as-a-queue shortcuts) in [`src/lib/dsa.ts`](src/lib/dsa.ts), then composed by the reservation engine in [`src/lib/models.ts`](src/lib/models.ts):

| Structure | Implementation | Used For | Where |
|---|---|---|---|
| **Array** | `SeatArray` — fixed-size array of `{ id, status }` seat objects | Per-class seat inventory: listing available seats, booking N seats, releasing seats on cancellation | One `SeatArray` per travel class, per train |
| **Queue** (FIFO, singly linked) | `Queue<T>` with `enqueue`/`dequeue`/`peek`/`remove` | Waiting list — passengers are confirmed in the exact order they queued | `engine.waitlist` |
| **Linked List** (singly linked) | `LinkedList<T>` with `prepend`/`append`/`find`/`filter`/`remove` | The master booking ledger — every booking (confirmed, waiting, or cancelled) is a node; new bookings are `prepend`-ed so the most recent appears first | `engine.bookings` |
| **Stack** (LIFO) | `Stack<T>` with `push`/`pop`/`peek` | Undo-cancellation history — the most recently cancelled ticket is the first one restorable | `engine.undoStack` |
| **HashMap** | `HashMap<K, V>` (thin `Map` wrapper) | O(1) lookups: users by id/username, trains by id, and a passenger-name index for fast search | `engine.users`, `engine.trains`, `engine.passengerIndex` |

### How the structures interact during core operations

- **Booking (`bookTicket`)**: checks the train's `SeatArray` for the
  requested class → if enough seats exist, books them directly (array) and
  prepends a `CONFIRMED` booking to the linked list; otherwise enqueues a
  `WaitlistEntry` (queue) and prepends a `WAITING` booking with its queue
  position.
- **Cancellation (`cancelTicket`)**: finds the booking in the linked list,
  releases its seats back into the `SeatArray`, pushes a snapshot onto the
  undo stack, then triggers `processWaitlist`.
- **Waitlist promotion (`processWaitlist`)**: walks the queue, and for
  each entry that now fits in the freed seat capacity, books seats and
  flips the matching linked-list node to `CONFIRMED`; the queue is rebuilt
  with remaining entries and their positions renumbered.
- **Undo (`undoCancellation`)**: pops the stack, re-books seats in the
  `SeatArray` if available, and re-inserts the booking at the head of the
  linked list.
- **Search**: `searchPassenger` uses the hash-map passenger index for
  O(1) exact-name lookup (falling back to a partial scan); `searchTrain`
  filters trains by id/name/route.

### Fare calculation

Each train has a base (Sleeper) fare; other classes are derived via a
fixed multiplier and rounded to the nearest 10:

| Class | Multiplier |
|---|---|
| SL (Sleeper) | 1.0× |
| 3A (Third AC) | 2.2× |
| 2A (Second AC) | 3.2× |
| 1A (First AC) | 5.0× |

## Data Model

Defined in `src/lib/models.ts`; plain records are what get persisted, and
matching classes (`User`, `Train`, `Booking`) wrap them with behavior.

- **`UserRecord`** — id, username, email, password, `role` (`admin`/`user`), mobile, age, createdAt
- **`TrainRecord`** — id, name, from, to, departure, arrival, date, base fare, `classes` (seat counts per class), `runningDays` (0=Sun…6=Sat)
- **`BookingRecord`** — pnr, userId, trainId, passengers, coach, seats, travelClass, `status` (`CONFIRMED` / `WAITING` / `CANCELLED`), fare, bookedAt, cancelledAt, waitlistPosition
- **`WaitlistEntry`** — pnr, trainId, userId, passengers, travelClass, fare, enqueuedAt
- **`PassengerInfo`** — name, age, gender

The `ReservationEngine` class is the single source of truth: it owns all
the structures above, exposes methods like `register`, `login`,
`bookTicket`, `cancelTicket`, `undoCancellation`, `searchPassenger`,
`searchTrain`, and `stats`, and persists/reloads its full state
(`EngineState`) to `localStorage` on every mutation. It also exposes a
simple `subscribe`/`emit` pub-sub so React components (via `store.ts`)
re-render when the underlying data changes.

## Tech Stack

- **React 19** + **TypeScript**
- **React Router 7** for client-side routing (falls back to `HashRouter` when opened as a local `file://` document)
- **Tailwind CSS 4** for styling
- **Recharts** for admin dashboard analytics/charts
- **lucide-react** for icons
- **Vite** for dev server and bundling (with `vite-plugin-singlefile` for single-file production builds)

## Project Structure

```
src/
├── App.tsx                    # Route definitions & auth-guarded routing
├── main.tsx                    # App entry point
├── index.css                    # Global styles
├── components/
│   ├── Layout.tsx                  # App shell (nav, sidebar, etc.)
│   ├── PaymentModal.tsx             # Booking payment/confirmation modal
│   ├── ThemeSelector.tsx             # UI theme switcher
│   ├── TicketView.tsx                 # Ticket/PNR display
│   ├── UserDropdown.tsx                # Account menu
│   ├── WeekdayPills.tsx                 # Running-days selector/display
│   └── ui.tsx                            # Shared low-level UI primitives
├── lib/
│   ├── dsa.ts                     # Core data structure implementations (Queue, LinkedList, Stack, HashMap, SeatArray)
│   ├── models.ts                    # Domain models + ReservationEngine (booking/cancel/waitlist/undo/search logic)
│   ├── seed.ts                        # Seed/sample data (users, trains) for first run
│   ├── store.ts                        # React state bindings around the engine (e.g. useCurrentUser)
│   └── theme.ts                        # Theme definitions/handling
├── pages/
│   ├── AuthPage.tsx                # Login / sign-up
│   ├── Dashboard.tsx                 # Landing dashboard
│   ├── BookTicketPage.tsx              # Search trains + book a ticket
│   ├── BookingsPage.tsx                  # My bookings + CancelTicketPage
│   ├── TrainsPage.tsx                     # Browse trains + SchedulePage
│   └── AdminPages.tsx                       # WaitingListPage + SettingsPage (admin)
└── utils/
    └── cn.ts                        # className merge helper
```

## Persistence

There is no backend — the entire application state (users, trains,
bookings, waitlist, undo stack, current session) is serialized as JSON and
stored under a single `localStorage` key (`railway_reservation_system_v5`).
On load, the engine deserializes this back into live `HashMap`/`Queue`/
`LinkedList`/`Stack` instances. `seed.ts` provides initial sample data
(demo users and trains) the first time the app runs with no saved state.

## Getting Started

### Prerequisites
- Node.js (v18 or later recommended)
- npm

### Installation

```bash
npm install
```

### Run in development

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

## Routes

| Path | Description |
|---|---|
| `/login` | Login / sign-up |
| `/` | Dashboard |
| `/book` | Book a ticket |
| `/bookings` | View my bookings |
| `/cancel` | Cancel a ticket |
| `/trains` | Browse trains |
| `/schedule` | Train schedule |
| `/waiting` | Waiting list (admin) |
| `/settings` | Settings (admin) |

## License

This project was created for educational purposes as part of a Data
Structures & Algorithms coursework/project.
