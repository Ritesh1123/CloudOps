import { useEffect, useState } from "react";
import {
  Activity,
  Server,
  AlertTriangle,
  CheckCircle,
  Gauge,
  LayoutDashboard,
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

        const [summaryData, checksData, servicesData] =
          await Promise.all([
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
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    const interval = setInterval(loadDashboard, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-white">
        Loading CloudOps dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 border-r border-slate-800 bg-slate-900 p-6 md:block">
          <div className="flex items-center gap-3 text-xl font-bold">
            <Activity className="text-sky-400" />
            CloudOps
          </div>

          <nav className="mt-10">
            <div className="flex items-center gap-3 rounded-lg bg-sky-500/10 px-4 py-3 text-sky-400">
              <LayoutDashboard size={18} />
              Dashboard
            </div>
          </nav>
        </aside>

        <main className="min-w-0 flex-1 p-5 md:p-8">
          <header className="mb-8">
            <p className="text-sm text-slate-400">Cloud infrastructure</p>
            <h1 className="mt-1 text-3xl font-bold">Monitoring Dashboard</h1>
            <p className="mt-2 text-sm text-slate-400">
              Monitor your services and infrastructure health.
            </p>
          </header>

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

          <section className="mt-6 grid gap-6 xl:grid-cols-2">
            <LatencyChart checks={checks} />

            <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
              <h2 className="font-semibold">System Overview</h2>
              <div className="mt-6 space-y-5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Inactive Services</span>
                  <span>{summary.inactive_services}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Incidents</span>
                  <span>{summary.total_incidents}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Average Latency</span>
                  <span>{summary.average_latency_ms} ms</span>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6">
            <ServiceTable services={services} />
          </section>

          <section className="mt-6">
            <RecentChecks checks={checks} />
          </section>
        </main>
      </div>
    </div>
  );
}