import { useState } from 'react';
import { alertsApi } from '../api';
import type { AlertWithStatus } from '@weather-alert/shared';

interface DeleteAlertModalProps {
  alert: AlertWithStatus;
  onClose: () => void;
  onSuccess: () => void;
}

function DeleteAlertModal({ alert, onClose, onSuccess }: DeleteAlertModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setLoading(true);
    setError(null);

    try {
      await alertsApi.deleteAlert(alert.id);
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to delete alert');
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
        <div className="modal-header">
          <h2 className="modal-title">Delete Alert</h2>
        </div>

        <div className="modal-body">
          {error && <div className="error-message">{error}</div>}
          
          <p style={{ marginBottom: '1rem' }}>
            Are you sure you want to delete this alert?
          </p>
          
          <div style={{ 
            backgroundColor: 'var(--gray-100)', 
            padding: '1rem', 
            borderRadius: '0.5rem',
            marginBottom: '1rem'
          }}>
            <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>
              {alert.name}
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
              📍 {alert.location.name || `${alert.location.latitude}, ${alert.location.longitude}`}
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
              📊 {alert.condition} {alert.operator === 'greater_than' ? '>' : alert.operator === 'less_than' ? '<' : '='} {alert.threshold}
            </div>
          </div>

          <p style={{ color: 'var(--danger)', fontWeight: 500 }}>
            ⚠️ This action cannot be undone.
          </p>
        </div>

        <div className="modal-footer">
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button 
            type="button" 
            className="btn btn-danger" 
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? 'Deleting...' : 'Delete Alert'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteAlertModal;

