import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function DashboardLayout() {
  return (
    <div className="flex min-h-screen bg-slate-950">

      {/* Sidebar stays fixed in the layout */}
      <Sidebar />

      {/* Selected page renders here */}
      <main className="min-w-0 flex-1">
        <Outlet />
      </main>

    </div>
  );
}