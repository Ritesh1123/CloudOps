
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Plus,
  RefreshCw,
  Server,
  Eye,
  Pencil,
  Power,
  X,
} from "lucide-react";

import {
  getServices,
  createService,
  updateService,
} from "../api/services";

import ServiceForm from "../components/ServiceForm";
import ServiceDetails from "../components/ServiceDetails";
import api from "../api/axios";

function StatusBadge({ status }) {
  const value = String(status || "UNKNOWN").toUpperCase();

  const styles = {
    UP: "bg-emerald-950 text-emerald-400 border-emerald-800",
    DOWN: "bg-red-950 text-red-400 border-red-800",
    UNKNOWN: "bg-slate-800 text-slate-300 border-slate-700",
  };

  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-semibold ${
        styles[value] || styles.UNKNOWN
      }`}
    >
      {value}
    </span>
  );
}

function SummaryCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <Icon size={20} className="text-cyan-400" />
      </div>

      <p className="mt-3 text-3xl font-bold text-white">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-700 bg-slate-950 p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            {title}
          </h2>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white"
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadServices = useCallback(async (showLoader = true) => {
    if (showLoader) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }

    setError("");

    try {
      const response = await getServices();

      // Supports a direct array or common paginated responses.
      const records = Array.isArray(response)
        ? response
        : response?.items ??
          response?.services ??
          response?.results ??
          [];

      if (!Array.isArray(records)) {
        throw new Error("Unexpected services API response.");
      }

      setServices(records);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to load services."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const summary = useMemo(() => {
    const activeServices = services.filter(
      (service) => service.is_active !== false
    );

    const inactiveServices = services.filter(
      (service) => service.is_active === false
    );

    const healthyServices = activeServices.filter(
      (service) =>
        String(service.current_status).toUpperCase() === "UP"
    );

    const unhealthyServices = activeServices.filter(
      (service) =>
        String(service.current_status).toUpperCase() === "DOWN"
    );

    return {
      total: services.length,
      healthy: healthyServices.length,
      unhealthy: unhealthyServices.length,
      inactive: inactiveServices.length,
    };
  }, [services]);

  const openCreateForm = () => {
    setEditingService(null);
    setShowForm(true);
    setSuccess("");
  };

  const openEditForm = (service) => {
    setEditingService(service);
    setShowForm(true);
    setSuccess("");
  };

  const closeForm = () => {
    if (submitting) return;

    setShowForm(false);
    setEditingService(null);
  };

  const handleSaveService = async (formData) => {
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      if (editingService) {
        await updateService(editingService.id, formData);
        setSuccess("Service updated successfully.");
      } else {
        await createService(formData);
        setSuccess("Service created successfully.");
      }

      setShowForm(false);
      setEditingService(null);

      await loadServices(false);
    } catch (err) {
      throw err;
    } finally {
      setSubmitting(false);
    }
  };


const handleDeactivate = async (service) => {
  const confirmed = window.confirm(
    `Are you sure you want to deactivate "${service.name}"?`
  );

  if (!confirmed) return;

  setError("");
  setSuccess("");

  try {
    await api.patch(`/services/${service.id}/deactivate`);

    setSuccess("Service deactivated successfully.");

    await loadServices(false);
  } catch (err) {
    setError(
      err.response?.data?.detail ||
      "Unable to deactivate service."
    );
  }
};


  const formatDate = (date) => {
    if (!date) return "Never";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid date";
    }

    return parsedDate.toLocaleString();
  };

  return (
    <div className="min-h-screen bg-slate-950 p-5 text-white md:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Server className="text-cyan-400" size={24} />

            <h1 className="text-2xl font-bold">
              Service Management
            </h1>
          </div>

          <p className="mt-2 text-sm text-slate-400">
            Register, monitor and manage your application services.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => loadServices(false)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={openCreateForm}
            className="flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold hover:bg-cyan-500"
          >
            <Plus size={17} />
            Add Service
          </button>
        </div>
      </div>

      {/* Notifications */}
      {success && (
        <div className="mb-5 rounded-lg border border-emerald-800 bg-emerald-950 p-3 text-sm text-emerald-300">
          {success}
        </div>
      )}

      {error && (
        <div className="mb-5 rounded-lg border border-red-800 bg-red-950 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Summary cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Services"
          value={summary.total}
          icon={Server}
          description="All registered services"
        />

        <SummaryCard
          title="Healthy Services"
          value={summary.healthy}
          icon={CheckCircle}
          description="Active services reporting UP"
        />

        <SummaryCard
          title="Unhealthy Services"
          value={summary.unhealthy}
          icon={AlertTriangle}
          description="Active services reporting DOWN"
        />

        <SummaryCard
          title="Inactive Services"
          value={summary.inactive}
          icon={Activity}
          description="Services excluded from monitoring"
        />
      </div>

      {/* Services table */}
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        <div className="border-b border-slate-800 p-5">
          <h2 className="font-semibold">Registered Services</h2>
          <p className="mt-1 text-xs text-slate-500">
            Services configured for health monitoring
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-400">
            Loading services...
          </div>
        ) : services.length === 0 ? (
          <div className="p-10 text-center">
            <Server
              size={32}
              className="mx-auto mb-3 text-slate-600"
            />
            <p className="text-slate-300">
              No services registered yet.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Click Add Service to register your first service.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-950 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-4">Service</th>
                  <th className="px-5 py-4">Environment</th>
                  <th className="px-5 py-4">Health URL</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Last Checked</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {services.map((service) => (
                  <tr
                    key={service.id}
                    className="hover:bg-slate-800/50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">
                        {service.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        ID: {service.id}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {service.environment}
                    </td>

                    <td className="max-w-xs truncate px-5 py-4 text-slate-400">
                      {service.health_url}
                    </td>

                    <td className="px-5 py-4">
                      {service.is_active === false ? (
                        <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs text-slate-400">
                          INACTIVE
                        </span>
                      ) : (
                        <StatusBadge
                          status={service.current_status}
                        />
                      )}
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-400">
                      {formatDate(service.last_checked_at)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          title="View details"
                          onClick={() => setSelectedService(service)}
                          className="text-cyan-400 hover:text-cyan-300"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          title="Edit service"
                          onClick={() => openEditForm(service)}
                          className="text-amber-400 hover:text-amber-300"
                        >
                          <Pencil size={17} />
                        </button>

                        {service.is_active !== false && (
                          <button
                            title="Deactivate service"
                            onClick={() => handleDeactivate(service)}
                            className="text-red-400 hover:text-red-300"
                          >
                            <Power size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit dialog */}
      {showForm && (
        <Modal
          title={
            editingService ? "Edit Service" : "Add New Service"
          }
          onClose={closeForm}
        >
          <ServiceForm
            initialData={editingService}
            onSubmit={handleSaveService}
            onCancel={closeForm}
            submitting={submitting}
          />
        </Modal>
      )}

      {/* Service details dialog */}
      {selectedService && (
        <ServiceDetails
          service={selectedService}
          onClose={() => setSelectedService(null)}
        />
      )}
    </div>
  );
}
