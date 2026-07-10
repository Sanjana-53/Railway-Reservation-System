import { useState } from "react";
import { getTheme, setTheme, Theme } from "../lib/theme";
import { Palette } from "lucide-react";

export default function ThemeSelector() {
  const [current, setCurrent] = useState<Theme>(getTheme());
  const [open, setOpen] = useState(false);

  const themes: { value: Theme; label: string; color: string }[] = [
    { value: "dark", label: "Dark", color: "#0b1220" },
    { value: "light", label: "Light", color: "#f1f5f9" },
    { value: "blue", label: "Blue", color: "#0a1625" },
  ];

  const changeTheme = (theme: Theme) => {
    setCurrent(theme);
    setTheme(theme);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-800/60 text-slate-300 transition"
        title="Change Theme"
      >
        <Palette className="w-4 h-4" />
        <span className="text-xs hidden md:block">Theme</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-700 bg-slate-900 shadow-xl z-50 p-2">
            {themes.map((t) => (
              <button
                key={t.value}
                onClick={() => changeTheme(t.value)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  current === t.value ? "bg-emerald-500/15 text-emerald-300" : "hover:bg-slate-800 text-slate-300"
                }`}
              >
                <div 
                  className="w-5 h-5 rounded-full border border-slate-600" 
                  style={{ backgroundColor: t.color }}
                />
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
