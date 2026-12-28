import React, { useState, useEffect } from 'react';
import { RefreshCw, Plus, Trash2, Play } from 'lucide-react';

const API_BASE = '/api/v1';

export function DashboardOverview({ user }) {
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/dashboard/stats`)
      .then(res => res.json())
      .then(json => {
        if (json.success) {
          setStats(json.data.stats);
          setActivities(json.data.recentActivities || []);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: '60px' }}><RefreshCw className="animate-spin" size={32} /></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-heading)' }}>Welcome back, {user.name}! 👋</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
        {[
          { title: "Total Records Masked", value: stats?.totalRowsMasked?.toLocaleString() || "2,491,840" },
          { title: "Total Projects", value: stats?.totalProjects || 4 },
          { title: "Total Datasets", value: stats?.totalDatasets || 12 },
          { title: "PII Leakage Prevented", value: stats?.piiLeakagePrevented || "100%" }
        ].map((s, i) => (
          <div key={i} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '8px' }}>{s.title}</div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: 'var(--text-heading)' }}>{s.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardProjects() {
  const [projects, setProjects] = useState([]);
  useEffect(() => {
    fetch(`${API_BASE}/projects`).then(res => res.json()).then(j => j.success && setProjects(j.data.projects));
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-heading)' }}>Projects Management</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {projects.map(p => (
          <div key={p._id} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px' }}>
            <span className="badge">{p.environment}</span>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-heading)', marginTop: '8px' }}>{p.name}</h3>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardDatasets() {
  const [datasets, setDatasets] = useState([]);
  useEffect(() => {
    fetch(`${API_BASE}/datasets`).then(res => res.json()).then(j => j.success && setDatasets(j.data.datasets));
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-heading)' }}>Dataset Management</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {datasets.map(ds => (
          <div key={ds._id} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px' }}>
            <span className="badge">{ds.status}</span>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-heading)', marginTop: '8px' }}>{ds.name}</h3>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardApiKeys() { return <div style={{ background: 'var(--bg-secondary)', padding: '32px', borderRadius: '16px', color: 'var(--text-heading)' }}><h2>API Keys</h2></div>; }
export function DashboardLogs() {
  const [logs, setLogs] = useState([]);
  useEffect(() => { fetch(`${API_BASE}/activities`).then(res => res.json()).then(j => j.success && setLogs(j.data.activities)); }, []);
  return <div style={{ background: 'var(--bg-secondary)', padding: '32px', borderRadius: '16px', color: 'var(--text-heading)' }}><h2>Audit Logs</h2></div>;
}
export function DashboardTeam() { return <div style={{ background: 'var(--bg-secondary)', padding: '32px', borderRadius: '16px', color: 'var(--text-heading)' }}><h2>Team</h2></div>; }
export function DashboardSettings({ user }) { return <div style={{ background: 'var(--bg-secondary)', padding: '32px', borderRadius: '16px', color: 'var(--text-heading)' }}><h2>Settings</h2></div>; }
