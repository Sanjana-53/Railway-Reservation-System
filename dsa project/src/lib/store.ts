import { useEffect, useSyncExternalStore } from "react";
import { engine } from "./models";
import { seedState } from "./seed";

// Seed on first load only
// Clear any older versions and seed v5 if empty
["railway_reservation_system_v1", "railway_reservation_system_v2", "railway_reservation_system_v3", "railway_reservation_system_v4"].forEach((k) => localStorage.removeItem(k));
if (!localStorage.getItem("railway_reservation_system_v5")) {
  engine.replaceAll(seedState);
}

let tick = 0;
engine.subscribe(() => {
  tick++;
});

export function useEngine() {
  const v = useSyncExternalStore(
    (cb) => engine.subscribe(cb),
    () => tick
  );
  // keep React aware
  void v;
  return engine;
}

export function useCurrentUser() {
  const e = useEngine();
  // trigger re-render on change
  useEffect(() => {}, [e]);
  return e.currentUser();
}
