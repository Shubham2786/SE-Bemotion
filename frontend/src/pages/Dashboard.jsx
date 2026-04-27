import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardApi } from '../services/api';
import { Users, CheckCircle, Clock, CalendarOff, ClipboardList, Coffee, TrendingUp, ArrowRight } from 'lucide-react';

const formatTime = (t) => t ? new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--';

const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

const fmtShiftTime = (t) => {
    if (!t) return '--';
    const [h, m] = t.split(':');
    const hour = parseInt(h, 10);
    return `${hour % 12 || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`;
};

// ── Shared helpers ────────────────────────────────────────────────────────────

const StatusBadge = ({ status }) => {
    const map = {
        'on-time':  { cls: 'ems-badge ems-badge-green',  label: 'On Time' },
        'half-day': { cls: 'ems-badge ems-badge-red',    label: 'Half Day' },
        'late':     { cls: 'ems-badge ems-badge-yellow', label: 'Late' },
        'approved': { cls: 'ems-badge ems-badge-green',  label: 'Approved' },
        'rejected': { cls: 'ems-badge ems-badge-red',    label: 'Rejected' },
        'pending':  { cls: 'ems-badge ems-badge-yellow', label: 'Pending' },
        'completed':{ cls: 'ems-badge ems-badge-green',  label: 'Completed' },
    };
    const { cls, label } = map[status] ?? { cls: 'ems-badge ems-badge-gray', label: status };
    return <span className={cls}>{label}</span>;
};

