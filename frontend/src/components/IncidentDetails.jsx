
import { useEffect, useState } from "react";
import { X, RefreshCw } from "lucide-react";

import api from "../api/axios";

import {
  getIncidentById,
  getIncidentComments,
  getIncidentHistory,
  updateIncidentStatus,
  assignIncident,
  addIncidentComment,
} from "../api/incidents";

import IncidentTimeline from "./IncidentTimeline";
import IncidentComments from "./IncidentComments";

const statusOptions = [
  "OPEN",
  "ACKNOWLEDGED",
  "IN_PROGRESS",
  "RESOLVED",
];

export default function IncidentDetails({
  incident,
  onClose,
  onUpdated,
}) {
  const [details, setDetails] = useState(incident);
  const [comments, setComments] = useState([]);
  const [history, setHistory] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(
    incident.assigned_to_id?.toString() || ""
  );
  const [selectedStatus, setSelectedStatus] = useState(
    incident.status
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadDetails = async () => {
    setLoading(true);
    setError("");

    try {
      const [detail, commentData, historyData, userData] =
        await Promise.all([
          getIncidentById(incident.id),
          getIncidentComments(incident.id),
          getIncidentHistory(incident.id),
          api.get("/users", {
            params: { page: 1, page_size: 100 },
          }),
        ]);

      setDetails(detail);
      setComments(
        Array.isArray(commentData)
          ? commentData
          : commentData.items || []
      );
      setHistory(
        Array.isArray(historyData)
          ? historyData
          : historyData.items || []
      );
      setUsers(userData.data.items || []);
      setSelectedStatus(detail.status);
      setSelectedUser(
        detail.assigned_to_id?.toString() || ""
      );
    } catch (err) {
      console.error("Incident details error:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to load incident details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetails();
  }, [incident.id]);

  const handleStatusUpdate = async () => {
    setError("");
    setMessage("");

    try {
      await updateIncidentStatus(incident.id, {
        status: selectedStatus,
      });

      setMessage("Incident status updated.");
      await loadDetails();
      onUpdated();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to update incident status."
      );
    }
  };

  const handleAssign = async () => {
    if (!selectedUser) {
      setError("Select a user before assigning.");
      return;
    }

    setError("");
    setMessage("");

    try {
      await assignIncident(incident.id, {
        assigned_to_id: Number(selectedUser),
      });

      setMessage("Incident assigned successfully.");
      await loadDetails();
      onUpdated();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to assign incident."
      );
    }
  };

  const handleAddComment = async (value) => {
    setError("");
    setMessage("");

    try {
      await addIncidentComment(incident.id, {
        comment: value,
      });

      await loadDetails();
      onUpdated();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to add comment."
      );

      throw err;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70">
      <div className="flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-slate-800 bg-slate-950">

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-slate-950 p-5">
          <div>
            <h2 className="text-lg font-bold text-white">
              Incident Details
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Incident ID: {incident.id}
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            <X size={22} />
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-400">
            <RefreshCw className="mx-auto mb-3 animate-spin" />
            Loading incident...
          </div>
        ) : (
          <div className="space-y-7 p-5">

            {error && (
              <div className="rounded-lg border border-red-800 bg-red-950 p-3 text-sm text-red-300">
                {error}
              </div>
            )}

            {message && (
              <div className="rounded-lg border border-emerald-800 bg-emerald-950 p-3 text-sm text-emerald-300">
                {message}
              </div>
            )}

            <section>
              <p className="text-xs uppercase text-slate-500">
                Incident
              </p>

              <h3 className="mt-2 text-xl font-bold text-white">
                {details.title}
              </h3>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-400">
                {details.description || "No description provided."}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-slate-900 p-3">
                  <p className="text-xs text-slate-500">
                    Severity
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {details.severity}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-900 p-3">
                  <p className="text-xs text-slate-500">
                    Service ID
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {details.service_id}
                  </p>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="font-semibold text-white">
                Update Status
              </h3>

              <div className="flex flex-wrap gap-2">
                <select
                  value={selectedStatus}
                  onChange={(event) =>
                    setSelectedStatus(event.target.value)
                  }
                  disabled={details.status === "RESOLVED"}
                  className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-3 text-sm text-white"
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                <button
                  onClick={handleStatusUpdate}
                  disabled={
                    selectedStatus === details.status ||
                    details.status === "RESOLVED"
                  }
                  className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
                >
                  Update
                </button>
              </div>

              <p className="text-xs text-slate-500">
                The backend validates allowed status transitions.
              </p>
            </section>

            <section className="space-y-3">
              <h3 className="font-semibold text-white">
                Assign Incident
              </h3>

              <div className="flex gap-2">
                <select
                  value={selectedUser}
                  onChange={(event) =>
                    setSelectedUser(event.target.value)
                  }
                  className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-3 text-sm text-white"
                >
                  <option value="">Select user</option>

                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.full_name || user.email}
                    </option>
                  ))}
                </select>

                <button
                  onClick={handleAssign}
                  disabled={!selectedUser}
                  className="rounded-lg bg-sky-600 px-4 text-sm font-semibold text-white disabled:opacity-40"
                >
                  Assign
                </button>
              </div>

              <p className="text-xs text-slate-500">
                Currently assigned to:{" "}
                {details.assigned_to_id ?? "Unassigned"}
              </p>
            </section>

            <section>
              <h3 className="mb-4 font-semibold text-white">
                Status History
              </h3>

              <IncidentTimeline history={history} />
            </section>

            <section>
              <h3 className="mb-4 font-semibold text-white">
                Comments
              </h3>

              <IncidentComments
                comments={comments}
                onAddComment={handleAddComment}
              />
            </section>

          </div>
        )}
      </div>
    </div>
  );
}
