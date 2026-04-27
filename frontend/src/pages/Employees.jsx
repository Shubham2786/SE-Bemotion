import { useState, useEffect, useCallback } from 'react';
import { userApi } from '../services/api';
import { Users, Plus, Edit2, Trash2, X, Shield } from 'lucide-react';

const ROLES = ['Employee', 'HR', 'Admin'];

const roleConfig = {
    Admin:    { color: '#6b63d6', borderColor: '#6b63d6', bg: '#f0effb' },
    HR:       { color: 'var(--color-primary)', borderColor: 'var(--color-primary)', bg: 'var(--color-primary-light)' },
    Employee: { color: 'var(--color-success)', borderColor: 'var(--color-success)', bg: 'var(--color-success-bg)' },
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const Notif = ({ msg, onClose }) => (
    <div className={`ems-alert ems-alert-${msg.type === 'error' ? 'error' : 'success'}`}>
        <span>{msg.text}</span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', display: 'flex', alignItems: 'center', padding: 0 }}>
            <X size={15} />
        </button>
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
                <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', padding: '2px' }}>
                    <X size={16} />
                </button>
            </div>
            {children}
        </div>
    </div>
);

// ── Main Component ─────────────────────────────────────────────────────────
const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState(null);
    const [showCreate, setShowCreate] = useState(false);
    const [editTarget, setEditTarget] = useState(null);
    const [form, setForm] = useState({ 
        name: '', email: '', password: '', role: 'Employee',
        department: '', designation: '', joining_date: '', employment_type: '', work_mode: '' 
    });
    const [search, setSearch] = useState('');

    const fetchEmployees = useCallback(async () => {
        const res = await userApi.getAllEmployees();
        setEmployees(res.data);
        setLoading(false);
    }, []);

    useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await userApi.createEmployee(form);
            setMsg({ type: 'success', text: `Account created for ${form.name}.` });
            setShowCreate(false);
            setForm({ name: '', email: '', password: '', role: 'Employee' });
            fetchEmployees();
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Error creating employee.' });
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await userApi.updateEmployee(editTarget.id, { 
                name: form.name, email: form.email, role: form.role,
                department: form.department, designation: form.designation,
                joining_date: form.joining_date || null, employment_type: form.employment_type,
                work_mode: form.work_mode
            });
            setMsg({ type: 'success', text: 'Employee updated successfully.' });
            setEditTarget(null);
            fetchEmployees();
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Error updating.' });
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete account for ${name}? This cannot be undone.`)) return;
        try {
            await userApi.deleteEmployee(id);
            setMsg({ type: 'success', text: `${name}'s account has been deleted.` });
            fetchEmployees();
        } catch {
            setMsg({ type: 'error', text: 'Error deleting employee.' });
        }
    };

    const openEdit = (emp) => {
        setEditTarget(emp);
        setForm({ 
            name: emp.name || '', 
            email: emp.email || '', 
            password: '', 
            role: emp.role || 'Employee',
            department: emp.department || '',
            designation: emp.designation || '',
            joining_date: emp.joining_date ? new Date(emp.joining_date).toISOString().split('T')[0] : '',
            employment_type: emp.employment_type || '',
            work_mode: emp.work_mode || ''
        });
    };

    const filtered = employees.filter(e =>
        e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.email.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            {/* Page Header */}
            <div className="ems-page-header">
                <div>
                    <h1 className="ems-page-title">Employee Management</h1>
                    <p className="ems-page-subtitle">Create, update, and manage all company accounts</p>
                </div>
                <button
                    className="ems-btn ems-btn-primary"
                    onClick={() => { setShowCreate(true); setForm({ name: '', email: '', password: '', role: 'Employee' }); }}
                >
                    <Plus size={15} /> Add Employee
                </button>
            </div>

            {msg && <Notif msg={msg} onClose={() => setMsg(null)} />}

            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                {ROLES.map(role => {
                    const count = employees.filter(e => e.role === role).length;
                    const cfg = roleConfig[role];
                    return (
                        <div key={role} className="ems-stat-card" style={{ borderLeftColor: cfg.borderColor }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <p style={{ margin: '0 0 4px', fontSize: '0.75rem', color: 'var(--color-text-secondary)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{role}s</p>
                                    <p style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>{count}</p>
                                </div>
                                <div style={{ background: cfg.bg, borderRadius: '4px', padding: '8px' }}>
                                    <Shield size={20} color={cfg.color} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Table Panel */}
            <div className="ems-table-wrap">
                {/* Panel Header with Search */}
                <div className="ems-panel-header">
                    <span className="ems-panel-title">All Employees ({employees.length})</span>
                    <input
                        type="search"
                        placeholder="Search by name or email…"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        style={{ width: '220px', marginLeft: '12px' }}
                    />
                </div>

                {loading ? (
                    <div className="ems-empty"><Users size={28} /><span>Loading employees…</span></div>
                ) : filtered.length === 0 ? (
                    <div className="ems-empty">
                        <Users size={32} />
                        <span>{search ? 'No employees match your search.' : 'No employees found. Create one!'}</span>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="ems-table">
                            <thead>
                                <tr>
                                    {['#', 'Name', 'Email', 'Role', 'Joined', 'Actions'].map(h => <th key={h}>{h}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((emp, idx) => {
                                    const cfg = roleConfig[emp.role] || roleConfig.Employee;
                                    return (
                                        <tr key={emp.id}>
                                            <td style={{ color: 'var(--color-text-tertiary)', fontSize: '0.8125rem' }}>{idx + 1}</td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <div style={{
                                                        width: 32, height: 32, borderRadius: '50%',
                                                        background: cfg.bg,
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        flexShrink: 0
                                                    }}>
                                                        <span style={{ fontWeight: 700, color: cfg.color, fontSize: '0.8125rem' }}>
                                                            {emp.name[0].toUpperCase()}
                                                        </span>
                                                    </div>
                                                    <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{emp.name}</span>
                                                </div>
                                            </td>
                                            <td style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{emp.email}</td>
                                            <td>
                                                <span style={{
                                                    display: 'inline-flex', alignItems: 'center', gap: '4px',
                                                    padding: '2px 8px', borderRadius: '2px', fontSize: '0.75rem',
                                                    fontWeight: 600, background: cfg.bg, color: cfg.color
                                                }}>
                                                    <Shield size={10} /> {emp.role}
                                                </span>
                                            </td>
                                            <td style={{ color: 'var(--color-text-secondary)', fontSize: '0.8125rem' }}>
                                                {new Date(emp.created_at).toLocaleDateString()}
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '6px' }}>
                                                    <button className="ems-btn ems-btn-secondary" onClick={() => openEdit(emp)}>
                                                        <Edit2 size={13} /> Edit
                                                    </button>
                                                    <button className="ems-btn ems-btn-danger" onClick={() => handleDelete(emp.id, emp.name)}>
                                                        <Trash2 size={13} /> Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {showCreate && (
                <Modal title="Add New Employee" onClose={() => setShowCreate(false)}>
                    <form onSubmit={handleCreate}>
                        <div className="ems-modal-body">
                            <FormField label="Full Name" required>
                                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="John Doe" required />
                            </FormField>
                            <FormField label="Email Address" required>
                                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="john@bemotion.com" required />
                            </FormField>
                            <FormField label="Password" required>
                                <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Min. 8 characters" required minLength={8} />
                            </FormField>
                            <FormField label="Role" required>
                                <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                                </select>
                            </FormField>
                        </div>
                        <div className="ems-modal-footer">
                            <button type="button" className="ems-btn ems-btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
                            <button type="submit" className="ems-btn ems-btn-primary">Create Account</button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* Edit Modal */}
            {editTarget && (
                <Modal title={`Edit Employee — ${editTarget.name}`} onClose={() => setEditTarget(null)}>
                    <form onSubmit={handleUpdate}>
                        <div className="ems-modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                            <FormField label="Full Name" required>
                                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                            </FormField>
                            <FormField label="Email Address" required>
                                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                            </FormField>
                            <FormField label="Role" required>
                                <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                                </select>
                            </FormField>
                            
                            <hr style={{ border: 'none', borderTop: '1px solid var(--color-border-light)', margin: '12px 0' }} />
                            <h4 style={{ margin: '0 0 12px 0', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Job Information</h4>
                            
                            <FormField label="Department">
                                <input value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} placeholder="e.g. Engineering" />
                            </FormField>
                            <FormField label="Designation">
                                <input value={form.designation} onChange={e => setForm({ ...form, designation: e.target.value })} placeholder="e.g. Frontend Dev" />
                            </FormField>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <FormField label="Joining Date">
                                    <input type="date" value={form.joining_date} onChange={e => setForm({ ...form, joining_date: e.target.value })} />
                                </FormField>
                                <FormField label="Work Mode">
                                    <select value={form.work_mode} onChange={e => setForm({ ...form, work_mode: e.target.value })}>
                                        <option value="">Select Mode</option>
                                        <option value="Office">Office</option>
                                        <option value="Remote">Remote</option>
                                        <option value="Hybrid">Hybrid</option>
                                    </select>
                                </FormField>
                            </div>
                            <FormField label="Employment Type">
                                <select value={form.employment_type} onChange={e => setForm({ ...form, employment_type: e.target.value })}>
                                    <option value="">Select Type</option>
                                    <option value="Full-time">Full-time</option>
                                    <option value="Part-time">Part-time</option>
                                    <option value="Contract">Contract</option>
                                    <option value="Intern">Intern</option>
                                </select>
                            </FormField>
                        </div>
                        <div className="ems-modal-footer">
                            <button type="button" className="ems-btn ems-btn-secondary" onClick={() => setEditTarget(null)}>Cancel</button>
                            <button type="submit" className="ems-btn ems-btn-primary">Save Changes</button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default Employees;
