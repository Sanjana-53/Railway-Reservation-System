import { NavLink, useNavigate } from "react-router-dom";
import { useEngine, useCurrentUser } from "../lib/store";
import {
  LayoutDashboard,
  Ticket,
  Bookmark,
  XCircle,
  Train,
  CalendarClock,
  UsersRound,
  LogOut,
  Menu,
  X,
  TrainFront,
} from "lucide-react";
import { cn } from "../utils/cn";
import { useState } from "react";
import { useToasts, Toast } from "./ui";
import UserDropdown from "./UserDropdown";
import ThemeSelector from "./ThemeSelector";

const userNav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/book", label: "Book Ticket", icon: Ticket },
];
const userConsole = [
  { to: "/bookings", label: "My Bookings", icon: Bookmark },
  { to: "/cancel", label: "Cancel Ticket", icon: XCircle },
  { to: "/trains", label: "Trains", icon: Train },
  { to: "/schedule", label: "Schedule", icon: CalendarClock },
  { to: "/waiting", label: "Waiting List", icon: UsersRound },
];


export default function Layout({ children }: { children: React.ReactNode }) {
  const engine = useEngine();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { items, dismiss } = useToasts();

  if (!user) return null;
  const logout = () => {
    engine.logout();
    navigate("/login");
  };

  const renderLink = (item: { to: string; label: string; icon: any; end?: boolean }) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.end}
      onClick={() => setOpen(false)}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
          isActive
            ? "bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/30"
            : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"
        )
      }
    >
      <item.icon className="w-4 h-4" />
      <span>{item.label}</span>
    </NavLink>
  );

  return (
    <div className="min-h-screen flex bg-[#0b1220] text-slate-200">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed md:sticky top-0 z-40 h-screen w-64 shrink-0 border-r border-slate-800 bg-[#0b1220] transition-transform md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="h-16 flex items-center gap-2 px-5 border-b border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
            <TrainFront className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-100 leading-tight">Railway</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider">Reservation</div>
          </div>
        </div>
        <nav className="p-3 space-y-1 overflow-y-auto h-[calc(100vh-12rem)]">
          {userNav.map(renderLink)}
          <div className="pt-4 pb-1 px-3 text-[10px] uppercase tracking-wider text-slate-600 font-semibold">Console</div>
          {userConsole.map(renderLink)}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-slate-800 bg-[#0b1220]">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-sky-500 flex items-center justify-center text-slate-950 font-bold text-sm">
              {user.username[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-slate-100 truncate">{user.username}</div>
              <div className="text-[11px] text-slate-500 capitalize">{user.role}</div>
            </div>
            <button onClick={logout} title="Logout" className="text-slate-400 hover:text-rose-400">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {open && <div className="fixed inset-0 bg-slate-950/60 z-30 md:hidden" onClick={() => setOpen(false)} />}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 sticky top-0 z-20 border-b border-slate-800 bg-[#0b1220]/80 backdrop-blur px-4 md:px-8 flex items-center gap-3">
          <button className="md:hidden text-slate-300" onClick={() => setOpen((o) => !o)}>
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex-1" />
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 pulse-dot" />
            Live engine
          </div>
          <div className="text-xs text-slate-400 hidden md:block">
            {new Date().toLocaleDateString(undefined, { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}
          </div>
          
          <ThemeSelector />
          
          <div className="flex items-center gap-2 pl-3 border-l border-slate-800">
            <UserDropdown />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8 overflow-x-hidden animate-fade-in">{children}</main>
      </div>

      {items.map((t) => (
        <Toast key={t.id} message={t.message} type={t.type} onClose={() => dismiss(t.id)} />
      ))}
    </div>
  );
}
