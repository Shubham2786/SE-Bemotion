import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { shiftApi, userApi, settingsApi } from '../services/api';
import { Coffee, Plus, X, CheckCircle, XCircle, ArrowLeftRight, Settings, Edit, ChevronDown, Search } from 'lucide-react';

const fmtTime = (t) => {
    if (!t) return '--';
    // PostgreSQL time format could be HH:MM:SS or HH:MM
    const [h, m] = t.split(':');
    const hour = parseInt(h, 10);
    return `${hour % 12 || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`;
};

// ── HR View ──────────────────────────────────────────────────────────────────
const HRShifts = () => {
    const [shifts, setShifts] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [swaps, setSwaps] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [defaultShift, setDefaultShift] = useState({ start_time: '09:00', end_time: '17:00' });
    const [msg, setMsg] = useState(null);
    const [tab, setTab] = useState('shifts');
    const [showShiftForm, setShowShiftForm] = useState(false);
    const [showEditForm, setShowEditForm] = useState(false);
    const [showAssignForm, setShowAssignForm] = useState(false);
    
    const [shiftForm, setShiftForm] = useState({ name: '', start_time: '', end_time: '', user_ids: [], work_date: '' });
    const [editShiftForm, setEditShiftForm] = useState({ id: null, name: '', start_time: '', end_time: '', user_ids: [], work_date: '' });
    const [assignForm, setAssignForm] = useState({ user_ids: [], shift_id: '', work_date: '' });

    const fetchData = useCallback(async () => {
        const [s, asgn, sw, emp, defShift] = await Promise.all([
            shiftApi.getAllShifts(),
            shiftApi.getAllAssignments(),
            shiftApi.getAllSwaps(),
            userApi.getAllEmployees(),
            settingsApi.getDefaultShift()
        ]);
        setShifts(s.data);
        setAssignments(asgn.data);
        setSwaps(sw.data);
        setEmployees(emp.data.filter(u => u.role === 'Employee'));
        if (defShift.data) setDefaultShift(defShift.data);
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleCreateShift = async (e) => {
        e.preventDefault();
        try {
            await shiftApi.createShift(shiftForm);
            setMsg({ type: 'success', text: 'Shift created successfully.' });
            setShowShiftForm(false);
            setShiftForm({ name: '', start_time: '', end_time: '', user_ids: [], work_date: '' });
            fetchData();
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Error creating shift.' });
        }
    };

    const handleUpdateShift = async (e) => {
        e.preventDefault();
        try {
            await shiftApi.updateShift(editShiftForm.id, editShiftForm);
            setMsg({ type: 'success', text: 'Shift updated successfully.' });
            setShowEditForm(false);
            fetchData();
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Error updating shift.' });
        }
    };

    const handleAssign = async (e) => {
        e.preventDefault();
        if (assignForm.user_ids.length === 0) {
            return setMsg({ type: 'error', text: 'Please select at least one employee.' });
        }
        try {
            await shiftApi.assignShift({ ...assignForm, shift_id: parseInt(assignForm.shift_id) });
            setMsg({ type: 'success', text: 'Shift assigned successfully.' });
            setShowAssignForm(false);
            setAssignForm({ user_ids: [], shift_id: '', work_date: '' });
            fetchData();
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Error assigning shift.' });
        }
    };

    const handleSwapAction = async (id, status) => {
        try {
            await shiftApi.updateSwapStatus(id, status);
            setMsg({ type: 'success', text: `Swap request ${status}.` });
            fetchData();
        } catch (err) {
            setMsg({ type: 'error', text: 'Error updating swap.' });
        }
    };

    const handleDeleteShift = async (id) => {
        if (!window.confirm('Delete this shift definition? Assigned histories might be lost.')) return;
        try {
            await shiftApi.deleteShift(id);
            fetchData();
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Error deleting shift.' });
        }
    };

    const handleUpdateDefaultShift = async (e) => {
        e.preventDefault();
        try {
            await settingsApi.updateDefaultShift(defaultShift);
            setMsg({ type: 'success', text: 'Default shift updated.' });
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Error updating default shift.' });
        }
    };

    const tabs = [
        { id: 'shifts', label: 'Shift Definitions', count: shifts.length },
        { id: 'assignments', label: 'Assignments', count: assignments.length },
        { id: 'swaps', label: 'Swap Requests', count: swaps.filter(s => s.status === 'pending').length },
        { id: 'settings', label: 'Global Settings', count: 0 },
    ];

    // Multi-select helper
    const toggleUserId = (id, targetForm, setTargetForm) => {
        const uids = targetForm.user_ids;
        if (uids.includes(id)) {
            setTargetForm({ ...targetForm, user_ids: uids.filter(uid => uid !== id) });
        } else {
            setTargetForm({ ...targetForm, user_ids: [...uids, id] });
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700 }}>Shift Management</h1>
                    <p style={{ margin: '0.25rem 0 0', opacity: 0.5, fontSize: '0.875rem' }}>Create shifts, assign employees, approve swaps</p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button onClick={() => setShowShiftForm(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.7rem 1.1rem', borderRadius: '0.75rem', border: '1px solid #2563eb', backgroundColor: 'transparent', color: '#2563eb', fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem' }}>
                        <Plus size={16} /> New Shift
                    </button>
                    <button onClick={() => setShowAssignForm(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.7rem 1.1rem', borderRadius: '0.75rem', border: 'none', backgroundColor: '#2563eb', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem' }}>
                        <Plus size={16} /> Assign Shift
                    </button>
                </div>
            </div>

            {msg && <Notif msg={msg} onClose={() => setMsg(null)} />}

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', backgroundColor: 'rgba(100,116,139,0.1)', borderRadius: '0.75rem', padding: '0.25rem' }}>
                {tabs.map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, padding: '0.6rem', borderRadius: '0.6rem', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', backgroundColor: tab === t.id ? '#2563eb' : 'transparent', color: tab === t.id ? 'white' : 'inherit', transition: 'all 0.2s' }}>
                        {t.label} {t.count > 0 && <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>({t.count})</span>}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            {tab === 'shifts' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
                    {shifts.length === 0 && <EmptyState icon={Coffee} text="No shifts created yet." />}
                    {shifts.map(s => (
                        <div key={s.id} style={{ background: 'var(--card-bg)', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <p style={{ margin: 0, fontWeight: 700, fontSize: '1rem' }}>{s.name}</p>
                                <p style={{ margin: '0.3rem 0 0', opacity: 0.6, fontSize: '0.875rem' }}>{fmtTime(s.start_time)} – {fmtTime(s.end_time)}</p>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button onClick={() => { setEditShiftForm({ id: s.id, name: s.name, start_time: s.start_time, end_time: s.end_time, user_ids: [], work_date: '' }); setShowEditForm(true); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#f59e0b' }}>
                                    <Edit size={17} />
                                </button>
                                <button onClick={() => handleDeleteShift(s.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}>
                                    <X size={17} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {tab === 'assignments' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {assignments.length === 0 && <EmptyState icon={Coffee} text="No assignments yet." />}
                    {assignments.map(a => (
                        <div key={a.id} style={{ background: 'var(--card-bg)', borderRadius: '1rem', padding: '1.25rem 1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <p style={{ margin: 0, fontWeight: 700 }}>{a.employee_name}</p>
                                <p style={{ margin: '0.2rem 0 0', opacity: 0.6, fontSize: '0.875rem' }}>{a.shift_name} · {fmtTime(a.start_time)} – {fmtTime(a.end_time)}</p>
                            </div>
                            <span style={{ opacity: 0.6, fontSize: '0.875rem' }}>{new Date(a.work_date).toLocaleDateString()}</span>
                        </div>
                    ))}
                </div>
            )}

            {tab === 'swaps' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {swaps.length === 0 && <EmptyState icon={ArrowLeftRight} text="No swap requests." />}
                    {swaps.map(sw => (
                        <div key={sw.id} style={{ background: 'var(--card-bg)', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                            <div>
                                <p style={{ margin: 0, fontWeight: 700 }}>{sw.requesting_user_name} ↔ {sw.target_user_name}</p>
                                <p style={{ margin: '0.3rem 0 0', opacity: 0.6, fontSize: '0.85rem' }}>
                                    {new Date(sw.requesting_shift_date).toLocaleDateString()} ↔ {new Date(sw.target_shift_date).toLocaleDateString()}
                                </p>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                                <span style={{ padding: '4px 12px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700, backgroundColor: sw.status === 'pending' ? '#f59e0b22' : sw.status === 'approved' ? '#10b98122' : '#ef444422', color: sw.status === 'pending' ? '#f59e0b' : sw.status === 'approved' ? '#10b981' : '#ef4444' }}>
                                    {sw.status.toUpperCase()}
                                </span>
                                {sw.status === 'pending' && (
                                    <>
                                        <button onClick={() => handleSwapAction(sw.id, 'approved')} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '0.5rem', border: 'none', backgroundColor: '#10b98122', color: '#10b981', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}>
                                            <CheckCircle size={14} /> Approve
                                        </button>
                                        <button onClick={() => handleSwapAction(sw.id, 'rejected')} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '0.5rem', border: 'none', backgroundColor: '#ef444422', color: '#ef4444', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}>
                                            <XCircle size={14} /> Reject
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {tab === 'settings' && (
                <div style={{ background: 'var(--card-bg)', borderRadius: '1rem', padding: '2rem', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', maxWidth: '400px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                        <Settings size={20} color="#2563eb" />
                        <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Default Shift Timing</h2>
                    </div>
                    <p style={{ opacity: 0.7, fontSize: '0.875rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
                        This schedule will be used as a fallback for calculating late attendances for all employees uniformly unless they have a customized shift assignment for the current day.
                    </p>
                    <form onSubmit={handleUpdateDefaultShift} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <FormField label="Start Time" required>
                            <input type="time" value={defaultShift.start_time} onChange={e => setDefaultShift({ ...defaultShift, start_time: e.target.value })} required />
                        </FormField>
                        <FormField label="End Time" required>
                            <input type="time" value={defaultShift.end_time} onChange={e => setDefaultShift({ ...defaultShift, end_time: e.target.value })} required />
                        </FormField>
                        <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>Update Global Shift</button>
                    </form>
                </div>
            )}

            {showShiftForm && (
                <Modal title="Create New Shift" onClose={() => setShowShiftForm(false)}>
                    <form onSubmit={handleCreateShift} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <FormField label="Shift Name" required>
                            <input value={shiftForm.name} onChange={e => setShiftForm({ ...shiftForm, name: e.target.value })} placeholder="e.g. Morning Shift" required />
                        </FormField>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <FormField label="Start Time" required>
                                <input type="time" value={shiftForm.start_time} onChange={e => setShiftForm({ ...shiftForm, start_time: e.target.value })} required />
                            </FormField>
                            <FormField label="End Time" required>
                                <input type="time" value={shiftForm.end_time} onChange={e => setShiftForm({ ...shiftForm, end_time: e.target.value })} required />
                            </FormField>
                        </div>
                        
                        <div style={{ marginTop: '1rem', borderTop: '1px solid #cbd5e1', paddingTop: '1rem' }}>
                            <p style={{ margin: '0 0 1rem', fontWeight: 600, fontSize: '0.9rem' }}>Assign Employees (Optional)</p>
                            <FormField label="Work Date">
                                <input type="date" value={shiftForm.work_date} onChange={e => setShiftForm({ ...shiftForm, work_date: e.target.value })} />
                            </FormField>
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 500 }}>Select Employees</label>
                                <MultiSelectDropdown 
                                    options={employees} 
                                    selectedIds={shiftForm.user_ids} 
                                    onChange={(id) => toggleUserId(id, shiftForm, setShiftForm)} 
                                    placeholder="Assign to multiple employees..." 
                                />
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>Create Shift</button>
                    </form>
                </Modal>
            )}

            {showEditForm && (
                <Modal title="Edit Shift" onClose={() => setShowEditForm(false)}>
                    <form onSubmit={handleUpdateShift} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <FormField label="Shift Name" required>
                            <input value={editShiftForm.name} onChange={e => setEditShiftForm({ ...editShiftForm, name: e.target.value })} required />
                        </FormField>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <FormField label="Start Time" required>
                                <input type="time" value={editShiftForm.start_time} onChange={e => setEditShiftForm({ ...editShiftForm, start_time: e.target.value })} required />
                            </FormField>
                            <FormField label="End Time" required>
                                <input type="time" value={editShiftForm.end_time} onChange={e => setEditShiftForm({ ...editShiftForm, end_time: e.target.value })} required />
                            </FormField>
                        </div>
                        
                        <div style={{ marginTop: '1rem', borderTop: '1px solid #cbd5e1', paddingTop: '1rem' }}>
                            <p style={{ margin: '0 0 1rem', fontWeight: 600, fontSize: '0.9rem' }}>Mass Update Employees (Optional)</p>
                            <p style={{ margin: '0 0 1rem', fontSize: '0.8rem', opacity: 0.7 }}>Select a specific date and employees to bulk assign/re-assign for this shift definition.</p>
                            <FormField label="Work Date">
                                <input type="date" value={editShiftForm.work_date} onChange={e => setEditShiftForm({ ...editShiftForm, work_date: e.target.value })} />
                            </FormField>
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 500 }}>Select Employees to Ensure Assigned</label>
                                <MultiSelectDropdown 
                                    options={employees} 
                                    selectedIds={editShiftForm.user_ids} 
                                    onChange={(id) => toggleUserId(id, editShiftForm, setEditShiftForm)} 
                                    placeholder="Bulk update employee bounds..." 
                                />
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>Save Changes</button>
                    </form>
                </Modal>
            )}

            {showAssignForm && (
                <Modal title="Assign Shift to Employees" onClose={() => setShowAssignForm(false)}>
                    <form onSubmit={handleAssign} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <FormField label="Shift" required>
                            <select value={assignForm.shift_id} onChange={e => setAssignForm({ ...assignForm, shift_id: e.target.value })} required style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #cbd5e1', backgroundColor: 'inherit', color: 'inherit', boxSizing: 'border-box' }}>
                                <option value="">-- Select Shift --</option>
                                {shifts.map(s => <option key={s.id} value={s.id}>{s.name} ({fmtTime(s.start_time)} – {fmtTime(s.end_time)})</option>)}
                            </select>
                        </FormField>
                        <FormField label="Work Date" required>
                            <input type="date" value={assignForm.work_date} onChange={e => setAssignForm({ ...assignForm, work_date: e.target.value })} required />
                        </FormField>
                        <FormField label="Select Employees" required>
                            <MultiSelectDropdown 
                                options={employees} 
                                selectedIds={assignForm.user_ids} 
                                onChange={(id) => toggleUserId(id, assignForm, setAssignForm)} 
                                placeholder="Search employees..." 
                            />
                        </FormField>
                        <button type="submit" className="btn btn-primary">Assign to Selected</button>
                    </form>
                </Modal>
            )}
        </div>
    );
};

// ── Employee Shift View ───────────────────────────────────────────────────────
const EmployeeShifts = () => {
    const [shifts, setShifts] = useState([]);
    const [myShifts, setMyShifts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState(null);

    const fetchData = useCallback(async () => {
        const [my] = await Promise.all([shiftApi.getMyShifts()]);
        setMyShifts(my.data);
        setLoading(false);
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700 }}>My Shifts</h1>
                <p style={{ margin: '0.25rem 0 0', opacity: 0.5, fontSize: '0.875rem' }}>View your upcoming and past shifts</p>
            </div>

            {msg && <Notif msg={msg} onClose={() => setMsg(null)} />}

            {loading ? <p style={{ opacity: 0.5 }}>Loading shifts...</p> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {myShifts.length === 0 && <EmptyState icon={Coffee} text="No shifts assigned to you yet." />}
                    {myShifts.map(s => {
                        const isPast = new Date(s.work_date) < new Date(new Date().setHours(0,0,0,0));
                        return (
                            <div key={s.id} style={{ background: 'var(--card-bg)', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: isPast ? 0.65 : 1, borderLeft: `4px solid ${isPast ? '#64748b' : '#2563eb'}` }}>
                                <div>
                                    <p style={{ margin: 0, fontWeight: 700, fontSize: '1rem' }}>{s.shift_name}</p>
                                    <p style={{ margin: '0.3rem 0 0', opacity: 0.6, fontSize: '0.875rem' }}>{fmtTime(s.start_time)} – {fmtTime(s.end_time)}</p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ margin: 0, fontWeight: 600 }}>{new Date(s.work_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                                    <span style={{ fontSize: '0.75rem', color: isPast ? '#64748b' : '#2563eb', fontWeight: 600 }}>{isPast ? 'Past' : 'Upcoming'}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

// ── Shared Helpers ───────────────────────────────────────────────────────────
const EmptyState = ({ icon: Icon, text }) => (
    <div style={{ textAlign: 'center', padding: '3rem', opacity: 0.4 }}>
        <Icon size={40} style={{ marginBottom: '1rem' }} />
        <p style={{ margin: 0 }}>{text}</p>
    </div>
);

const Notif = ({ msg, onClose }) => (
    <div style={{ padding: '1rem 1.25rem', borderRadius: '0.75rem', marginBottom: '1.5rem', fontSize: '0.875rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: msg.type === 'error' ? '#ef444422' : '#10b98122', color: msg.type === 'error' ? '#ef4444' : '#10b981', borderLeft: `4px solid ${msg.type === 'error' ? '#ef4444' : '#10b981'}` }}>
    <span>{msg.text}</span><X size={16} style={{ cursor: 'pointer' }} onClick={onClose} />
    </div>
);

const FormField = ({ label, required, children }) => (
    <div>
        <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 500 }}>{label}{required && <span style={{ color: '#ef4444' }}> *</span>}</label>
        {children}
    </div>
);

const Modal = ({ title, onClose, children }) => (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
        <div style={{ background: 'var(--card-bg)', borderRadius: '1rem', padding: '2rem', width: '100%', maxWidth: '500px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', animation: 'fadeIn 0.2s ease', maxHeight: '90vh', overflowY: 'visible', overflowX: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{title}</h2>
                <X size={20} style={{ cursor: 'pointer', opacity: 0.5 }} onClick={onClose} />
            </div>
            {children}
        </div>
    </div>
);

const MultiSelectDropdown = ({ options, selectedIds, onChange, placeholder = "Select employees..." }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');

    const filteredOptions = options.filter(opt => opt.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <div style={{ position: 'relative' }}>
            <div 
                onClick={() => setIsOpen(!isOpen)}
                style={{ 
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '0.5rem',
                    backgroundColor: '#fff', cursor: 'pointer', fontSize: '0.875rem'
                }}
            >
                <span style={{ color: selectedIds.length > 0 ? '#16191f' : '#64748b' }}>
                    {selectedIds.length > 0 ? `${selectedIds.length} employee(s) selected` : placeholder}
                </span>
                <ChevronDown size={16} style={{ color: '#64748b', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </div>

            {isOpen && (
                <div style={{ 
                    position: 'absolute', top: '100%', left: 0, right: 0, 
                    marginTop: '4px', backgroundColor: '#fff', border: '1px solid #cbd5e1', 
                    borderRadius: '0.5rem', boxShadow: '0 6px 16px rgba(0,0,0,0.12)', 
                    zIndex: 2000, overflow: 'hidden'
                }}>
                    <div style={{ padding: '0.5rem', borderBottom: '1px solid #eaeded', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Search size={15} color="#879596" />
                        <input 
                            type="text" 
                            placeholder="Type to search..." 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ border: 'none', padding: '0.25rem', width: '100%', outline: 'none', fontSize: '0.85rem' }}
                        />
                    </div>
                    <div style={{ maxHeight: '200px', overflowY: 'auto', padding: '0.25rem' }}>
                        {filteredOptions.length === 0 ? (
                            <div style={{ padding: '0.75rem', fontSize: '0.85rem', color: '#64748b', textAlign: 'center' }}>No employees found.</div>
                        ) : (
                            filteredOptions.map(e => (
                                <label key={e.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.6rem', cursor: 'pointer', fontSize: '0.85rem', borderRadius: '0.25rem', transition: 'background 0.1s' }}
                                    onMouseOver={(ev) => ev.currentTarget.style.backgroundColor = '#f8fafc'}
                                    onMouseOut={(ev) => ev.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <input 
                                        type="checkbox" 
                                        checked={selectedIds.includes(e.id)} 
                                        onChange={() => onChange(e.id)} 
                                    />
                                    {e.name}
                                </label>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

// ── Role-Aware Export ─────────────────────────────────────────────────────────
const Shifts = () => {
    const { user } = useAuth();
    return user?.role === 'Employee' ? <EmployeeShifts /> : <HRShifts />;
};

export default Shifts;
