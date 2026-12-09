
import { NavLink, useNavigate } from "react-router-dom";

import {
  Activity,
  LayoutDashboard,
  Server,
  AlertTriangle,
  Settings,
  LogOut,
  ChevronRight,
  ShieldCheck,
  BarChart3,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const links = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Services",
    path: "/services",
    icon: Server,
  },
  {
    name: "Incidents",
    path: "/incidents",
    icon: AlertTriangle,
  },
  {
    name: "Analytics",
    path: "/analytics",
    icon: BarChart3,
  },
  {
    name: "Audit Logs",
    path: "/audit-logs",
    icon: ShieldCheck,
    adminOnly: true,
  },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isAdmin = user?.role?.toUpperCase() === "ADMIN";

  const visibleLinks = links.filter(
    (link) => !link.adminOnly || isAdmin
  );

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900 p-5">

      {/* Logo */}
      <div className="flex items-center gap-3 border-b border-slate-800 pb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10">
          <Activity size={23} className="text-sky-400" />
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-wide text-white">
            CloudOps
          </h1>

          <p className="text-[10px] uppercase tracking-[2px] text-slate-500">
            Infrastructure Monitor
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="mt-8">
        <p className="mb-3 px-4 text-[10px] font-semibold uppercase tracking-[2px] text-slate-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {visibleLinks.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `group flex items-center justify-between rounded-lg px-4 py-3 text-sm transition-all duration-200 ${
                  isActive
                    ? "border border-sky-500/20 bg-sky-500/10 text-sky-400"
                    : "border border-transparent text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <Icon
                      size={18}
                      className={
                        isActive
                          ? "text-sky-400"
                          : "text-slate-500 group-hover:text-white"
                      }
                    />

                    <span className="font-medium">
                      {name}
                    </span>
                  </div>

                  {isActive && (
                    <ChevronRight
                      size={15}
                      className="text-sky-400"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* User information and logout */}
      <div className="mt-auto border-t border-slate-800 pt-5">
        <div className="mb-4 flex items-center gap-3 rounded-lg bg-slate-800/60 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-500/10 text-sm font-bold text-sky-400">
            {(user?.email || "U").charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">
              {user?.email || "CloudOps User"}
            </p>

            <p className="mt-1 text-xs uppercase text-slate-500">
              {user?.role || "User"}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
