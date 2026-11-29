
import { useEffect, useState } from "react";

import {
  Activity,
  Server,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

import {
  getDashboardSummary,
  getRecentChecks,
  getDashboardServices,
} from "../api/dashboard";

import StatCard from "../components/StatCard";
import ServiceTable from "../components/ServiceTable";
import RecentChecks from "../components/RecentChecks";
import LatencyChart from "../components/LatencyChart";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [services, setServices] = useState([]);
  const [checks, setChecks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        setError("");

        const [
          summaryData,
          checksData,
          servicesData,
        ] = await Promise.all([
          getDashboardSummary(),
          getRecentChecks(),
          getDashboardServices(),
        ]);

        if (active) {
          setSummary(summaryData);
          setChecks(checksData);
          setServices(servicesData);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.detail ||
            "Unable to load dashboard data."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    // Refresh dashboard data every 30 seconds
    const interval = setInterval(loadDashboard, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading CloudOps dashboard...
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-red-400">
        <h2 className="text-xl font-semibold">
          Dashboard Error
        </h2>

        <p className="mt-2">
          {error}
        </p>
      </div>
    );
  }

  // Dashboard content
  return (
    <div className="min-h-screen bg-slate-950 p-5 text-white md:p-8">

      {/* Dashboard Header */}
      <header className="mb-8">
        <div className="flex items-center gap-3">
          <Activity className="text-sky-400" size={28} />

          <div>
            <p className="text-sm text-slate-400">
              Cloud Infrastructure
            </p>

            <h1 className="mt-1 text-3xl font-bold">
              Monitoring Dashboard
            </h1>
          </div>
        </div>

        <p className="mt-3 text-sm text-slate-400">
          Monitor your services and infrastructure health.
        </p>
      </header>

      {/* Summary Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Services"
          value={summary.total_services}
          icon={<Server />}
          description="Registered services"
        />

        <StatCard
          title="Healthy Services"
          value={summary.healthy_services}
          icon={<CheckCircle />}
          description="Currently operational"
        />

        <StatCard
          title="Unhealthy Services"
          value={summary.unhealthy_services}
          icon={<AlertTriangle />}
          description="Currently reporting failures"
        />

        <StatCard
          title="Open Incidents"
          value={summary.open_incidents}
          icon={<Activity />}
          description={`${summary.critical_incidents} critical incidents`}
        />

      </section>

      {/* Charts and System Overview */}
      <section className="mt-6 grid gap-6 xl:grid-cols-2">

        <LatencyChart checks={checks} />

        <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">

          <h2 className="font-semibold text-white">
            System Overview
          </h2>

          <div className="mt-6 space-y-5">

            <div className="flex justify-between">
              <span className="text-slate-400">
                Inactive Services
              </span>

              <span>
                {summary.inactive_services}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-400">
                Total Incidents
              </span>

              <span>
                {summary.total_incidents}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-400">
                Average Latency
              </span>

              <span>
                {summary.average_latency_ms} ms
              </span>
            </div>

          </div>
        </div>

      </section>

      {/* Service Health Table */}
      <section className="mt-6">
        <ServiceTable services={services} />
      </section>

      {/* Recent Health Checks */}
      <section className="mt-6">
        <RecentChecks checks={checks} />
      </section>

    </div>
  );
}
