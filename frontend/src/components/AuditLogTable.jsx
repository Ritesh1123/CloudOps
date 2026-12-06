
import {
  LogIn,
  UserPlus,
  PlusCircle,
  Pencil,
  UserCheck,
  RefreshCw,
  Power,
  LogOut,
  Eye,
} from "lucide-react";

const actionConfig = {
  LOGIN: {
    label: "LOGIN",
    color: "text-green-400 bg-green-400/10",
    icon: LogIn,
  },
  LOGOUT: {
    label: "LOGOUT",
    color: "text-slate-400 bg-slate-400/10",
    icon: LogOut,
  },
  REGISTER: {
    label: "REGISTER",
    color: "text-blue-400 bg-blue-400/10",
    icon: UserPlus,
  },
  CREATE: {
    label: "CREATE",
    color: "text-green-400 bg-green-400/10",
    icon: PlusCircle,
  },
  UPDATE: {
    label: "UPDATE",
    color: "text-yellow-400 bg-yellow-400/10",
    icon: Pencil,
  },
  ASSIGN: {
    label: "ASSIGN",
    color: "text-purple-400 bg-purple-400/10",
    icon: UserCheck,
  },
  STATUS_CHANGE: {
    label: "STATUS CHANGE",
    color: "text-orange-400 bg-orange-400/10",
    icon: RefreshCw,
  },
  DEACTIVATE: {
    label: "DEACTIVATE",
    color: "text-red-400 bg-red-400/10",
    icon: Power,
  },
};

function formatDate(date) {
  if (!date) return "N/A";

  return new Date(date).toLocaleString();
}

export default function AuditLogTable({ logs, onView }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800">
      <table className="w-full min-w-[950px] text-left text-sm">
        <thead className="bg-slate-900 text-slate-400">
          <tr>
            <th className="px-4 py-4">ID</th>
            <th className="px-4 py-4">ACTION</th>
            <th className="px-4 py-4">RESOURCE</th>
            <th className="px-4 py-4">USER ID</th>
            <th className="px-4 py-4">DESCRIPTION</th>
            <th className="px-4 py-4">TIMESTAMP</th>
            <th className="px-4 py-4">DETAILS</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-800">
          {logs.map((log) => {
            const config = actionConfig[log.action] || {
              label: log.action,
              color: "text-slate-300 bg-slate-700",
              icon: Eye,
            };

            const ActionIcon = config.icon;

            return (
              <tr
                key={log.id}
                className="text-slate-300 hover:bg-slate-900/70"
              >
                <td className="px-4 py-4 font-mono">
                  #{log.id}
                </td>

                <td className="px-4 py-4">
                  <span
                    className={`inline-flex items-center gap-2 rounded-md px-2 py-1 text-xs font-semibold ${config.color}`}
                  >
                    <ActionIcon size={14} />
                    {config.label}
                  </span>
                </td>

                <td className="px-4 py-4">
                  <div className="font-medium text-white">
                    {log.resource_type}
                  </div>
                  <div className="text-xs text-slate-500">
                    ID: {log.resource_id ?? "N/A"}
                  </div>
                </td>

                <td className="px-4 py-4 font-mono">
                  {log.user_id ?? "SYSTEM"}
                </td>

                <td className="max-w-xs px-4 py-4">
                  <p className="truncate" title={log.description}>
                    {log.description}
                  </p>
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-slate-400">
                  {formatDate(log.created_at)}
                </td>

                <td className="px-4 py-4">
                  <button
                    onClick={() => onView(log)}
                    className="rounded-md border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
                    title="View details"
                  >
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            );
          })}

          {logs.length === 0 && (
            <tr>
              <td
                colSpan="7"
                className="px-4 py-12 text-center text-slate-500"
              >
                No audit records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
