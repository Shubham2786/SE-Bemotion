import { useState, useEffect, useCallback } from 'react';
import { attendanceApi, breakApi } from '../services/api';
import { Clock, Play, Square, Coffee, StopCircle, ChevronRight } from 'lucide-react';

const formatTime = (dateStr) => {
    if (!dateStr) return '--:--';
    return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const formatDuration = (hours) => {
    if (!hours && hours !== 0) return '--';
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m`;
};

const StatusBadge = ({ status }) => {
    const config = {
        'not-started':  { label: 'Not Started', color: '#64748b' },
        'working':      { label: 'Working',      color: '#10b981' },
        'on-break':     { label: 'On Break',     color: '#f59e0b' },
        'clocked-out':  { label: 'Clocked Out',  color: '#6366f1' },
    };
    const { label, color } = config[status] || config['not-started'];
    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '4px 12px', borderRadius: '999px',
            backgroundColor: `${color}22`, color, fontWeight: 600, fontSize: '0.8rem'
        }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: color, display: 'inline-block' }} />
            {label}
        </span>
    );
};

const Attendance = () => {
    const [todayStatus, setTodayStatus] = useState(null);
    const [history, setHistory] = useState([]);
    const [breaks, setBreaks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionMsg, setActionMsg] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [liveTime, setLiveTime] = useState(new Date());
    const [pendingAction, setPendingAction] = useState(null);
    const [securityCode, setSecurityCode] = useState('');
    const [securityError, setSecurityError] = useState(null);

    // Live clock
    useEffect(() => {
        const timer = setInterval(() => setLiveTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const fetchData = useCallback(async () => {
        try {
            const [statusRes, historyRes, breaksRes] = await Promise.all([
                attendanceApi.getTodayStatus(),
                attendanceApi.getMyHistory(),
                breakApi.getTodayBreaks(),
            ]);
            setTodayStatus(statusRes.data);
            setHistory(historyRes.data);
            setBreaks(breaksRes.data);
        } catch (err) {
            setActionMsg({ type: 'error', text: 'Failed to load attendance data.' });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleAction = async (actionFn, successMsg) => {
        setActionLoading(true);
        setActionMsg(null);
        try {
            const res = await actionFn();
            const warning = res.data.warning;
            setActionMsg({ type: warning ? 'warning' : 'success', text: warning || successMsg });
            await fetchData();
        } catch (err) {
            setActionMsg({ type: 'error', text: err.response?.data?.message || 'An error occurred.' });
        } finally {
            setActionLoading(false);
        }
    };

    const confirmAction = () => {
        if (!pendingAction) return;
        if (securityCode.toLowerCase().trim() === pendingAction.expectedCode.toLowerCase()) {
            setSecurityError(null);
            handleAction(pendingAction.actionFn, pendingAction.successMsg);
            setPendingAction(null);
            setSecurityCode('');
        } else {
            setSecurityError(`Incorrect. Please type "${pendingAction.expectedCode}"`);
        }
    };

    if (loading) return <div style={{ textAlign: 'center', padding: '4rem', opacity: 0.5 }}>Loading attendance...</div>;

    const status = todayStatus?.status || 'not-started';
    const attendance = todayStatus?.attendance;

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700 }}>Attendance</h1>
                <p style={{ margin: '0.25rem 0 0', opacity: 0.5, fontSize: '0.875rem' }}>
                    {liveTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
            </div>

            {/* Notification */}
            {actionMsg && (
                <div style={{
                    padding: '1rem 1.25rem', borderRadius: '0.75rem', marginBottom: '1.5rem', fontSize: '0.875rem',
                    backgroundColor: actionMsg.type === 'error' ? '#ef444422' : actionMsg.type === 'warning' ? '#f59e0b22' : '#10b98122',
                    color: actionMsg.type === 'error' ? '#ef4444' : actionMsg.type === 'warning' ? '#f59e0b' : '#10b981',
                    borderLeft: `4px solid ${actionMsg.type === 'error' ? '#ef4444' : actionMsg.type === 'warning' ? '#f59e0b' : '#10b981'}`
                }}>
                    {actionMsg.text}
                </div>
            )}

            {/* Today's Card */}
            <div style={{
                background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                borderRadius: '1.25rem', padding: '2rem', marginBottom: '1.5rem',
                color: 'white', display: 'flex', flexDirection: 'column', gap: '1.5rem'
            }}>
                {/* Live Clock */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <p style={{ margin: 0, opacity: 0.5, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Current Time</p>
                        <p style={{ margin: 0, fontSize: '2.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
                            {liveTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </p>
                    </div>
                    <StatusBadge status={status} />
                </div>

                {/* Session Info */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                    {[
                        { label: 'Clock In', value: formatTime(attendance?.clock_in) },
                        { label: 'Clock Out', value: formatTime(attendance?.clock_out) },
                        { label: 'Total Hours', value: formatDuration(attendance?.total_hours) },
                    ].map(({ label, value }) => (
                        <div key={label} style={{ backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: '0.75rem', padding: '1rem' }}>
                            <p style={{ margin: 0, opacity: 0.5, fontSize: '0.75rem', textTransform: 'uppercase' }}>{label}</p>
                            <p style={{ margin: '0.25rem 0 0', fontSize: '1.25rem', fontWeight: 700 }}>{value}</p>
                        </div>
                    ))}
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    {status === 'not-started' && (
                        <ActionBtn icon={Play} label="Clock In" color="#10b981" 
                            onClick={() => setPendingAction({ label: 'Clock In', expectedCode: 'checkin', actionFn: attendanceApi.clockIn, successMsg: 'Clocked in successfully!' })} 
                            disabled={actionLoading} />
                    )}
                    {status === 'working' && (
                        <>
                            <ActionBtn icon={Coffee} label="Take Break" color="#f59e0b" 
                                onClick={() => setPendingAction({ label: 'Take Break', expectedCode: 'break', actionFn: breakApi.startBreak, successMsg: 'Break started.' })} 
                                disabled={actionLoading} />
                            <ActionBtn icon={Square} label="Clock Out" color="#ef4444" 
                                onClick={() => setPendingAction({ label: 'Clock Out', expectedCode: 'checkout', actionFn: attendanceApi.clockOut, successMsg: 'Clocked out successfully!' })} 
                                disabled={actionLoading} />
                        </>
                    )}
                    {status === 'on-break' && (
                        <ActionBtn icon={StopCircle} label="End Break" color="#6366f1" 
                            onClick={() => setPendingAction({ label: 'End Break', expectedCode: 'resume', actionFn: breakApi.endBreak, successMsg: 'Break ended. Back to work!' })} 
                            disabled={actionLoading} />
                    )}
                    {status === 'clocked-out' && (
                        <div style={{ opacity: 0.6, fontSize: '0.875rem', alignSelf: 'center' }}>✅ Your workday is complete.</div>
                    )}
                </div>
            </div>

            {/* Today's Breaks */}
            {breaks.length > 0 && (
                <div style={{ background: 'var(--card-bg)', borderRadius: '1rem', padding: '1.5rem', marginBottom: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                    <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: 600 }}>Today's Breaks</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {breaks.map((b, i) => (
                            <div key={b.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', backgroundColor: 'rgba(245, 158, 11, 0.08)', borderRadius: '0.5rem', fontSize: '0.875rem' }}>
                                <span style={{ color: '#f59e0b', fontWeight: 600 }}>Break {i + 1}</span>
                                <span>{formatTime(b.start_time)} → {b.end_time ? formatTime(b.end_time) : <span style={{ color: '#f59e0b' }}>Ongoing</span>}</span>
                                <span style={{ opacity: 0.6 }}>{b.duration_minutes != null ? `${b.duration_minutes} min` : '...'}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* History Table */}
            <div style={{ background: 'var(--card-bg)', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                <h3 style={{ margin: '0 0 1.25rem', fontSize: '1rem', fontWeight: 600 }}>Attendance History (Last 30 Days)</h3>
                {history.length === 0 ? (
                    <p style={{ opacity: 0.5, textAlign: 'center', padding: '2rem' }}>No records yet.</p>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid rgba(100,116,139,0.2)' }}>
                                    {['Date', 'Clock In', 'Clock Out', 'Total Hours', 'Status'].map(h => (
                                        <th key={h} style={{ padding: '0.75rem', textAlign: 'left', opacity: 0.6, fontWeight: 500, whiteSpace: 'nowrap' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {history.map(rec => (
                                    <tr key={rec.id} style={{ borderBottom: '1px solid rgba(100,116,139,0.1)' }}>
                                        <td style={{ padding: '0.75rem' }}>{new Date(rec.date).toLocaleDateString()}</td>
                                        <td style={{ padding: '0.75rem' }}>{formatTime(rec.clock_in)}</td>
                                        <td style={{ padding: '0.75rem' }}>{formatTime(rec.clock_out)}</td>
                                        <td style={{ padding: '0.75rem' }}>{formatDuration(rec.total_hours)}</td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{
                                                padding: '2px 10px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600,
                                                backgroundColor: rec.late_status === 'on-time' ? '#10b98122' : rec.late_status === 'half-day' ? '#ef444422' : '#f59e0b22',
                                                color: rec.late_status === 'on-time' ? '#10b981' : rec.late_status === 'half-day' ? '#ef4444' : '#f59e0b',
                                            }}>
                                                {rec.late_status === 'on-time' ? 'On Time' : rec.late_status === 'half-day' ? 'Half Day' : 'Late'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Security Confirmation Modal */}
            {pendingAction && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ background: 'var(--card-bg)', borderRadius: '1rem', padding: '2rem', width: '100%', maxWidth: '400px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Confirm Action</h2>
                            <button onClick={() => { setPendingAction(null); setSecurityCode(''); setSecurityError(null); }} style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.5 }}>✕</button>
                        </div>
                        <p style={{ margin: '0 0 1rem', fontSize: '0.9rem', opacity: 0.8 }}>
                            To confirm <strong>{pendingAction.label}</strong>, please type exactly:<br />
                            <span style={{ display: 'inline-block', marginTop: '0.5rem', background: '#f1f5f9', padding: '4px 8px', borderRadius: '4px', fontWeight: 700, fontFamily: 'monospace', color: '#0f172a' }}>{pendingAction.expectedCode}</span>
                        </p>
                        <input
                            type="text"
                            value={securityCode}
                            onChange={(e) => { setSecurityCode(e.target.value); setSecurityError(null); }}
                            placeholder={`Type "${pendingAction.expectedCode}"`}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: `1px solid ${securityError ? '#ef4444' : '#cbd5e1'}`, marginBottom: '0.5rem', boxSizing: 'border-box' }}
                            onKeyDown={(e) => e.key === 'Enter' && confirmAction()}
                            autoFocus
                        />
                        {securityError && <p style={{ margin: '0 0 1rem', color: '#ef4444', fontSize: '0.8rem' }}>{securityError}</p>}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1.5rem' }}>
                            <button onClick={() => { setPendingAction(null); setSecurityCode(''); setSecurityError(null); }} style={{ padding: '0.75rem 1rem', borderRadius: '0.5rem', border: 'none', background: '#f1f5f9', color: '#475569', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                            <button onClick={confirmAction} style={{ padding: '0.75rem 1rem', borderRadius: '0.5rem', border: 'none', background: '#2563eb', color: 'white', cursor: 'pointer', fontWeight: 600 }}>Confirm</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const ActionBtn = ({ icon: Icon, label, color, onClick, disabled }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.75rem 1.5rem', borderRadius: '0.75rem', border: 'none',
            backgroundColor: color, color: 'white', fontWeight: 600,
            cursor: disabled ? 'wait' : 'pointer', fontSize: '0.9rem',
            transition: 'opacity 0.2s, transform 0.1s', opacity: disabled ? 0.7 : 1,
            transform: disabled ? 'none' : undefined,
        }}
        onMouseOver={e => !disabled && (e.currentTarget.style.opacity = '0.85')}
        onMouseOut={e => !disabled && (e.currentTarget.style.opacity = '1')}
    >
        <Icon size={18} />
        {label}
    </button>
);

export default Attendance;
