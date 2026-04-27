import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { leaveApi } from '../services/api';
import { Calendar, Plus, X, CheckCircle, XCircle, Clock } from 'lucide-react';

// ── Shared Helpers ────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
    const map = {
        pending:  { cls: 'ems-badge ems-badge-yellow', label: 'Pending' },
        approved: { cls: 'ems-badge ems-badge-green',  label: 'Approved' },
        rejected: { cls: 'ems-badge ems-badge-red',    label: 'Rejected' },
    };
    const { cls, label } = map[status] ?? { cls: 'ems-badge ems-badge-gray', label: status };
    return <span className={cls}>{label}</span>;
};

const Notif = ({ msg, onClose }) => (
    <div className={`ems-alert ems-alert-${msg.type === 'error' ? 'error' : 'success'}`}>
        <span>{msg.text}</span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', display: 'flex', padding: 0 }}><X size={15} /></button>
    </div>
);

const FormField = ({ label, required, children }) => (
    <div>
        <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.8125rem', fontWeight: 500, color: 'var(--color-text-primary)' }}>
            {label}{required && <span style={{ color: 'var(--color-danger)', marginLeft: '2px' }}>*</span>}
        </label>
        {children}
    </div>
);

const Modal = ({ title, onClose, children }) => (
    <div className="ems-modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
        <div className="ems-modal">
            <div className="ems-modal-header">
                <h3 style={{ fontSize: '0.9375rem', margin: 0 }}>{title}</h3>
                <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)', display: 'flex', padding: '2px' }}><X size={16} /></button>
            </div>
            {children}
        </div>
    </div>
);

const daysDiff = (start, end) => {
    const s = new Date(start), e = new Date(end);
    return Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1);
};

