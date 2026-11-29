import { NavLink, useNavigate } from "react-router-dom";
import {
  Activity,
  LayoutDashboard,
  Server,
  AlertTriangle,
  Settings,
  LogOut,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const links = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Services", path: "/services", icon: Server },
  { name: "Incidents", path: "/incidents", icon: AlertTriangle },
  { name: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="flex w-64 min-h-screen flex-col border-r border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center gap-3 text-xl font-bold text-white">
        <Activity className="text-sky-400" />
        CloudOps
      </div>

      <nav className="mt-10 flex-1 space-y-2">
        {links.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-4 py-3 text-sm ${
                isActive
                  ? "bg-sky-500/10 text-sky-400"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <Icon size={18} />
            {name}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-800 pt-4">
        <p className="truncate text-sm text-white">
          {user?.email || "CloudOps User"}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {user?.role || "User"}
        </p>

        <button
          onClick={handleLogout}
          className="mt-4 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-red-400 hover:bg-red-500/10"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}