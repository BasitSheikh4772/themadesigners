import { useEffect, useState } from "react";
import axios from "axios";
import logo from "./assets/logo.jpeg";
import AIBuilder from "./AIBuilder";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const tabs = [
  { id: "dashboard", label: "Dashboard" },
  { id: "ai", label: "AI Builder" },
];

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

export default function Dashboard() {
  const [campaigns, setCampaigns] = useState([]);
  const [selectedTab, setSelectedTab] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [darkMode, setDarkMode] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("dashboardDarkMode");
    if (stored) {
      setDarkMode(stored === "true");
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("dashboardDarkMode", darkMode);
  }, [darkMode]);

  useEffect(() => {
    axios
      .get(`${API_BASE}/campaigns`)
      .then((res) => {
        setCampaigns(res.data);
        setLoadError("");
      })
      .catch((err) => {
        console.error(err);
        setLoadError("Unable to connect to the campaign API. Make sure the backend is running.");
      });
  }, []);

  const totalClicks = campaigns.reduce((sum, c) => sum + (c.clicks || 0), 0);
  const totalImpressions = campaigns.reduce((sum, c) => sum + (c.impressions || 0), 0);
  const totalConversions = campaigns.reduce((sum, c) => sum + (c.conversions || 0), 0);

  const filteredCampaigns = campaigns.filter((campaign) => {
    const matchesSearch = [campaign.name, campaign.client]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || campaign.status?.toLowerCase() === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className={`min-h-screen ${darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"}`}>
      <div className="flex flex-col lg:flex-row">
        <aside className="w-full lg:w-72 bg-slate-950 text-slate-100 p-6 space-y-8">
          <div className="flex items-center gap-3">
            <img src={logo} alt="Ad Agency Logo" className="h-12 w-12 rounded-2xl object-cover" />
            <div>
              <div className="text-2xl font-semibold tracking-tight">Ad Agency</div>
              <p className="mt-1 text-sm text-slate-400">Performance & growth.</p>
            </div>
          </div>

          <nav className="space-y-3">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`w-full text-left rounded-3xl px-4 py-3 transition ${
                  selectedTab === tab.id
                    ? "bg-white text-slate-950 shadow-sm shadow-slate-900/10"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="rounded-3xl bg-slate-900 p-5 shadow-lg shadow-slate-950/20">
            <p className="text-sm text-slate-400">Live sync</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-lg font-semibold">Active</span>
              <span className="inline-flex rounded-full bg-emerald-500/15 px-3 py-1 text-sm text-emerald-300">Connected</span>
            </div>
          </div>
        </aside>

        <main className="flex-1 p-6 lg:p-10">
          {selectedTab === "dashboard" ? (
            <>
              <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Campaign Dashboard</h1>
                  <p className="mt-2 text-slate-500">Real-time campaign performance and budget tracking.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button className="rounded-3xl bg-slate-950 px-5 py-3 text-sm font-medium text-white shadow-sm shadow-slate-900/10 hover:bg-slate-900 transition">
                    New Campaign
                  </button>
                  <button className="rounded-3xl border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 hover:dark:bg-slate-800">
                    Refresh
                  </button>
                  <button
                    onClick={() => setDarkMode(!darkMode)}
                    className="rounded-3xl border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 hover:dark:bg-slate-800"
                  >
                    {darkMode ? "Light mode" : "Dark mode"}
                  </button>
                </div>
              </header>

              <section className="mt-8 grid gap-5 xl:grid-cols-3">
                <div className="rounded-3xl bg-white p-6 shadow-sm shadow-slate-200 dark:bg-slate-900 dark:shadow-slate-800">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Clicks</p>
                  <p className="mt-4 text-3xl font-semibold text-slate-950 dark:text-slate-100">{totalClicks.toLocaleString()}</p>
                  <p className="mt-2 text-sm text-emerald-600">+12.4% from last month</p>
                </div>
                <div className="rounded-3xl bg-white p-6 shadow-sm shadow-slate-200 dark:bg-slate-900 dark:shadow-slate-800">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Impressions</p>
                  <p className="mt-4 text-3xl font-semibold text-slate-950 dark:text-slate-100">{totalImpressions.toLocaleString()}</p>
                  <p className="mt-2 text-sm text-sky-600">+8.9% from last month</p>
                </div>
                <div className="rounded-3xl bg-white p-6 shadow-sm shadow-slate-200 dark:bg-slate-900 dark:shadow-slate-800">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Conversions</p>
                  <p className="mt-4 text-3xl font-semibold text-slate-950 dark:text-slate-100">{totalConversions.toLocaleString()}</p>
                  <p className="mt-2 text-sm text-amber-600">+6.2% from last month</p>
                </div>
              </section>

              <section className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-sm shadow-slate-200">
                <div className="flex-1 min-w-[220px]">
                  <label className="text-sm font-medium text-slate-700">Search campaigns</label>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-400"
                    placeholder="Search by name or client"
                  />
                </div>
                <div className="min-w-[180px]">
                  <label className="text-sm font-medium text-slate-700">Status filter</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-400"
                  >
                    <option value="all">All statuses</option>
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
              </section>

              {loadError && (
                <section className="mt-8 rounded-3xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
                  {loadError}
                </section>
              )}

              <section className="mt-8 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
                <div className="rounded-3xl bg-white p-6 shadow-sm shadow-slate-200 dark:bg-slate-900 dark:shadow-slate-800">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold text-slate-950 dark:text-slate-100">Performance Trend</h2>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Daily clicks during the active campaign period.</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">Live</span>
                  </div>

                  <div className="mt-6 h-[320px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={campaigns}>
                        <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                        <YAxis tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                        <Tooltip />
                        <Line type="monotone" dataKey="clicks" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

<div className="rounded-3xl bg-white p-6 shadow-sm shadow-slate-200 dark:bg-slate-900 dark:shadow-slate-800">
              <h2 className="text-lg font-semibold text-slate-950 dark:text-slate-100">Top Campaigns</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Most engaged campaigns this period.</p>

                  <div className="mt-6 space-y-4">
                    {campaigns.slice(0, 3).map((campaign) => (
                      <div key={campaign.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="font-semibold text-slate-950">{campaign.name || 'Untitled'}</h3>
                            <p className="mt-1 text-sm text-slate-500">{campaign.client || 'Unknown client'}</p>
                          </div>
                          <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">{campaign.status || 'Pending'}</span>
                        </div>
                        <div className="mt-4 grid grid-cols-3 gap-3 text-center text-sm text-slate-600">
                          <div>
                            <p className="font-semibold text-slate-950">{campaign.clicks ?? 0}</p>
                            <span>Clicks</span>
                          </div>
                          <div>
                            <p className="font-semibold text-slate-950">{campaign.impressions ?? 0}</p>
                            <span>Impressions</span>
                          </div>
                          <div>
                            <p className="font-semibold text-slate-950">{campaign.conversions ?? 0}</p>
                            <span>Conversions</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm shadow-slate-200">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950">Campaign Table</h2>
                    <p className="mt-1 text-sm text-slate-500">Manage campaign details and status at a glance.</p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700">{filteredCampaigns.length} Campaigns</span>
                </div>

                <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200">
                  <table className="min-w-full divide-y divide-slate-200 text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-6 py-4 text-left font-semibold uppercase tracking-wide">Campaign</th>
                        <th className="px-6 py-4 text-left font-semibold uppercase tracking-wide">Client</th>
                        <th className="px-6 py-4 text-left font-semibold uppercase tracking-wide">Budget</th>
                        <th className="px-6 py-4 text-left font-semibold uppercase tracking-wide">Clicks</th>
                        <th className="px-6 py-4 text-left font-semibold uppercase tracking-wide">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {filteredCampaigns.map((campaign) => (
                        <tr key={campaign.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-medium text-slate-900">{campaign.name || 'Untitled'}</td>
                          <td className="px-6 py-4 text-slate-600">{campaign.client || 'N/A'}</td>
                          <td className="px-6 py-4 text-slate-600">${campaign.budget ?? 0}</td>
                          <td className="px-6 py-4 text-slate-600">{campaign.clicks ?? 0}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                              campaign.status === 'Active'
                                ? 'bg-emerald-100 text-emerald-700'
                                : campaign.status === 'Paused'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-slate-100 text-slate-700'
                            }`}>
                              {campaign.status || 'Draft'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : (
            <AIBuilder />
          )}
        </main>
      </div>
    </div>
  );
}