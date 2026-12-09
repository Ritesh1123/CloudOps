
import { useCallback, useEffect, useState } from "react";

import {
  Activity,
  Clock,
  Server,
  ClipboardList,
  RefreshCw,
} from "lucide-react";

import {
  getAnalyticsSummary,
  getAllServicesAnalytics,
} from "../api/analytics";

import { getRecentChecks } from "../api/dashboard";

import AnalyticsStatCard from "../components/AnalyticsStatCard";
import UptimeChart from "../components/UptimeChart";
import LatencyChart from "../components/LatencyChart";
import ServiceAnalyticsTable from "../components/ServiceAnalyticsTable";
import IncidentAnalytics from "../components/IncidentAnalytics";

export default function Analytics() {
  const [summary, setSummary] = useState(null);
  const [services, setServices] = useState([]);
  const [recentChecks, setRecentChecks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Load analytics data
  const loadAnalytics = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const [
        summaryData,
        servicesData,
        checksData,
      ] = await Promise.all([
        getAnalyticsSummary(),
        getAllServicesAnalytics(),
        getRecentChecks(),
      ]);

      setSummary(summaryData);

      setServices(
        Array.isArray(servicesData)
          ? servicesData
          : []
      );

      // Handle array or paginated response
      const checks = Array.isArray(checksData)
        ? checksData
        : checksData?.items ?? [];

      setRecentChecks(checks);

    } catch (err) {
      console.error("Analytics loading error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load analytics. Please try again."
      );

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Load analytics when page opens
  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-cyan-400">
        <div className="text-center">
          <RefreshCw
            className="mx-auto animate-spin"
            size={30}
          />

          <p className="mt-3 text-sm text-slate-400">
            Loading CloudOps analytics...
          </p>
        </div>
      </div>
    );
  }

  // Initial loading error
  if (error && !summary) {
    return (
      <div className="min-h-screen bg-slate-950 p-8">
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5">

          <p className="font-semibold text-red-400">
            Analytics could not be loaded
          </p>

          <p className="mt-2 text-sm text-slate-300">
            {error}
          </p>

          <button
            onClick={() => loadAnalytics()}
            className="mt-4 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-500"
          >
            Try Again
          </button>

        </div>
      </div>
    );
  }

  const uptime = Number(
    summary?.uptime_percentage ?? 0
  );

  const latency = Number(
    summary?.average_latency_ms ?? 0
  );

  return (
    <div className="min-h-screen bg-slate-950 p-4 text-white sm:p-6 lg:p-8">

      {/* Page Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-2xl font-bold tracking-wide">
            Analytics Overview
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Monitor service reliability, performance and incidents.
          </p>
        </div>

        <button
          onClick={() => loadAnalytics(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />

          {refreshing ? "Refreshing..." : "Refresh"}
        </button>

      </div>

      {/* Refresh Error */}
      {error && (
        <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {error} Showing the last successfully loaded data.
        </div>
      )}

      {/* Summary Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <AnalyticsStatCard
          title="Total Services"
          value={summary?.total_services ?? 0}
          subtitle="Registered services"
          icon={Server}
          color="text-cyan-400"
        />

        <AnalyticsStatCard
          title="Overall Uptime"
          value={`${uptime.toFixed(2)}%`}
          subtitle="Successful health checks"
          icon={Activity}
          color="text-emerald-400"
        />

        <AnalyticsStatCard
          title="Average Latency"
          value={`${latency.toFixed(2)} ms`}
          subtitle="Average response time"
          icon={Clock}
          color="text-yellow-400"
        />

        <AnalyticsStatCard
          title="Total Incidents"
          value={summary?.total_incidents ?? 0}
          subtitle="Recorded incidents"
          icon={ClipboardList}
          color="text-red-400"
        />

      </div>

      {/* Health Check Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">
            Total Checks
          </p>

          <h2 className="mt-2 text-2xl font-bold">
            {summary?.total_checks ?? 0}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">
            Successful Checks
          </p>

          <h2 className="mt-2 text-2xl font-bold text-emerald-400">
            {summary?.successful_checks ?? 0}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">
            Failed Checks
          </p>

          <h2 className="mt-2 text-2xl font-bold text-red-400">
            {summary?.failed_checks ?? 0}
          </h2>
        </div>

      </div>

      {/* Charts */}
      <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Uptime Chart */}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">

          <h2 className="mb-5 text-lg font-semibold">
            Service Uptime & Downtime
          </h2>

          <UptimeChart services={services} />

        </div>

        {/* Recent Latency Chart */}
        <LatencyChart checks={recentChecks} />

      </div>

      {/* Incident Analytics */}
      <div className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-5">

        <h2 className="mb-5 text-lg font-semibold">
          Incident Analytics
        </h2>

        <IncidentAnalytics summary={summary} />

      </div>

      {/* Service Analytics Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">

        <div className="mb-5">
          <h2 className="text-lg font-semibold">
            Service-wise Analytics
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Reliability and performance statistics for monitored services.
          </p>
        </div>

        <ServiceAnalyticsTable services={services} />

      </div>

    </div>
  );
}
