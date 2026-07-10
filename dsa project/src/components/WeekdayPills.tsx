import { WEEKDAYS } from "../lib/models";
import { cn } from "../utils/cn";

export default function WeekdayPills({ days, size = "md", highlightToday = false }: { days: number[]; size?: "sm" | "md"; highlightToday?: boolean }) {
  const today = new Date().getDay();
  const dim = size === "sm" ? "w-5 h-5 text-[9px]" : "w-6 h-6 text-[10px]";
  return (
    <div className="flex items-center gap-1">
      {WEEKDAYS.map((label, i) => {
        const active = days.includes(i);
        const isToday = highlightToday && i === today;
        return (
          <div
            key={i}
            title={label}
            className={cn(
              dim,
              "rounded-md flex items-center justify-center font-semibold uppercase transition",
              active
                ? isToday
                  ? "bg-emerald-500 text-slate-950 ring-2 ring-emerald-300/50"
                  : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                : "bg-slate-900/60 text-slate-600 border border-slate-800"
            )}
          >
            {label[0]}
          </div>
        );
      })}
    </div>
  );
}
