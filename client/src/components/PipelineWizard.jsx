import React, { useState } from 'react';

const API_BASE = '/api/v1';

export function PipelineWizard({ onClose, onCreated }) {
  const [formData, setFormData] = useState({ name: '', description: '', environment: 'Development' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Pipeline name is required.');
      return;
    }
    setSubmitting(true);
    setError('');

    const token = localStorage.getItem('maskforge_token');
    const user = JSON.parse(localStorage.getItem('maskforge_user') || '{}');
    const orgId = user.organizationId || '';

    try {
      const response = await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
          ...(orgId ? { 'x-organization-id': orgId } : {})
        },
        body: JSON.stringify({
          ...formData,
          status: 'Active'
        })
      });

      const data = await response.json();
      if (data.success) {
        if (onCreated) onCreated();
        onClose();
      } else {
        setError(data.error?.message || 'Failed to create pipeline.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '32px', width: '100%', maxWidth: '500px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-heading)' }}>New Pipeline</h3>
        {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ef4444', padding: '10px 14px', borderRadius: '8px', fontSize: '14px' }}>
                {error}
            </div>
        )}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <input 
            type="text" 
            placeholder="Pipeline Name *" 
            value={formData.name} 
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            required
            style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-heading)' }}
          />
          <textarea 
            placeholder="Description" 
            value={formData.description} 
            onChange={e => setFormData({ ...formData, description: e.target.value })}
            style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-heading)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Creating...' : 'Create Pipeline'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
