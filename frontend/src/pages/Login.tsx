import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface LoginProps {
  onLogin: (email: string) => void;
}

function Login({ onLogin }: LoginProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDemoLogin = () => {
    setLoading(true);
    // Simulate API call delay
    setTimeout(() => {
      onLogin('demo@weatheralert.com');
      navigate('/');
    }, 500);
  };

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    
    setLoading(true);
    setTimeout(() => {
      onLogin(email.trim());
      navigate('/');
    }, 500);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '2rem'
    }}>
      <div className="card" style={{ maxWidth: '450px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🌤️</h1>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            Weather Alert System
          </h2>
          <p style={{ color: 'var(--gray-600)', fontSize: '0.95rem' }}>
            Get notified when weather conditions meet your criteria
          </p>
        </div>

        {/* Demo Login Section */}
        <div style={{
          padding: '1.5rem',
          background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
          borderRadius: '0.5rem',
          marginBottom: '1.5rem',
          border: '2px dashed var(--primary-color)'
        }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--primary-color)', textAlign: 'center' }}>
            🎯 Quick Demo Access
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '1rem', textAlign: 'center' }}>
            Click below to try the app instantly with a demo account
          </p>
          <button
            className="btn btn-primary"
            onClick={handleDemoLogin}
            disabled={loading}
            style={{ width: '100%', fontSize: '1rem', padding: '0.75rem', justifyContent: 'center' }}
          >
            {loading ? '🔄 Logging in...' : '🚀 Try Demo Account'}
          </button>
        </div>

        {/* Divider */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          margin: '1.5rem 0',
          gap: '1rem'
        }}>
          <div style={{ flex: 1, height: '1px', background: 'var(--gray-300)' }} />
          <span style={{ color: 'var(--gray-500)', fontSize: '0.875rem', fontWeight: 500 }}>
            OR
          </span>
          <div style={{ flex: 1, height: '1px', background: 'var(--gray-300)' }} />
        </div>

        {/* Custom Email Login */}
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem', textAlign: 'center' }}>
            Create Your Account
          </h3>
          <form onSubmit={handleCustomLogin}>
            <div className="form-group">
              <label className="form-label">Email address:</label>
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                required
                disabled={loading}
                style={{ textAlign: 'center' }}
              />
              <small style={{ color: 'var(--gray-500)', fontSize: '0.75rem', marginTop: '0.5rem', display: 'block' }}>
                💡 No password needed - just enter any email to create your personal workspace
              </small>
            </div>

            <button
              type="submit"
              className="btn btn-secondary"
              disabled={loading}
              style={{ width: '100%', marginTop: '1rem', justifyContent: 'center', backgroundColor: 'var(--primary)', color: 'white' }}
            >
              {loading ? 'Creating account...' : 'Continue with email'}
            </button>
          </form>
        </div>

        {/* Info Footer */}
        <div style={{
          marginTop: '2rem',
          padding: '1rem',
          background: 'var(--gray-100)',
          borderRadius: '0.5rem'
        }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--gray-600)', margin: 0, textAlign: 'center' }}>
            ℹ️ This is a demo project. All data is stored locally and will be cleared on reset.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;