// ── Employee Leave View ───────────────────────────────────────────────────
const EmployeeLeave = () => {
    const [leaves, setLeaves] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ start_date: '', end_date: '', reason: '' });
    const [msg, setMsg] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchLeaves = useCallback(async () => {
        const res = await leaveApi.getMyLeave();
        setLeaves(res.data);
        setLoading(false);
    }, []);

    useEffect(() => { fetchLeaves(); }, [fetchLeaves]);

    const handleApply = async (e) => {
        e.preventDefault();
        try {
            await leaveApi.applyLeave(form);
            setMsg({ type: 'success', text: 'Leave request submitted successfully!' });
            setShowForm(false);
            setForm({ start_date: '', end_date: '', reason: '' });
            fetchLeaves();
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Error submitting leave.' });
        }
    };

    const pending  = leaves.filter(l => l.status === 'pending');
    const approved = leaves.filter(l => l.status === 'approved');
    const rejected = leaves.filter(l => l.status === 'rejected');

    return (
        <div>
            <div className="ems-page-header">
                <div>
                    <h1 className="ems-page-title">My Leave</h1>
                    <p className="ems-page-subtitle">Apply for and track your leave requests</p>
                </div>
                <button className="ems-btn ems-btn-primary" onClick={() => setShowForm(true)}>
                    <Plus size={15} /> Apply for Leave
                </button>
            </div>

            {msg && <Notif msg={msg} onClose={() => setMsg(null)} />}

            {/* Summary cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                {[
                    { label: 'Pending',  value: pending.length,  borderColor: 'var(--color-warning)', icon: Clock },
                    { label: 'Approved', value: approved.length, borderColor: 'var(--color-success)', icon: CheckCircle },
                    { label: 'Rejected', value: rejected.length, borderColor: 'var(--color-danger)',  icon: XCircle },
                ].map(s => (
                    <div key={s.label} className="ems-stat-card" style={{ borderLeftColor: s.borderColor }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <p style={{ margin: '0 0 4px', fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 500 }}>{s.label}</p>
                                <p style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700 }}>{s.value}</p>
                            </div>
                            <div style={{ padding: '8px', background: 'var(--color-bg)', borderRadius: '4px' }}>
                                <s.icon size={20} color={s.borderColor} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Leave history table */}
            <div className="ems-table-wrap">
                <div className="ems-panel-header">
                    <span className="ems-panel-title">Leave History ({leaves.length})</span>
                </div>
                {loading ? (
                    <div className="ems-empty"><Calendar size={28} /><span>Loading…</span></div>
                ) : leaves.length === 0 ? (
                    <div className="ems-empty"><Calendar size={32} /><span>No leave requests yet.</span></div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="ems-table">
                            <thead>
                                <tr>
                                    {['Start Date', 'End Date', 'Days', 'Reason', 'Applied On', 'Status'].map(h => <th key={h}>{h}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {leaves.map(l => (
                                    <tr key={l.id}>
                                        <td style={{ fontWeight: 500 }}>{new Date(l.start_date).toLocaleDateString()}</td>
                                        <td>{new Date(l.end_date).toLocaleDateString()}</td>
                                        <td style={{ color: 'var(--color-text-secondary)' }}>{daysDiff(l.start_date, l.end_date)}d</td>
                                        <td style={{ color: 'var(--color-text-secondary)', maxWidth: '200px' }}>
                                            {l.reason || <span style={{ color: 'var(--color-text-tertiary)' }}>—</span>}
                                        </td>
                                        <td style={{ color: 'var(--color-text-secondary)', fontSize: '0.8125rem' }}>{new Date(l.created_at).toLocaleDateString()}</td>
                                        <td><StatusBadge status={l.status} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showForm && (
                <Modal title="Apply for Leave" onClose={() => setShowForm(false)}>
                    <form onSubmit={handleApply}>
                        <div className="ems-modal-body">
                            <FormField label="Start Date" required>
                                <input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} required min={new Date().toISOString().split('T')[0]} />
                            </FormField>
                            <FormField label="End Date" required>
                                <input type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} required min={form.start_date || new Date().toISOString().split('T')[0]} />
                            </FormField>
                            <FormField label="Reason">
                                <textarea value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} placeholder="Optional reason…" rows={3} />
                            </FormField>
                        </div>
                        <div className="ems-modal-footer">
                            <button type="button" className="ems-btn ems-btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                            <button type="submit" className="ems-btn ems-btn-primary">Submit Request</button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

// ── HR Leave View ─────────────────────────────────────────────────────────
const HRLeave = () => {
    const [leaves, setLeaves] = useState([]);
    const [msg, setMsg] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchLeaves = useCallback(async () => {
        const res = await leaveApi.getAllLeave();
        setLeaves(res.data);
        setLoading(false);
    }, []);

    useEffect(() => { fetchLeaves(); }, [fetchLeaves]);

    const handleAction = async (id, status) => {
        try {
            await leaveApi.updateStatus(id, status);
            setMsg({ type: 'success', text: `Leave request ${status}.` });
            fetchLeaves();
        } catch {
            setMsg({ type: 'error', text: 'Error updating status.' });
        }
    };

    const pending   = leaves.filter(l => l.status === 'pending');
    const processed = leaves.filter(l => l.status !== 'pending');

    return (
        <div>
            <div style={{ marginBottom: '24px' }}>
                <h1 className="ems-page-title">Leave Management</h1>
                <p className="ems-page-subtitle">Review and manage all employee leave requests</p>
            </div>

            {msg && <Notif msg={msg} onClose={() => setMsg(null)} />}

            {/* Summary */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                {[
                    { label: 'Pending Review', value: pending.length,                                    borderColor: 'var(--color-warning)' },
                    { label: 'Approved',        value: leaves.filter(l => l.status === 'approved').length, borderColor: 'var(--color-success)' },
                    { label: 'Rejected',        value: leaves.filter(l => l.status === 'rejected').length, borderColor: 'var(--color-danger)' },
                ].map(s => (
                    <div key={s.label} className="ems-stat-card" style={{ borderLeftColor: s.borderColor }}>
                        <p style={{ margin: '0 0 4px', fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 500 }}>{s.label}</p>
                        <p style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700 }}>{s.value}</p>
                    </div>
                ))}
            </div>

            {loading ? (
                <div className="ems-empty"><Calendar size={28} /><span>Loading…</span></div>
            ) : (
                <>
                    {/* Pending table */}
                    {pending.length > 0 && (
                        <div className="ems-table-wrap" style={{ marginBottom: '24px' }}>
                            <div className="ems-panel-header" style={{ borderLeft: '4px solid var(--color-warning)', paddingLeft: '16px' }}>
                                <span className="ems-panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Clock size={14} color="var(--color-warning)" />
                                    Pending Requests ({pending.length})
                                </span>
                            </div>
                            <div style={{ overflowX: 'auto' }}>
                                <table className="ems-table">
                                    <thead>
                                        <tr>
                                            {['Employee', 'Start Date', 'End Date', 'Days', 'Reason', 'Actions'].map(h => <th key={h}>{h}</th>)}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pending.map(l => (
                                            <tr key={l.id}>
                                                <td style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{l.name}</td>
                                                <td>{new Date(l.start_date).toLocaleDateString()}</td>
                                                <td>{new Date(l.end_date).toLocaleDateString()}</td>
                                                <td style={{ color: 'var(--color-text-secondary)' }}>{daysDiff(l.start_date, l.end_date)}d</td>
                                                <td style={{ color: 'var(--color-text-secondary)', maxWidth: '180px' }}>
                                                    {l.reason || <span style={{ color: 'var(--color-text-tertiary)' }}>—</span>}
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: '6px' }}>
                                                        <button className="ems-btn ems-btn-success" onClick={() => handleAction(l.id, 'approved')}>
                                                            <CheckCircle size={13} /> Approve
                                                        </button>
                                                        <button className="ems-btn ems-btn-danger" onClick={() => handleAction(l.id, 'rejected')}>
                                                            <XCircle size={13} /> Reject
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* History table */}
                    <div className="ems-table-wrap">
                        <div className="ems-panel-header">
                            <span className="ems-panel-title">Processed Requests ({processed.length})</span>
                        </div>
                        {processed.length === 0 ? (
                            <div className="ems-empty"><Calendar size={32} /><span>No processed requests yet.</span></div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table className="ems-table">
                                    <thead>
                                        <tr>
                                            {['Employee', 'Start Date', 'End Date', 'Days', 'Reason', 'Status'].map(h => <th key={h}>{h}</th>)}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {processed.map(l => (
                                            <tr key={l.id}>
                                                <td style={{ fontWeight: 600 }}>{l.name}</td>
                                                <td>{new Date(l.start_date).toLocaleDateString()}</td>
                                                <td>{new Date(l.end_date).toLocaleDateString()}</td>
                                                <td style={{ color: 'var(--color-text-secondary)' }}>{daysDiff(l.start_date, l.end_date)}d</td>
                                                <td style={{ color: 'var(--color-text-secondary)', maxWidth: '180px' }}>
                                                    {l.reason || <span style={{ color: 'var(--color-text-tertiary)' }}>—</span>}
                                                </td>
                                                <td><StatusBadge status={l.status} /></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

// ── Role Wrapper ──────────────────────────────────────────────────────────
const Leave = () => {
    const { user } = useAuth();
    return user?.role === 'Employee' ? <EmployeeLeave /> : <HRLeave />;
};

export default Leave;
