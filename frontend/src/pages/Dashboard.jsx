import { useEffect, useState, useCallback } from "react";
import { getReport } from "../services/api";
import StatsCard from "../components/StatsCard";
import UsageChart from "../components/UsageChart";

function formatDuration(seconds) {
  if (!seconds || seconds === 0) return "0s";
  if (seconds < 60) return `${seconds}s`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}

const MEDAL = ["1st", "2nd", "3rd", "4th", "5th"];

const Dashboard = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchReport = useCallback(async () => {
    try {
      const data = await getReport();
      setReport(data);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError("Could not connect to backend. Make sure the server is running on port 5000.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReport();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchReport, 30000);
    return () => clearInterval(interval);
  }, [fetchReport]);

  const topSite = report?.topSites?.[0]?.website ?? "—";

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <div className="logo-badge">⏱</div>
          <div>
            <h1>Productivity Tracker</h1>
            <p className="header-date">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
        <div className="header-right">
          <button className="refresh-btn" onClick={fetchReport} disabled={loading}>
            {loading ? "↻ Refreshing..." : "↻ Refresh"}
          </button>
          {lastUpdated && (
            <p className="last-updated">
              Updated at{" "}
              {lastUpdated.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
            </p>
          )}
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="error-banner">
          ⚠️ {error}
        </div>
      )}

      {loading && !report ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Loading your data...</p>
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="stats-grid">
            <StatsCard
              
              title="Total Time Today"
              value={formatDuration(report?.totalTime)}
              subtitle="across all websites"
            />
            <StatsCard
              
              title="Sites Visited"
              value={report?.topSites?.length ?? 0}
              subtitle="tracked today"
            />
            <StatsCard
              
              title="Top Site"
              value={topSite}
              subtitle={
                report?.topSites?.[0]
                  ? formatDuration(report.topSites[0].duration)
                  : "no data"
              }
            />
          </div>

          {/* Main Content */}
          <div className="content-grid">
            {/* Chart */}
            <div className="card chart-card">
              <div className="card-header">
                <h2>Website vs Duration</h2>
                <span className="card-tag">Top 5 Today</span>
              </div>
              {report?.topSites?.length > 0 ? (
                <UsageChart topSites={report.topSites} />
              ) : (
                <div className="empty-state">
                  <p>📊</p>
                  <p>No data yet. Start browsing with the extension installed.</p>
                </div>
              )}
            </div>

            {/* Top Sites List */}
            <div className="card list-card">
              <div className="card-header">
                <h2>Top 5 Websites</h2>
                <span className="card-tag">Ranked</span>
              </div>
              {report?.topSites?.length > 0 ? (
                <ol className="site-list">
                  {report.topSites.map((site, i) => {
                    const maxDuration = report.topSites[0].duration;
                    const pct = Math.round((site.duration / maxDuration) * 100);
                    return (
                      <li key={site.website} className="site-list-item">
                        <div className="site-list-top">
                          <span className="site-medal">{MEDAL[i]}</span>
                          <span className="site-name">{site.website}</span>
                          <span className="site-time">{formatDuration(site.duration)}</span>
                        </div>
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{ width: `${pct}%`, "--idx": i }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <div className="empty-state">
                  <p>🌐</p>
                  <p>No sites tracked today.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
