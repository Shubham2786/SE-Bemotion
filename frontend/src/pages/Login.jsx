import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Users, Lock } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        const result = await login(email, password);
        setLoading(false);
        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.message);
        }
    };

    return (
        <div className="auth-container">
            {/* Card */}
            <div className="auth-card">
                {/* Header stripe */}
                <div className="auth-card-header">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '8px' }}>
                        <div style={{
                            width: 36, height: 36, borderRadius: '4px',
                            background: '#ff9900',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <Users size={20} color="#fff" />
                        </div>
                        <span style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700 }}>BeMotion EMS</span>
                    </div>
                    <p style={{ margin: 0, color: 'rgba(255,255,255,0.55)', fontSize: '0.75rem', textAlign: 'center' }}>
                        Employee Management Console
                    </p>
                </div>

                {/* Body */}
                <div className="auth-card-body">
                    <h2 style={{ margin: '0 0 4px', fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                        Sign in
                    </h2>
                    <p style={{ margin: '0 0 20px', fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
                        Enter your credentials to access the console
                    </p>

                    {error && (
                        <div className="ems-alert ems-alert-error" style={{ marginBottom: '16px' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="login-email">Email address</label>
                            <input
                                id="login-email"
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="name@bemotion.com"
                                required
                                autoComplete="email"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="login-password">Password</label>
                            <input
                                id="login-password"
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                autoComplete="current-password"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                width: '100%', padding: '8px 16px', marginTop: '4px',
                                background: loading ? '#7ab8d9' : 'var(--color-primary)',
                                color: '#fff', border: 'none', borderRadius: '4px',
                                fontSize: '0.875rem', fontWeight: 500, cursor: loading ? 'not-allowed' : 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                transition: 'background 0.15s',
                            }}
                        >
                            <Lock size={14} />
                            {loading ? 'Signing in…' : 'Sign in'}
                        </button>
                    </form>
                </div>
            </div>

            {/* Footer */}
            <p style={{ marginTop: '20px', fontSize: '0.75rem', color: 'var(--color-text-tertiary)', textAlign: 'center' }}>
                © 2026 BeMotion · Employee Management System
            </p>
        </div>
    );
};

export default Login;