const StatCard = ({ label, value, icon: Icon, borderColor, subtext, to }) => {
    const navigate = useNavigate();
    return (
        <div 
            className="ems-stat-card" 
            style={{ 
                borderLeftColor: borderColor,
                cursor: to ? 'pointer' : 'default',
                transition: 'transform 0.15s, box-shadow 0.15s'
            }}
            onClick={() => {
                if (!to) return;
                if (to.startsWith('#')) {
                    document.getElementById(to.substring(1))?.scrollIntoView({ behavior: 'smooth' });
                } else {
                    navigate(to);
                }
            }}
            onMouseOver={(e) => { if (to) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.08)'; } }}
            onMouseOut={(e) => { if (to) { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'; } }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <p style={{ margin: '0 0 4px', fontSize: '0.75rem', color: 'var(--color-text-secondary)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</p>
                    <p style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-text-primary)', lineHeight: 1 }}>{value}</p>
                    {subtext && <p style={{ margin: '6px 0 0', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{subtext}</p>}
                </div>
                <div style={{ padding: '8px', background: 'var(--color-bg)', borderRadius: '4px' }}>
                    <Icon size={20} color={borderColor} />
                </div>
            </div>
        </div>
    );
};

// ── Loading state ──────────────────────────────────────────────────────────
const PageLoader = () => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '64px', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
        Loading dashboard data…
    </div>
);

// ── HR / Admin Dashboard ──────────────────────────────────────────────────
const HRDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        dashboardApi.getHRDashboard()
            .then(res => { setData(res.data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    if (loading) return <PageLoader />;

    const { stats = {}, recentAttendance = [] } = data || {};
    const attendanceRate = stats.totalEmployees > 0
        ? Math.round((stats.presentToday / stats.totalEmployees) * 100)
        : 0;

    return (
        <div>
            {/* Page Header */}
            <div style={{ marginBottom: '24px' }}>
                <h1 className="ems-page-title">Dashboard</h1>
                <p className="ems-page-subtitle">
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
            </div>

            {/* Stat Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                <StatCard label="Total Employees"  value={stats.totalEmployees ?? 0}      icon={Users}        borderColor="var(--color-primary)" to="/employees" />
                <StatCard label="Present Today"    value={stats.presentToday ?? 0}        icon={CheckCircle}  borderColor="var(--color-success)" to="#recent-attendance" />
                <StatCard label="Pending Leave"    value={stats.pendingLeaveRequests ?? 0} icon={CalendarOff}  borderColor="var(--color-warning)" to="/leave" />
                <StatCard label="Pending Tasks"    value={stats.pendingTasks ?? 0}        icon={ClipboardList} borderColor="var(--color-danger)" to="/tasks" />
            </div>

            {/* Attendance rate summary */}
            {stats.totalEmployees > 0 && (
                <div className="ems-card" style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <TrendingUp size={16} color="var(--color-primary)" />
                            <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Today's Attendance Rate</span>
                        </div>
                        <span style={{ fontSize: '1.25rem', fontWeight: 700, color: attendanceRate >= 80 ? 'var(--color-success)' : attendanceRate >= 50 ? 'var(--color-warning)' : 'var(--color-danger)' }}>
                            {attendanceRate}%
                        </span>
                    </div>
                    {/* Progress bar */}
                    <div style={{ height: '6px', background: 'var(--color-border-light)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{
                            height: '100%', width: `${attendanceRate}%`, borderRadius: '3px',
                            background: attendanceRate >= 80 ? 'var(--color-success)' : attendanceRate >= 50 ? 'var(--color-warning)' : 'var(--color-danger)',
                            transition: 'width 0.6s ease'
                        }} />
                    </div>
                    <p style={{ margin: '8px 0 0', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                        {stats.presentToday} of {stats.totalEmployees} employees present
                    </p>
                </div>
            )}

            {/* Recent Attendance Table */}
            <div className="ems-table-wrap" id="recent-attendance">
                <div className="ems-panel-header">
                    <span className="ems-panel-title">Recent Attendance Log</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{recentAttendance.length} records</span>
                </div>
                {recentAttendance.length === 0 ? (
                    <div className="ems-empty">
                        <Clock size={32} />
                        <span>No attendance records yet.</span>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="ems-table">
                            <thead>
                                <tr>
                                    {['Employee', 'Date', 'Clock In', 'Clock Out', 'Hours', 'Status'].map(h => (
                                        <th key={h}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {recentAttendance.map(rec => (
                                    <tr key={`${rec.name}-${rec.date}`}>
                                        <td style={{ fontWeight: 600 }}>{rec.name}</td>
                                        <td>{new Date(rec.date).toLocaleDateString()}</td>
                                        <td>{formatTime(rec.clock_in)}</td>
                                        <td>{rec.clock_out ? formatTime(rec.clock_out) : <span style={{ color: 'var(--color-text-tertiary)' }}>—</span>}</td>
                                        <td>{rec.total_hours ? `${rec.total_hours}h` : <span style={{ color: 'var(--color-text-tertiary)' }}>—</span>}</td>
                                        <td><StatusBadge status={rec.late_status} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

// ── Employee Dashboard ──────────────────────────────────────────────────────
const EmployeeDashboard = ({ name }) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        dashboardApi.getEmployeeDashboard()
            .then(res => { setData(res.data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    if (loading) return <PageLoader />;

    const { todayAttendance: att, taskStats, recentTasks, recentLeave, upcomingShifts } = data || {};
    const attStatus = att?.clock_out ? 'Clocked Out' : att?.clock_in ? 'Working' : 'Not Started';
    const attColor = att?.clock_out ? 'var(--color-info)' : att?.clock_in ? 'var(--color-success)' : 'var(--color-text-tertiary)';

    return (
        <div>
            {/* Page header */}
            <div style={{ marginBottom: '24px' }}>
                <h1 className="ems-page-title">{greeting()}, {name}</h1>
                <p className="ems-page-subtitle">
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
            </div>

            {/* Stat Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                <StatCard label="Today's Status"  value={attStatus}                  icon={Clock}        borderColor={attColor} to="/attendance" />
                <StatCard label="Pending Tasks"   value={taskStats?.pending ?? 0}   icon={ClipboardList} borderColor="var(--color-warning)" to="/tasks" />
                <StatCard label="Tasks Done"      value={taskStats?.completed ?? 0} icon={CheckCircle}  borderColor="var(--color-success)" to="/tasks" />
                <StatCard label="Upcoming Shifts" value={upcomingShifts?.length ?? 0} icon={Coffee}     borderColor="var(--color-primary)" to="/shifts" />
            </div>

            {/* 2-col panels */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                {/* Recent Tasks */}
                <div className="ems-table-wrap">
                    <div className="ems-panel-header">
                        <span className="ems-panel-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <ClipboardList size={14} color="var(--color-primary)" /> Recent Tasks
                        </span>
                    </div>
                    {(!recentTasks || recentTasks.length === 0)
                        ? <div className="ems-empty"><ClipboardList size={28} /><span>No tasks assigned.</span></div>
                        : recentTasks.map(t => (
                            <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', borderBottom: '1px solid var(--color-border-light)' }}>
                                <span style={{ fontSize: '0.875rem', textDecoration: t.status === 'completed' ? 'line-through' : 'none', color: t.status === 'completed' ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)' }}>
                                    {t.title}
                                </span>
                                <StatusBadge status={t.status} />
                            </div>
                        ))
                    }
                </div>

                {/* Leave History */}
                <div className="ems-table-wrap">
                    <div className="ems-panel-header">
                        <span className="ems-panel-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <CalendarOff size={14} color="var(--color-warning)" /> Leave Requests
                        </span>
                    </div>
                    {(!recentLeave || recentLeave.length === 0)
                        ? <div className="ems-empty"><CalendarOff size={28} /><span>No leave history.</span></div>
                        : recentLeave.map(l => (
                            <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', borderBottom: '1px solid var(--color-border-light)' }}>
                                <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
                                    {new Date(l.start_date).toLocaleDateString()} – {new Date(l.end_date).toLocaleDateString()}
                                </span>
                                <StatusBadge status={l.status} />
                            </div>
                        ))
                    }
                </div>
            </div>

            {/* Upcoming Shifts */}
            {upcomingShifts && upcomingShifts.length > 0 && (
                <div className="ems-table-wrap">
                    <div className="ems-panel-header">
                        <span className="ems-panel-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Coffee size={14} color="var(--color-primary)" /> Upcoming Shifts
                        </span>
                    </div>
                    <table className="ems-table">
                        <thead>
                            <tr>
                                <th>Shift</th>
                                <th>Date</th>
                                <th>Start</th>
                                <th>End</th>
                            </tr>
                        </thead>
                        <tbody>
                            {upcomingShifts.map(s => (
                                <tr key={`${s.work_date}-${s.shift_name}`}>
                                    <td style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{s.shift_name}</td>
                                    <td>{new Date(s.work_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</td>
                                    <td>{fmtShiftTime(s.start_time)}</td>
                                    <td>{fmtShiftTime(s.end_time)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

// ── Role-Aware Export ─────────────────────────────────────────────────────────
const Dashboard = () => {
    const { user } = useAuth();
    return user?.role === 'Employee'
        ? <EmployeeDashboard name={user.name} />
        : <HRDashboard />;
};

export default Dashboard;
