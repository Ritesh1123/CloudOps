
import { useEffect, useState } from "react";

const initialForm = {
  name: "",
  health_url: "",
  environment: "DEVELOPMENT",
  check_interval_seconds: 60,
  timeout_seconds: 10,
};

export default function ServiceForm({
  initialData,
  onSubmit,
  onCancel,
  submitting = false,
}) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name || "",
        health_url: initialData.health_url || "",
        environment: initialData.environment || "DEVELOPMENT",
        check_interval_seconds:
          initialData.check_interval_seconds ?? 60,
        timeout_seconds: initialData.timeout_seconds ?? 10,
      });
    } else {
      setForm(initialForm);
    }
  }, [initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "check_interval_seconds" ||
        name === "timeout_seconds"
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Service name is required.");
      return;
    }

    try {
      await onSubmit({
        ...form,
        name: form.name.trim(),
        health_url: form.health_url.trim(),
      });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to save service. Please try again."
      );
    }
  };

  const fieldClass =
    "w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500";

  const labelClass = "mb-1 block text-sm text-slate-300";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={labelClass}>Service Name</label>
        <input
          className={fieldClass}
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Payment API"
          required
        />
      </div>

      <div>
        <label className={labelClass}>Health URL</label>
        <input
          className={fieldClass}
          name="health_url"
          type="url"
          value={form.health_url}
          onChange={handleChange}
          placeholder="https://example.com/health"
          required
        />
      </div>

      <div>
        <label className={labelClass}>Environment</label>
        <select
          className={fieldClass}
          name="environment"
          value={form.environment}
          onChange={handleChange}
        >
          <option value="DEVELOPMENT">Development</option>
          <option value="STAGING">Staging</option>
          <option value="PRODUCTION">Production</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>
            Check Interval (seconds)
          </label>
          <input
            className={fieldClass}
            type="number"
            min="10"
            name="check_interval_seconds"
            value={form.check_interval_seconds}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label className={labelClass}>
            Timeout (seconds)
          </label>
          <input
            className={fieldClass}
            type="number"
            min="1"
            name="timeout_seconds"
            value={form.timeout_seconds}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-red-950 p-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
        >
          {submitting
            ? "Saving..."
            : initialData
              ? "Update Service"
              : "Create Service"}
        </button>
      </div>
    </form>
  );
}
