import { BrowserRouter, HashRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import BookTicketPage from "./pages/BookTicketPage";
import MyBookingsPage, { CancelTicketPage } from "./pages/BookingsPage";
import TrainsPage, { SchedulePage } from "./pages/TrainsPage";
import { WaitingListPage, SettingsPage } from "./pages/AdminPages";
import { useCurrentUser } from "./lib/store";

function Protected({ children }: { children: React.ReactNode }) {
  const user = useCurrentUser();
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function Public({ children }: { children: React.ReactNode }) {
  const user = useCurrentUser();
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

const Router = typeof window !== "undefined" && window.location.protocol === "file:" ? HashRouter : BrowserRouter;

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Public><AuthPage /></Public>} />
        <Route path="/" element={<Protected><Layout><Dashboard /></Layout></Protected>} />
        <Route path="/book" element={<Protected><Layout><BookTicketPage /></Layout></Protected>} />
        <Route path="/bookings" element={<Protected><Layout><MyBookingsPage /></Layout></Protected>} />
        <Route path="/cancel" element={<Protected><Layout><CancelTicketPage /></Layout></Protected>} />
        <Route path="/trains" element={<Protected><Layout><TrainsPage /></Layout></Protected>} />
        <Route path="/schedule" element={<Protected><Layout><SchedulePage /></Layout></Protected>} />
        <Route path="/waiting" element={<Protected><Layout><WaitingListPage /></Layout></Protected>} />
        <Route path="/settings" element={<Protected><Layout><SettingsPage /></Layout></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
