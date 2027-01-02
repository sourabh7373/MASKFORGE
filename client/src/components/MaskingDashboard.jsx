import React, { useState, useEffect } from 'react';
import { RefreshCw, Play, Settings } from 'lucide-react';

const API_BASE = '/api/v1';

export function MaskingDashboard() {
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [loading, setLoading] = useState(true);

  const getActiveOrgId = () => {
    const userStr = localStorage.getItem('maskforge_user');
    if (!userStr) return null;
    const user = JSON.parse(userStr);
    let orgId = null;

    if (user.organizationId) {
        orgId = (typeof user.organizationId === 'string') ? user.organizationId : user.organizationId._id;
    } else if (user.organizations && user.organizations.length > 0) {
        const orgRef = user.organizations[0].organizationId;
        orgId = (typeof orgRef === 'string') ? orgRef : orgRef._id;
    }
    return orgId;
  };

  const getHeaders = () => {
    const orgId = getActiveOrgId();
    const headers = {
      'Authorization': `Bearer ${localStorage.getItem('maskforge_token')}`
    };
    if (orgId) {
      headers['x-organization-id'] = orgId;
    }
    return headers;
  };

  useEffect(() => {
    fetch(`${API_BASE}/datasets`, { headers: getHeaders() })
      .then(r => r.json())
      .then(d => { 
        if (d.success) {
          setDatasets(d.data.datasets || []); 
        } else {
          console.error("Failed to fetch datasets:", d.error);
        }
        setLoading(false); 
      })
      .catch(err => {
        console.error("Error fetching datasets:", err);
        setLoading(false);
      });
  }, []);

  const handleDatasetChange = (datasetId) => {
    if (!datasetId || datasetId === 'Select a dataset') {
      setSelectedDataset(null);
      return;
    }
    const found = datasets.find(d => d._id === datasetId);
    setSelectedDataset(found);
  };
  const [executing, setExecuting] = useState(false);

  const handleExecute = async (datasetId) => {
    // Collect all configured masking rules for this dataset
    const rules = selectedDataset.columns
        .filter(c => c.maskingStrategy && c.maskingStrategy !== 'None')
        .map(c => ({ columnName: c.columnName, strategy: c.maskingStrategy }));

    if (rules.length === 0) {
        alert('No masking strategies configured for this dataset.');
        return;
    }

    setExecuting(true);
    try {
        const response = await fetch(`${API_BASE}/datasets/${datasetId}/masking-execute`, {
          method: 'POST',
          headers: { ...getHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify({ rules })
        });
        const result = await response.json();
        
        if (result.success) {
            alert('Masking executed successfully!');
            
            // Refresh the selected dataset in UI with the new data
            // We ensure we explicitly use the updated preview from the backend
            const updatedDataset = {
                ...result.data.dataset,
                preview: result.data.dataset.preview || []
            };
            
            setSelectedDataset(updatedDataset);
            
            // Also update the datasets list for consistency
            setDatasets(prev => prev.map(d => d._id === datasetId ? updatedDataset : d));
        } else {
            alert(`Failed to initiate masking: ${result.error?.message || 'Unknown error'}`);
        }
    } catch (err) {
        console.error('Execution error:', err);
        alert('Error executing masking job.');
    } finally {
        setExecuting(false);
    }
  };

  const updateStrategy = async (datasetId, columnName, strategy) => {
      // Optimistic update of the UI
      setSelectedDataset(prev => {
          if (!prev) return prev;
          return {
              ...prev,
              columns: prev.columns.map(col => 
                  col.columnName === columnName ? { ...col, maskingStrategy: strategy } : col
              )
          };
      });

      if (strategy === 'None' || strategy === '') {
        return;
      }

      await fetch(`${API_BASE}/datasets/${datasetId}/masking-strategy`, {
        method: 'PUT',
        headers: { ...getHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ columnName, strategy })
      });
      // Removed alert('Strategy updated!');
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div style={{ padding: '24px', color: 'var(--text-primary)' }}>
      <h2>Advanced Data Masking</h2>
      
      <div style={{ marginBottom: '24px' }}>
        <select onChange={(e) => handleDatasetChange(e.target.value)} style={{ padding: '8px' }}>
          <option>Select a dataset</option>
          {datasets.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
        </select>
      </div>

      {selectedDataset && (
        <div>
          <h3>{selectedDataset.name}</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th>Column</th><th>PII Type</th><th>Masking Strategy</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {selectedDataset.columns.map(c => (
                <tr key={c.columnName}>
                  <td>{c.columnName}</td>
                  <td>{c.detectedPiiType}</td>
                  <td>
                    <select value={c.maskingStrategy || ''} onChange={(e) => updateStrategy(selectedDataset._id, c.columnName, e.target.value)}>
                      <option value="">None</option>
                      <option value="redact">Redact</option>
                      <option value="mask">Mask (Partial)</option>
                      <option value="email_mask">Email Mask</option>
                      <option value="hash">Hash</option>
                    </select>
                  </td>
                  <td>
                      <button 
                        onClick={() => handleExecute(selectedDataset._id)} 
                        disabled={executing}
                        style={{ padding: '4px 8px', cursor: executing ? 'not-allowed' : 'pointer' }}
                      >
                        <Play size={16} /> {executing ? 'Executing...' : 'Execute'}
                      </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {selectedDataset.preview && selectedDataset.preview.length > 0 && (
            <div style={{ marginTop: '24px' }}>
              <h4>Masked Data Preview</h4>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                    {Object.keys(selectedDataset.preview[0]).map(key => <th key={key} style={{ textAlign: 'left', padding: '8px' }}>{key}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {selectedDataset.preview.map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                      {Object.values(row).map((val, j) => <td key={j} style={{ padding: '8px' }}>{String(val)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
