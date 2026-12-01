
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import api from "../api/axios";

const initialForm = {
  title: "",
  description: "",
  service_id: "",
  severity: "MEDIUM",
};

export default function IncidentForm({
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(initialForm);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadServices = async () => {
      setLoading(true);

      try {
        const response = await api.get("/services", {
          params: {
            page: 1,
            page_size: 100,
          },
        });

        setServices(response.data.items || []);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          "Unable to load services."
        );
      } finally {
        setLoading(false);
      }
    };

    loadServices();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.service_id) {
      setError("Please select a service.");
      return;
    }

    setSubmitting(true);

    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        service_id: Number(form.service_id),
        severity: form.severity,
      });
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to create incident."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-xl rounded-xl border border-slate-700 bg-slate-950 p-6 shadow-2xl">

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">
            Create Incident
          </h2>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Incident Title
            </label>

            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              minLength={2}
              maxLength={150}
              placeholder="Database connection failure"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              required
              placeholder="Describe the incident..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Service
            </label>

            <select
              name="service_id"
              value={form.service_id}
              onChange={handleChange}
              required
              disabled={loading}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-sky-500"
            >
              <option value="">
                {loading ? "Loading services..." : "Select service"}
              </option>

              {services.map((service) => (
                <option
                  key={service.id}
                  value={service.id}
                  disabled={service.is_active === false}
                >
                  {service.name}
                  {service.is_active === false ? " (Inactive)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Severity
            </label>

            <select
              name="severity"
              value={form.severity}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-sky-500"
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </div>

          {error && (
            <div className="rounded-lg border border-red-800 bg-red-950 p-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || loading || services.length === 0}
              className="rounded-lg bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Creating..." : "Create Incident"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
