import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { taskApi, userApi } from '../services/api';
import { ClipboardList, Plus, CheckCircle, Clock, Trash2, X, AlertCircle } from 'lucide-react';

const formatDeadline = (d) => {
    if (!d) return null;
    const date = new Date(d);
    const now = new Date();
    const diff = Math.ceil((date - now) / (1000 * 60 * 60 * 24));
    const label = diff < 0 ? `${Math.abs(diff)}d overdue` : diff === 0 ? 'Due today' : `${diff}d left`;
    const color = diff < 0 ? 'var(--color-danger)' : diff <= 2 ? 'var(--color-warning)' : 'var(--color-success)';
    return { date: date.toLocaleDateString(), label, color };
};

// ── Shared Helpers ─────────────────────────────────────────────────────────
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

const StatusBadge = ({ status }) => {
    const map = {
        pending:   { cls: 'ems-badge ems-badge-yellow', label: 'Pending' },
        completed: { cls: 'ems-badge ems-badge-green',  label: 'Completed' },
    };
    const { cls, label } = map[status] ?? { cls: 'ems-badge ems-badge-gray', label: status };
    return <span className={cls}>{label}</span>;
};

// ── HR View ────────────────────────────────────────────────────────────────
const HRTasks = () => {
    const [tasks, setTasks] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ title: '', description: '', deadline: '', assigned_to: '' });
    const [msg, setMsg] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    const fetchData = useCallback(async () => {
        const [t, e] = await Promise.all([taskApi.getAllTasks(), userApi.getAllEmployees()]);
        setTasks(t.data);
        setEmployees(e.data.filter(u => u.role === 'Employee'));
        setLoading(false);
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await taskApi.createTask({ ...form, assigned_to: parseInt(form.assigned_to) });
            setMsg({ type: 'success', text: 'Task assigned successfully!' });
            setShowForm(false);
            setForm({ title: '', description: '', deadline: '', assigned_to: '' });
            fetchData();
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to create task.' });
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this task?')) return;
        await taskApi.deleteTask(id);
        fetchData();
    };

    const pending = tasks.filter(t => t.status === 'pending');
    const completed = tasks.filter(t => t.status === 'completed');
    const visible = filter === 'all' ? tasks : filter === 'pending' ? pending : completed;

    return (
        <div>
            <div className="ems-page-header">
                <div>
                    <h1 className="ems-page-title">Task Management</h1>
                    <p className="ems-page-subtitle">Assign and track employee tasks</p>
                </div>
                <button className="ems-btn ems-btn-primary" onClick={() => setShowForm(true)}>
                    <Plus size={15} /> Assign Task
                </button>
            </div>

            {msg && <Notif msg={msg} onClose={() => setMsg(null)} />}

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                {[
                    { label: 'Total Tasks', value: tasks.length, borderColor: 'var(--color-primary)', icon: ClipboardList },
                    { label: 'Pending',     value: pending.length, borderColor: 'var(--color-warning)', icon: Clock },
                    { label: 'Completed',   value: completed.length, borderColor: 'var(--color-success)', icon: CheckCircle },
                ].map(s => (
                    <div key={s.label} className="ems-stat-card" style={{ borderLeftColor: s.borderColor }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <p style={{ margin: '0 0 4px', fontSize: '0.75rem', color: 'var(--color-text-secondary)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{s.label}</p>
                                <p style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700 }}>{s.value}</p>
                            </div>
                            <div style={{ padding: '8px', background: 'var(--color-bg)', borderRadius: '4px' }}>
                                <s.icon size={20} color={s.borderColor} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Table with filter tabs */}
            <div className="ems-table-wrap">
                <div className="ems-panel-header">
                    <span className="ems-panel-title">All Tasks ({visible.length})</span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                        {['all', 'pending', 'completed'].map(f => (
                            <button key={f} onClick={() => setFilter(f)}
                                className={`ems-btn ${filter === f ? 'ems-btn-primary' : 'ems-btn-secondary'}`}
                                style={{ padding: '4px 12px', fontSize: '0.8125rem' }}>
                                {f.charAt(0).toUpperCase() + f.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="ems-empty"><ClipboardList size={28} /><span>Loading tasks…</span></div>
                ) : visible.length === 0 ? (
                    <div className="ems-empty"><ClipboardList size={32} /><span>No tasks found.</span></div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="ems-table">
                            <thead>
                                <tr>
                                    {['Task', 'Assigned To', 'Assigned By', 'Deadline', 'Status', 'Actions'].map(h => <th key={h}>{h}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {visible.map(task => {
                                    const dl = task.deadline ? formatDeadline(task.deadline) : null;
                                    return (
                                        <tr key={task.id}>
                                            <td>
                                                <p style={{ margin: 0, fontWeight: 600, fontSize: '0.875rem' }}>{task.title}</p>
                                                {task.description && <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{task.description}</p>}
                                            </td>
                                            <td style={{ fontSize: '0.875rem', fontWeight: 500 }}>{task.assigned_to_name}</td>
                                            <td style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{task.assigned_by_name}</td>
                                            <td>
                                                {dl ? (
                                                    <div>
                                                        <div style={{ fontSize: '0.8125rem' }}>{dl.date}</div>
                                                        <div style={{ fontSize: '0.75rem', color: dl.color, fontWeight: 600 }}>{dl.label}</div>
                                                    </div>
                                                ) : <span style={{ color: 'var(--color-text-tertiary)', fontSize: '0.8125rem' }}>No deadline</span>}
                                            </td>
                                            <td><StatusBadge status={task.status} /></td>
                                            <td>
                                                <button className="ems-btn ems-btn-danger" onClick={() => handleDelete(task.id)}>
                                                    <Trash2 size={13} /> Delete
                                                </button>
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
            {showForm && (
                <Modal title="Assign New Task" onClose={() => setShowForm(false)}>
                    <form onSubmit={handleCreate}>
                        <div className="ems-modal-body">
                            <FormField label="Task Title" required>
                                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Update Q2 Report" required />
                            </FormField>
                            <FormField label="Description">
                                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Task details…" rows={3} />
                            </FormField>
                            <FormField label="Deadline">
                                <input type="datetime-local" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} />
                            </FormField>
                            <FormField label="Assign To" required>
                                <select value={form.assigned_to} onChange={e => setForm({ ...form, assigned_to: e.target.value })} required>
                                    <option value="">— Select Employee —</option>
                                    {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.email})</option>)}
                                </select>
                            </FormField>
                        </div>
                        <div className="ems-modal-footer">
                            <button type="button" className="ems-btn ems-btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                            <button type="submit" className="ems-btn ems-btn-primary">Assign Task</button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

// ── Employee View ─────────────────────────────────────────────────────────
const EmployeeTasks = () => {
    const [tasks, setTasks] = useState([]);
    const [msg, setMsg] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchTasks = useCallback(async () => {
        const res = await taskApi.getMyTasks();
        setTasks(res.data);
        setLoading(false);
    }, []);

    useEffect(() => { fetchTasks(); }, [fetchTasks]);

    const handleSubmit = async (id) => {
        try {
            await taskApi.submitTask(id);
            setMsg({ type: 'success', text: 'Task marked as completed!' });
            fetchTasks();
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Error submitting task.' });
        }
    };

    const pending = tasks.filter(t => t.status === 'pending');
    const completed = tasks.filter(t => t.status === 'completed');

    return (
        <div>
            <div style={{ marginBottom: '24px' }}>
                <h1 className="ems-page-title">My Tasks</h1>
                <p className="ems-page-subtitle">View and submit your assigned tasks</p>
            </div>

            {msg && <Notif msg={msg} onClose={() => setMsg(null)} />}

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                <div className="ems-stat-card" style={{ borderLeftColor: 'var(--color-warning)' }}>
                    <p style={{ margin: '0 0 4px', fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Pending</p>
                    <p style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700 }}>{pending.length}</p>
                </div>
                <div className="ems-stat-card" style={{ borderLeftColor: 'var(--color-success)' }}>
                    <p style={{ margin: '0 0 4px', fontSize: '0.75rem', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Completed</p>
                    <p style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700 }}>{completed.length}</p>
                </div>
            </div>

            {loading ? (
                <div className="ems-empty"><ClipboardList size={28} /><span>Loading tasks…</span></div>
            ) : tasks.length === 0 ? (
                <div className="ems-empty" style={{ border: '1px solid var(--color-border)', borderRadius: '4px', background: '#fff' }}>
                    <ClipboardList size={36} />
                    <span>No tasks assigned to you yet.</span>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {tasks.map(task => {
                        const dl = task.deadline ? formatDeadline(task.deadline) : null;
                        const isCompleted = task.status === 'completed';
                        return (
                            <div key={task.id}
                                className="ems-card"
                                style={{
                                    borderLeft: `4px solid ${isCompleted ? 'var(--color-success)' : dl?.color || 'var(--color-primary)'}`,
                                    padding: '16px 20px',
                                }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                            {isCompleted
                                                ? <CheckCircle size={15} color="var(--color-success)" />
                                                : <Clock size={15} color="var(--color-warning)" />
                                            }
                                            <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9375rem', textDecoration: isCompleted ? 'line-through' : 'none', color: isCompleted ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)' }}>
                                                {task.title}
                                            </p>
                                        </div>
                                        <p style={{ margin: '0 0 0 23px', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                                            Assigned by <strong>{task.assigned_by_name}</strong>
                                        </p>
                                        {task.description && (
                                            <p style={{ margin: '8px 0 0 23px', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{task.description}</p>
                                        )}
                                    </div>
                                    <StatusBadge status={task.status} />
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--color-border-light)' }}>
                                    {dl ? (
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', color: dl.color, fontWeight: 500 }}>
                                            <AlertCircle size={13} />
                                            {dl.date} · {dl.label}
                                        </span>
                                    ) : <span />}
                                    {!isCompleted && (
                                        <button
                                            className="ems-btn ems-btn-success"
                                            onClick={() => handleSubmit(task.id)}
                                        >
                                            <CheckCircle size={13} /> Mark Complete
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

// ── Role Wrapper ──────────────────────────────────────────────────────────
const Tasks = () => {
    const { user } = useAuth();
    return user?.role === 'Employee' ? <EmployeeTasks /> : <HRTasks />;
};

export default Tasks;
