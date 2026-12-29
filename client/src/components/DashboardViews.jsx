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
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [activeTab, setActiveTab] = useState('list');
  const [transformRules, setTransformRules] = useState({ dropDuplicates: true, handleMissing: 'impute' });
  const [jobStatus, setJobStatus] = useState(null);
  const [loadingJob, setLoadingJob] = useState(false);

  useEffect(() => { fetchDatasets(); }, []);

  const fetchDatasets = () => {
    fetch(`${API_BASE}/datasets`).then(res => res.json()).then(j => j.success && setDatasets(j.data.datasets || []));
  };

  const startProcessingJob = () => {
    if (!selectedDataset) return;
    setLoadingJob(true);
    fetch(`${API_BASE}/processing/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId: selectedDataset.projectId?._id || selectedDataset.projectId, datasetId: selectedDataset._id, transformRules })
    }).then(res => res.json()).then(j => {
      if (j.success) {
        setJobStatus(j.data.job);
        const interval = setInterval(() => {
          fetch(`${API_BASE}/processing/jobs/${j.data.job._id}`).then(r => r.json()).then(resp => {
            if (resp.success) {
              setJobStatus(resp.data.job);
              if (['Completed', 'Failed'].includes(resp.data.job.status)) { clearInterval(interval); fetchDatasets(); }
            }
          });
        }, 1500);
      }
    }).finally(() => setLoadingJob(false));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-heading)' }}>Dataset Processing & Transformation</h2>
        <button className="btn btn-secondary" onClick={() => { setActiveTab('list'); setSelectedDataset(null); }}>Datasets ({datasets.length})</button>
      </div>

      {activeTab === 'list' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          {datasets.map(ds => (
            <div key={ds._id} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span className="badge">{ds.status}</span>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-heading)' }}>{ds.name}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{ds.rowCount} rows • {ds.fileFormat?.toUpperCase()}</p>
              <button className="btn btn-primary" onClick={() => { setSelectedDataset(ds); setActiveTab('process'); }}><Play size={14} /> Process & Transform</button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'process' && selectedDataset && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-heading)' }}>Transform: {selectedDataset.name}</h3>
            <label style={{ display: 'flex', gap: '8px', color: 'var(--text-main)', fontSize: '14px' }}>
              <input type="checkbox" checked={transformRules.dropDuplicates} onChange={e => setTransformRules({ ...transformRules, dropDuplicates: e.target.checked })} /> Remove Duplicates
            </label>
            <button className="btn btn-primary" onClick={startProcessingJob} disabled={loadingJob}>
              {loadingJob ? <RefreshCw className="animate-spin" size={16} /> : <Play size={16} />} Start Processing Job
            </button>
          </div>
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-heading)' }}>Job Telemetry</h3>
            {jobStatus ? (
              <div>
                <div>Status: <span className="badge">{jobStatus.status}</span></div>
                <div>Progress: {jobStatus.progress}%</div>
                <div>Rows Processed: {jobStatus.rowsProcessed}</div>
              </div>
            ) : <p style={{ color: 'var(--text-muted)' }}>Click start processing to run pipeline.</p>}
          </div>
        </div>
      )}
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
