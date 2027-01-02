import React, { useState, useEffect } from 'react';
import { RefreshCw, Check, X, Edit2, MessageSquare, AlertCircle } from 'lucide-react';

const API_BASE = '/api/v1';

export function DashboardClassification() {
  const [classifications, setClassifications] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => { console.log('[DEBUG] ClassificationDashboard: Component mounted, checking orgId');
    fetchData();
  }, []);

  const getActiveOrgId = () => {
    const userStr = localStorage.getItem('maskforge_user');
    if (!userStr) {
        console.error('[DEBUG] ClassificationDashboard: No user in localStorage');
        return null;
    }
    const user = JSON.parse(userStr);
    console.log('[DEBUG] ClassificationDashboard: User from local storage:', user);

    let orgId = null;

    if (user.organizationId) {
        orgId = (typeof user.organizationId === 'string') ? user.organizationId : user.organizationId._id;
    } else if (user.organizations && user.organizations.length > 0) {
        const orgRef = user.organizations[0].organizationId;
        orgId = (typeof orgRef === 'string') ? orgRef : orgRef._id;
    }

    console.log('[DEBUG] ClassificationDashboard: Resolved OrgID:', orgId);

    if (!orgId) {
      console.error('[DEBUG] ClassificationDashboard: Active organization context is missing or invalid.');
      return null;
    }

    return orgId;
  };



  const fetchData = async () => {
    setLoading(true);
    
    
    const orgId = getActiveOrgId(); console.log('[DEBUG] ClassificationDashboard: Resolved OrgID:', orgId);
    console.log('ClassificationDashboard: Using OrgID', orgId);


    if (!orgId) {
      console.error('No organization ID found for user');
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('maskforge_token');
    
    try {
      const headers = { 
        'x-organization-id': orgId,
        'Authorization': `Bearer ${token}`
      };
      
      const [classRes, statsRes] = await Promise.all([
        fetch(`${API_BASE}/classifications`, { headers }).then(r => r.json()),
        fetch(`${API_BASE}/classifications/statistics`, { headers }).then(r => r.json())
      ]);
      
      if (classRes.success) setClassifications(classRes.data.classifications);
      if (statsRes.success) {
        const statsObj = statsRes.data.stats.reduce((acc, s) => {
          const key = s._id.toLowerCase().replace(/ /g, '_');
          acc[key] = s.count;
          return acc;
        }, {});
        // Ensure pending is set correctly
        if (!statsObj.pending_review) statsObj.pending_review = 0;
        setStats({ ...statsObj, pending: statsObj.pending_review });
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleAction = async (id, action, comment) => {
    const orgId = getActiveOrgId(); console.log('[DEBUG] ClassificationDashboard: Resolved OrgID:', orgId);
      
    if (!orgId) return;

    const token = localStorage.getItem('maskforge_token');
    await fetch(`${API_BASE}/classifications/${id}/review`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'x-organization-id': orgId
      },
      body: JSON.stringify({ action, reviewComments: comment })
    });
    fetchData();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <h2 style={{ fontSize: '24px', fontWeight: '700' }}>Sensitive Data Classification</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <div style={{ background: 'var(--bg-secondary)', padding: '20px', borderRadius: '12px' }}>
            <div style={{ color: 'var(--text-muted)' }}>Pending Reviews</div>
            <div style={{ fontSize: '24px', fontWeight: '800' }}>{stats.pending || 0}</div>
        </div>
      </div>

      <div style={{ background: 'var(--bg-secondary)', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
              <th style={{ padding: '12px' }}>Dataset</th>
              <th style={{ padding: '12px' }}>Column</th>
              <th style={{ padding: '12px' }}>Suggested</th>
              <th style={{ padding: '12px' }}>Final</th>
              <th style={{ padding: '12px' }}>Status</th>
              <th style={{ padding: '12px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {classifications.map(c => (
              <tr key={c._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '12px' }}>{c.datasetId}</td>
                <td style={{ padding: '12px' }}>{c.columnName}</td>
                <td style={{ padding: '12px' }}>{c.suggestedClassification}</td>
                <td style={{ padding: '12px' }}>{c.finalClassification || 'Pending'}</td>
                <td style={{ padding: '12px' }}><span className="badge">{c.reviewStatus}</span></td>
                <td style={{ padding: '12px', display: 'flex', gap: '8px' }}>
                  <button onClick={() => handleAction(c._id, 'APPROVE')} className="btn btn-secondary" style={{ padding: '4px 8px' }}><Check size={16} /></button>
                  <button onClick={() => handleAction(c._id, 'REJECT')} className="btn btn-secondary" style={{ padding: '4px 8px' }}><X size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
