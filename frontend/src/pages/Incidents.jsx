
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  RefreshCw,
  Search,
  AlertTriangle,
} from "lucide-react";

import {
  getIncidents,
  createIncident,
} from "../api/incidents";

import IncidentStats from "../components/IncidentStats";
import IncidentTable from "../components/IncidentTable";
import IncidentForm from "../components/IncidentForm";
import IncidentDetails from "../components/IncidentDetails";

export default function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);

  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadIncidents = async (showLoader = true) => {
    if (showLoader) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }

    setError("");

    try {
      const response = await getIncidents({
        page: 1,
        page_size: 100,
      });

      setIncidents(response.items || []);
    } catch (err) {
      console.error("Incident loading error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load incidents."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadIncidents();
  }, []);

  const handleCreateIncident = async (data) => {
    await createIncident(data);

    setShowForm(false);
    setSuccess("Incident created successfully.");

    await loadIncidents(false);
  };

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const matchesSearch =
        incident.title
          ?.toLowerCase()
          .includes(search.toLowerCase());

      const matchesSeverity =
        severityFilter === "ALL" ||
        incident.severity === severityFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        incident.status === statusFilter;

      return (
        matchesSearch &&
        matchesSeverity &&
        matchesStatus
      );
    });
  }, [
    incidents,
    search,
    severityFilter,
    statusFilter,
  ]);

  return (
    <div className="min-h-screen bg-slate-950 p-5 text-white md:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-sky-400" size={25} />

            <h1 className="text-2xl font-bold">
              Incident Management
            </h1>
          </div>

          <p className="mt-2 text-sm text-slate-400">
            Track, investigate and manage application incidents.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => loadIncidents(false)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-3 text-sm text-slate-300 hover:bg-slate-800"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-3 text-sm font-semibold text-white hover:bg-cyan-500"
          >
            <Plus size={18} />
            Create Incident
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="mb-5 rounded-lg border border-red-800 bg-red-950 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-lg border border-emerald-800 bg-emerald-950 p-4 text-sm text-emerald-300">
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="mb-8">
        <IncidentStats incidents={incidents} />
      </div>

      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3 lg:flex-row">

        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search incidents by title..."
            className="w-full rounded-lg border border-slate-800 bg-slate-900 py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-sky-500"
          />
        </div>

        <select
          value={severityFilter}
          onChange={(event) =>
            setSeverityFilter(event.target.value)
          }
          className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white"
        >
          <option value="ALL">All Severities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="CRITICAL">Critical</option>
        </select>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
          className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white"
        >
          <option value="ALL">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="ACKNOWLEDGED">Acknowledged</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
        </select>
      </div>

      {/* Incident table */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-white">
            Registered Incidents
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Incidents reported across your registered services
          </p>
        </div>

        <span className="text-xs text-slate-400">
          {filteredIncidents.length} results
        </span>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-12 text-center text-slate-400">
          Loading incidents...
        </div>
      ) : (
        <IncidentTable
          incidents={filteredIncidents}
          onView={(incident) => {
            setSuccess("");
            setSelectedIncident(incident);
          }}
        />
      )}

      {/* Create form */}
      {showForm && (
        <IncidentForm
          onClose={() => setShowForm(false)}
          onSubmit={handleCreateIncident}
        />
      )}

      {/* Incident details */}
      {selectedIncident && (
        <IncidentDetails
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
          onUpdated={() => loadIncidents(false)}
        />
      )}

    </div>
  );
}
