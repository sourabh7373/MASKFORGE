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
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    environment: 'Development',
    status: 'Active',
    visibility: 'Organization'
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEnv, setFilterEnv] = useState('All');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = () => {
    setLoading(true);
    const token = localStorage.getItem('maskforge_token');
    const user = JSON.parse(localStorage.getItem('maskforge_user') || '{}');
    const orgId = user.organizationId || '';
    
    fetch(`${API_BASE}/projects`, {
      headers: {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(orgId ? { 'x-organization-id': orgId } : {})
      }
    })
      .then(res => res.json())
      .then(j => {
        if (j.success) {
          setProjects(j.data.projects || []);
        }
      })
      .catch(err => console.error('Failed to fetch projects', err))
      .finally(() => setLoading(false));
  };

  const handleOpenCreate = () => {
    setEditingProject(null);
    setFormData({
      name: '',
      description: '',
      environment: 'Development',
      status: 'Active',
      visibility: 'Organization'
    });
    setError('');
    setShowModal(true);
  };

  const handleOpenEdit = (proj) => {
    setEditingProject(proj);
    setFormData({
      name: proj.name || '',
      description: proj.description || '',
      environment: proj.environment || 'Development',
      status: proj.status || 'Active',
      visibility: proj.visibility || 'Organization'
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Project Name is required.');
      return;
    }
    setSubmitting(true);
    setError('');

    const token = localStorage.getItem('maskforge_token');
    const user = JSON.parse(localStorage.getItem('maskforge_user') || '{}');
    const orgId = user.organizationId || '';

    const url = editingProject 
      ? `${API_BASE}/projects/${editingProject._id}`
      : `${API_BASE}/projects`;
    const method = editingProject ? 'PUT' : 'POST';

    fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(orgId ? { 'x-organization-id': orgId } : {})
      },
      body: JSON.stringify(formData)
    })
      .then(res => res.json())
      .then(j => {
        if (j.success) {
          setSuccessMsg(editingProject ? 'Project updated successfully!' : 'Project created successfully!');
          setTimeout(() => setSuccessMsg(''), 4000);
          setShowModal(false);
          fetchProjects();
        } else {
          setError(j.error?.message || 'Operation failed');
        }
      })
      .catch(err => setError(err.message || 'Network error'))
      .finally(() => setSubmitting(false));
  };

  const handleDelete = (id) => {
    const token = localStorage.getItem('maskforge_token');
    const user = JSON.parse(localStorage.getItem('maskforge_user') || '{}');
    const orgId = user.organizationId || '';

    fetch(`${API_BASE}/projects/${id}`, {
      method: 'DELETE',
      headers: {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(orgId ? { 'x-organization-id': orgId } : {})
      }
    })
      .then(res => res.json())
      .then(j => {
        if (j.success) {
          setSuccessMsg('Project deleted successfully!');
          setTimeout(() => setSuccessMsg(''), 4000);
          fetchProjects();
        } else {
          setError(j.error?.message || 'Failed to delete project');
        }
      })
      .catch(err => console.error(err))
      .finally(() => setDeleteConfirmId(null));
  };

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesEnv = filterEnv === 'All' || p.environment === filterEnv;
    return matchesSearch && matchesEnv;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-heading)' }}>Projects Management</h2>
        <button className="btn btn-primary" onClick={handleOpenCreate}><Plus size={16} /> Create Project</button>
      </div>

      {successMsg && (
        <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid #10b981', color: '#10b981', padding: '12px 16px', borderRadius: '8px', fontSize: '14px', fontWeight: '500' }}>
          {successMsg}
        </div>
      )}

      {error && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ef4444', padding: '12px 16px', borderRadius: '8px', fontSize: '14px', fontWeight: '500' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        <input 
          type="text" 
          placeholder="Search projects..." 
          value={searchTerm} 
          onChange={e => setSearchTerm(e.target.value)}
          style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-heading)', flex: 1 }}
        />
        <select 
          value={filterEnv} 
          onChange={e => setFilterEnv(e.target.value)}
          style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-heading)' }}
        >
          <option value="All">All Environments</option>
          <option value="Development">Development</option>
          <option value="Staging">Staging</option>
          <option value="Production">Production</option>
          <option value="Sandbox">Sandbox</option>
        </select>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {filteredProjects.map(p => (
          <div key={p._id} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span className="badge">{p.environment}</span>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{p.status || 'Active'}</span>
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-heading)', marginTop: '4px' }}>{p.name}</h3>
              {p.description && <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '6px' }}>{p.description}</p>}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '13px' }} onClick={() => handleOpenEdit(p)}>Edit</button>
              <button className="btn btn-danger" style={{ padding: '6px 12px', fontSize: '13px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid #ef4444' }} onClick={() => setDeleteConfirmId(p._id)}>Delete</button>
            </div>
          </div>
        ))}
        {filteredProjects.length === 0 && !loading && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            No projects found. Click "Create Project" to get started.
          </div>
        )}
      </div>
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '32px', width: '100%', maxWidth: '500px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-heading)' }}>
              {editingProject ? 'Edit Project' : 'Create New Project'}
            </h3>
            
            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ef4444', padding: '10px 14px', borderRadius: '8px', fontSize: '14px' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-heading)' }}>Project Name *</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={e => setFormData({ ...formData, name: e.target.value })} 
                  placeholder="e.g. Customer Vault Sync"
                  required
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-heading)' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-heading)' }}>Description</label>
                <textarea 
                  value={formData.description} 
                  onChange={e => setFormData({ ...formData, description: e.target.value })} 
                  placeholder="Brief description of project scope..."
                  rows={3}
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-heading)', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-heading)' }}>Environment</label>
                <select 
                  value={formData.environment} 
                  onChange={e => setFormData({ ...formData, environment: e.target.value })}
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-heading)' }}
                >
                  <option value="Development">Development</option>
                  <option value="Staging">Staging</option>
                  <option value="Production">Production</option>
                  <option value="Sandbox">Sandbox</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-heading)' }}>Status</label>
                <select 
                  value={formData.status} 
                  onChange={e => setFormData({ ...formData, status: e.target.value })}
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-heading)' }}
                >
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : (editingProject ? 'Update Project' : 'Create Project')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '32px', width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-heading)' }}>Confirm Deletion</h3>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Are you sure you want to delete this project? This will cascade-remove associated datasets and logs.</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button className="btn btn-secondary" onClick={() => setDeleteConfirmId(null)}>Cancel</button>
              <button className="btn btn-danger" style={{ background: '#ef4444', color: '#fff', border: 'none' }} onClick={() => handleDelete(deleteConfirmId)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ProfilingSection({ data, loading, error }) {
  if (loading) return <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}><RefreshCw className="animate-spin" size={24} /> Loading profiling...</div>;
  if (error) return <div style={{ padding: '20px', textAlign: 'center', color: '#ef4444' }}>Error: {error}</div>;
  if (!data) return <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No profiling data available.</div>;

  return (
    <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '24px' }}>
      <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-heading)' }}>Dataset Profile</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
        <div style={{ background: 'var(--bg-primary)', padding: '16px', borderRadius: '8px' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Total Rows</div>
          <div style={{ fontSize: '18px', fontWeight: '700' }}>{data.rowCount}</div>
        </div>
        <div style={{ background: 'var(--bg-primary)', padding: '16px', borderRadius: '8px' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Total Columns</div>
          <div style={{ fontSize: '18px', fontWeight: '700' }}>{data.columnCount}</div>
        </div>
        <div style={{ background: 'var(--bg-primary)', padding: '16px', borderRadius: '8px' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Missing Values</div>
          <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--warning)' }}>{data.missingValuesCount}</div>
        </div>
        <div style={{ background: 'var(--bg-primary)', padding: '16px', borderRadius: '8px' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Duplicates</div>
          <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--danger)' }}>{data.duplicateCount}</div>
        </div>
        <div style={{ background: 'var(--bg-primary)', padding: '16px', borderRadius: '8px' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Quality Score</div>
          <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--success)' }}>{data.qualityScore}%</div>
        </div>
      </div>
      <div>
        <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>Column Details</h4>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '8px' }}>Column</th>
                <th style={{ padding: '8px' }}>Data Type</th>
                <th style={{ padding: '8px' }}>Sensitive</th>
              </tr>
            </thead>
            <tbody>
              {data.columns.map((col, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '8px' }}>{col.columnName}</td>
                  <td style={{ padding: '8px' }}>{col.dataType}</td>
                  <td style={{ padding: '8px' }}>{col.isSensitive ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function DashboardDatasets() {
  const [datasets, setDatasets] = useState([]);
  const [projectsList, setProjectsList] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [profilingData, setProfilingData] = useState(null);
  const [loadingProfiling, setLoadingProfiling] = useState(false);
  const [profilingError, setProfilingError] = useState(null);
  const [activeTab, setActiveTab] = useState('list');
  const [transformRules, setTransformRules] = useState({ dropDuplicates: true, handleMissing: 'impute' });
  const [jobStatus, setJobStatus] = useState(null);
  const [loadingJob, setLoadingJob] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => { 
    fetchDatasets(); 
    fetchProjects();
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    if (selectedDataset && selectedDataset._id) {
      fetchDatasetProfiling(selectedDataset._id);
    } else {
      setProfilingData(null);
    }
  }, [selectedDataset]);

  const fetchDatasets = () => {
    const token = localStorage.getItem('maskforge_token');
    const userObj = JSON.parse(localStorage.getItem('maskforge_user') || '{}');
    const orgId = userObj.organizationId || '';
    let url = `${API_BASE}/datasets?`;
    if (searchQuery) url += `search=${encodeURIComponent(searchQuery)}&`;
    if (statusFilter) url += `status=${encodeURIComponent(statusFilter)}&`;

    fetch(url, {
      headers: {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(orgId ? { 'x-organization-id': orgId } : {})
      }
    }).then(res => res.json()).then(j => j.success && setDatasets(j.data.datasets || []));
  };

  const fetchProjects = () => {
    const token = localStorage.getItem('maskforge_token');
    const userObj = JSON.parse(localStorage.getItem('maskforge_user') || '{}');
    const orgId = userObj.organizationId || '';
    fetch(`${API_BASE}/projects`, {
      headers: {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(orgId ? { 'x-organization-id': orgId } : {})
      }
    }).then(res => res.json()).then(j => j.success && setProjectsList(j.data.projects || []));
  };

  const fetchDatasetProfiling = (datasetId) => {
    setLoadingProfiling(true);
    setProfilingError(null);
    const token = localStorage.getItem('maskforge_token');
    const userObj = JSON.parse(localStorage.getItem('maskforge_user') || '{}');
    const orgId = userObj.organizationId || '';
    fetch(`${API_BASE}/datasets/${datasetId}/profiling`, {
      headers: {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(orgId ? { 'x-organization-id': orgId } : {})
      }
    })
      .then(res => res.json())
      .then(j => {
        if (j.success && j.data && j.data.profiling) {
          setProfilingData(j.data.profiling);
        } else {
          setProfilingError(j.error?.message || 'Failed to load profiling data.');
        }
      })
      .catch(err => {
        console.error('Failed to fetch dataset profiling', err);
        setProfilingError('Network error while loading profiling data.');
      })
      .finally(() => setLoadingProfiling(false));
  };

  const startProcessingJob = () => {
    if (!selectedDataset) return;
    const resolvedProjectId = selectedDataset.projectId?._id || selectedDataset.projectId;
    if (!resolvedProjectId) {
      alert('Error: Selected dataset is not associated with a valid project ID.');
      return;
    }
    setLoadingJob(true);
    const token = localStorage.getItem('maskforge_token');
    const userObj = JSON.parse(localStorage.getItem('maskforge_user') || '{}');
    const orgId = userObj.organizationId || '';

    fetch(`${API_BASE}/processing/start`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(orgId ? { 'x-organization-id': orgId } : {})
      },
      body: JSON.stringify({ projectId: resolvedProjectId, datasetId: selectedDataset._id, transformRules })
    }).then(res => res.json()).then(j => {
      if (j.success) {
        setJobStatus(j.data.job);
        const interval = setInterval(() => {
          fetch(`${API_BASE}/processing/jobs/${j.data.job._id}`, {
            headers: {
              ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
              ...(orgId ? { 'x-organization-id': orgId } : {})
            }
          }).then(r => r.json()).then(resp => {
            if (resp.success) {
              setJobStatus(resp.data.job);
              if (['Completed', 'Failed'].includes(resp.data.job.status)) { clearInterval(interval); fetchDatasets(); }
            }
          });
        }, 1500);
      } else {
        alert(j.error?.message || 'Failed to start processing job');
      }
    }).finally(() => setLoadingJob(false));
  };


  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-heading)' }}>Dataset Processing & Transformation</h2>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <input 
            type="text" 
            placeholder="Search datasets..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-heading)', fontSize: '14px' }}
          />
          <select 
            value={statusFilter} 
            onChange={e => setStatusFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-heading)', fontSize: '14px' }}
          >
            <option value="">All Statuses</option>
            <option value="Ready">Ready</option>
            <option value="Processing">Processing</option>
            <option value="Masked">Masked</option>
            <option value="Error">Error</option>
          </select>
          <button className="btn btn-secondary" onClick={() => { setActiveTab('list'); setSelectedDataset(null); }}>Datasets ({datasets.length})</button>
        </div>
      </div>

      {activeTab === 'list' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          {datasets.map(ds => (
            <div key={ds._id} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge" style={{ backgroundColor: ds.status === 'Masked' ? 'rgba(16, 185, 129, 0.1)' : ds.status === 'Processing' ? 'rgba(59, 130, 246, 0.1)' : 'var(--bg-primary)', color: ds.status === 'Masked' ? 'var(--success)' : ds.status === 'Processing' ? '#3b82f6' : 'var(--text-heading)' }}>{ds.status}</span>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>ID: {ds._id.slice(-6)}</span>
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-heading)' }}>{ds.name}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{ds.rowCount} rows • {ds.fileFormat?.toUpperCase() || 'CSV'}</p>
              <button className="btn btn-primary" onClick={() => { setSelectedDataset(ds); setActiveTab('process'); }}><Play size={14} /> Process & Transform</button>
            </div>
          ))}
          {datasets.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No datasets found matching criteria.
            </div>
          )}
        </div>
      )}

      {activeTab === 'process' && selectedDataset && !selectedDataset.projectId && (
        <div style={{ background: 'rgba(234, 179, 8, 0.1)', border: '1px solid #eab308', borderRadius: '8px', padding: '16px', marginBottom: '24px' }}>
          <p style={{ color: '#854d0e', marginBottom: '12px' }}>This dataset is not associated with a project. Please select a project to proceed.</p>
          <select 
            onChange={(e) => {
              const projectId = e.target.value;
              if (!projectId) return;
              fetch(`${API_BASE}/datasets/${selectedDataset._id}/associate`, {
                method: 'POST',
                headers: { 
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${localStorage.getItem('maskforge_token')}`,
                  ...(localStorage.getItem('maskforge_org_id') ? { 'x-organization-id': localStorage.getItem('maskforge_org_id') } : {})
                },
                body: JSON.stringify({ projectId })
              }).then(r => r.json()).then(j => {
                if(j.success) {
                  setSelectedDataset(j.data.dataset);
                  alert('Dataset associated successfully!');
                } else {
                  alert(j.error?.message || 'Failed to associate');
                }
              });
            }}
            style={{ padding: '8px', width: '100%', borderRadius: '4px' }}
          >
            <option value="">Select a project...</option>
            {projectsList && projectsList.map(p => (
              <option key={p._id} value={p._id}>{p.name} ({p.environment})</option>
            ))}
          </select>
        </div>
      )}

      {activeTab === 'process' && selectedDataset && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-heading)' }}>Transform: {selectedDataset.name}</h3>
              <label style={{ display: 'flex', gap: '8px', color: 'var(--text-main)', fontSize: '14px' }}>
                <input type="checkbox" checked={transformRules.dropDuplicates} onChange={e => setTransformRules({ ...transformRules, dropDuplicates: e.target.checked })} /> Remove Duplicates
              </label>
              <button className="btn btn-primary" onClick={startProcessingJob} disabled={loadingJob}>
                {loadingJob ? <RefreshCw className="animate-spin" size={16} /> : <Play size={16} />} Start Processing Job
              </button>
            </div>
            <ProfilingSection data={profilingData} loading={loadingProfiling} error={profilingError} />
          </div>
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-heading)' }}>Job Telemetry</h3>
            {jobStatus ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>Status: <span className="badge">{jobStatus.status}</span></div>
                <div>Progress: {jobStatus.progress}%</div>
                <div>Rows Processed: {jobStatus.rowsProcessed}</div>
                {jobStatus.status === 'Completed' && <div style={{ color: 'var(--success)', fontWeight: '600' }}>✓ Masking pipeline completed successfully! Dataset status is now Masked.</div>}
                {jobStatus.status === 'Failed' && <div style={{ color: 'var(--danger)', fontWeight: '600' }}>✕ Pipeline failed: {jobStatus.errorMessage || 'Unknown error'}</div>}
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

export function DashboardTeam() {
  const [members, setMembers] = useState([]);
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [formData, setFormData] = useState({ fullName: '', email: '', role: 'Team Member' });

  const fetchTeam = () => {
    setLoading(true);
    const token = localStorage.getItem('maskforge_token');
    const userObj = JSON.parse(localStorage.getItem('maskforge_user') || '{}');
    const orgId = userObj.organizationId || (userObj.organizations && userObj.organizations[0]?.organizationId?._id) || (userObj.organizations && userObj.organizations[0]?.organizationId) || '';
    if (!orgId) { setLoading(false); return; }
    fetch(`${API_BASE}/organizations/${orgId}/members`, {
      headers: { ...(token ? { 'Authorization': `Bearer ${token}` } : {}), 'X-Organization-ID': orgId }
    })
      .then(res => res.json())
      .then(j => {
        if (j.success && j.data) {
          setMembers(j.data.members || []);
          setPendingInvitations(j.data.pendingInvitations || []);
        }
      })
      .catch(err => console.error('Failed to fetch team members', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTeam(); }, []);

  const handleOpenModal = () => {
    setFormData({ fullName: '', email: '', role: 'Team Member' });
    setError('');
    setShowModal(true);
  };

  const handleSendInvitation = (e) => {
    e.preventDefault();
    if (!formData.fullName.trim()) { setError('Full Name is required.'); return; }
    if (!formData.email.trim()) { setError('Email Address is required.'); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) { setError('Please enter a valid email address.'); return; }
    if (!formData.role) { setError('Role is required.'); return; }

    const emailLower = formData.email.trim().toLowerCase();
    if (members.some(m => m.email && m.email.toLowerCase() === emailLower) || 
        pendingInvitations.some(p => p.email && p.email.toLowerCase() === emailLower)) {
      setError('An invitation or membership already exists for this email address.');
      return;
    }

    setSubmitting(true);
    setError('');
    const token = localStorage.getItem('maskforge_token');
    const userObj = JSON.parse(localStorage.getItem('maskforge_user') || '{}');
    const orgId = userObj.organizationId || (userObj.organizations && userObj.organizations[0]?.organizationId?._id) || (userObj.organizations && userObj.organizations[0]?.organizationId) || '';

    if (!orgId) {
      setError('Active organization context is missing. Please select or create an organization.');
      setSubmitting(false);
      return;
    }

    fetch(`${API_BASE}/organizations/${orgId}/invite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { 'Authorization': `Bearer ${token}` } : {}), 'X-Organization-ID': orgId },
      body: JSON.stringify({ email: formData.email.trim(), role: formData.role })
    })
      .then(res => res.json())
      .then(j => {
        if (j.success) {
          setSuccessMsg(`Invitation successfully sent to ${formData.email.trim()}!`);
          setTimeout(() => setSuccessMsg(''), 4000);
          setShowModal(false);
          fetchTeam();
        } else {
          setError(j.error?.message || j.message || 'Failed to send invitation');
        }
      })
      .catch(err => { console.error('Invite error:', err); setError('Network error occurred while sending invitation.'); })
      .finally(() => setSubmitting(false));
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-heading)' }}>Team Members & Roles</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>Manage user access permissions and invite collaborators.</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenModal}>
          <Plus size={16} /> Invite Member
        </button>
      </div>

      {successMsg && (
        <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: 'var(--success)', padding: '12px 16px', borderRadius: '10px', fontSize: '14px' }}>
          {successMsg}
        </div>
      )}

      <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-heading)' }}>Active Members ({members.length})</h3>
        {members.map((m, i) => (
          <div key={m.id || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--bg-primary)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '700' }}>
                {(m.firstName || m.name || m.email || 'U').charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-heading)' }}>{m.firstName ? `${m.firstName} ${m.lastName || ''}` : (m.name || m.email)}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{m.email}</div>
              </div>
            </div>
            <span className="badge">{m.role}</span>
          </div>
        ))}
        {members.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>No active members found.</div>
        )}
      </div>




      {pendingInvitations.length > 0 && (
        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-heading)' }}>Pending Invitations ({pendingInvitations.length})</h3>
          {pendingInvitations.map((inv, i) => (
            <div key={inv._id || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--bg-primary)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-heading)' }}>{inv.email}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Role: {inv.role} &bull; Expires: {new Date(inv.expiresAt).toLocaleDateString()}</div>
              </div>
              <span className="badge" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning, #f59e0b)' }}>Pending</span>
            </div>
          ))}
        </div>
      )}
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '32px', width: '100%', maxWidth: '500px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-heading)' }}>
              Invite Team Member
            </h3>

            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ef4444', padding: '10px 14px', borderRadius: '8px', fontSize: '14px' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSendInvitation} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-heading)' }}>Full Name *</label>
                <input 
                  type="text" 
                  value={formData.fullName} 
                  onChange={e => setFormData({ ...formData, fullName: e.target.value })} 
                  placeholder="e.g. Sarah Connor"
                  required
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-heading)' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-heading)' }}>Email Address *</label>
                <input 
                  type="email" 
                  value={formData.email} 
                  onChange={e => setFormData({ ...formData, email: e.target.value })} 
                  placeholder="e.g. sarah@company.com"
                  required
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-heading)' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-heading)' }}>Role *</label>
                <select 
                  value={formData.role} 
                  onChange={e => setFormData({ ...formData, role: e.target.value })}
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-heading)' }}
                >
                  <option value="Organization Admin">Organization Admin</option>
                  <option value="Manager">Manager</option>
                  <option value="Team Member">Team Member</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  disabled={submitting}
                >
                  {submitting ? 'Sending...' : 'Send Invitation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

