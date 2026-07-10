import { useState } from "react";
import { useCurrentUser } from "../lib/store";
import { useNavigate } from "react-router-dom";
import { CreditCard, LogOut, Settings } from "lucide-react";

export default function UserDropdown() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!user) return null;

  const logout = () => {
    // Simple logout
    window.location.href = "/login";
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-slate-800/60 transition"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-sky-500 flex items-center justify-center text-slate-950 font-bold text-sm">
          {user.username[0].toUpperCase()}
        </div>
        <span className="text-sm font-medium hidden md:block">{user.username}</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl z-50 overflow-hidden">
            {/* User Info */}
            <div className="px-4 py-4 border-b border-slate-700 bg-slate-950/50">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-emerald-400 to-sky-500 flex items-center justify-center text-slate-950 font-bold text-lg">
                  {user.username[0].toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-white">{user.username}</div>
                  <div className="text-sm text-slate-400">{user.email}</div>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="py-1">
              <button 
                onClick={() => { navigate("/settings"); setOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-slate-800 text-left"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                <span>Profile Settings</span>
              </button>
              <button 
                onClick={() => { navigate("/bookings"); setOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-slate-800 text-left"
              >
                <CreditCard className="w-4 h-4 text-slate-400" />
                <span>Payment History</span>
              </button>
              <div className="border-t border-slate-700 my-1" />
              <button 
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-rose-500/10 text-rose-400 text-left"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
