import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard, Users, ClipboardList, Calendar,
    LogOut, Coffee, Clock, ChevronDown, Menu, X, Bell, User
} from 'lucide-react';

const Layout = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const userMenuRef = useRef(null);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Close user menu on outside click
    useEffect(() => {
        const handler = (e) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
                setUserMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const sidebarItems = [
        { name: 'Dashboard',      icon: LayoutDashboard, path: '/dashboard',  roles: ['Admin', 'HR', 'Employee'] },
        { name: 'Attendance',     icon: Clock,           path: '/attendance', roles: ['Employee'] },
        { name: 'Employees',      icon: Users,           path: '/employees',  roles: ['Admin'] },
        { name: 'Tasks',          icon: ClipboardList,   path: '/tasks',      roles: ['HR', 'Employee', 'Admin'] },
        { name: 'Leave Requests', icon: Calendar,        path: '/leave',      roles: ['HR', 'Employee', 'Admin'] },
        { name: 'Shifts',         icon: Coffee,          path: '/shifts',     roles: ['HR', 'Employee', 'Admin'] },
    ];

    const filteredItems = sidebarItems.filter(item => item.roles.includes(user?.role));

    const isActive = (path) => location.pathname === path;

    return (
        <div style={{ display: 'flex', width: '100%', minHeight: '100vh' }}>

            {/* ── Sidebar ──────────────────────────────────────────── */}
            <aside style={{
                width: sidebarOpen ? '240px' : '0px',
                minWidth: sidebarOpen ? '240px' : '0px',
                backgroundColor: 'var(--color-sidebar-bg)',
                color: 'var(--color-sidebar-text)',
                display: 'flex',
                flexDirection: 'column',
                transition: 'min-width 0.2s ease, width 0.2s ease',
                overflow: 'hidden',
                flexShrink: 0,
                zIndex: 100,
            }}>
                {/* Logo / Brand */}
                <div style={{
                    padding: '0 16px',
                    height: '56px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                    backgroundColor: '#1a2535',
                    flexShrink: 0,
                }}>
                    <div style={{
                        width: 28, height: 28,
                        background: 'var(--color-sidebar-accent)',
                        borderRadius: '4px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                    }}>
                        <Users size={15} color="#fff" />
                    </div>
                    <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap' }}>BeMotion EMS</div>
                        <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.45)', whiteSpace: 'nowrap' }}>Management Console</div>
                    </div>
                </div>

                {/* Nav label */}
                <div style={{ padding: '16px 16px 6px', fontSize: '0.65rem', fontWeight: 700, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>
                    Navigation
                </div>

                {/* Nav Items */}
                <nav style={{ flexGrow: 1, padding: '0 8px' }}>
                    {filteredItems.map(item => {
                        const active = isActive(item.path);
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    padding: '9px 10px',
                                    color: active ? '#fff' : 'var(--color-sidebar-text)',
                                    textDecoration: 'none',
                                    borderRadius: '4px',
                                    marginBottom: '2px',
                                    fontSize: '0.875rem',
                                    fontWeight: active ? 600 : 400,
                                    backgroundColor: active ? 'var(--color-sidebar-active)' : 'transparent',
                                    borderLeft: active ? '3px solid var(--color-sidebar-accent)' : '3px solid transparent',
                                    transition: 'background 0.15s, color 0.15s',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                }}
                                onMouseOver={e => { if (!active) e.currentTarget.style.backgroundColor = 'var(--color-sidebar-hover)'; }}
                                onMouseOut={e => { if (!active) e.currentTarget.style.backgroundColor = 'transparent'; }}
                            >
                                <item.icon size={16} style={{ flexShrink: 0, color: active ? 'var(--color-sidebar-accent)' : 'inherit' }} />
                                <span>{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* User section at bottom */}
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 6px', marginBottom: '4px' }}>
                        <div style={{
                            width: 30, height: 30, borderRadius: '50%',
                            background: 'var(--color-sidebar-accent)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            flexShrink: 0
                        }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fff' }}>
                                {user?.name?.[0]?.toUpperCase() ?? 'U'}
                            </span>
                        </div>
                        <div style={{ overflow: 'hidden' }}>
                            <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
                            <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.45)', whiteSpace: 'nowrap' }}>{user?.role}</div>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '8px',
                            width: '100%', padding: '8px 10px',
                            background: 'transparent', color: 'rgba(255,255,255,0.55)',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: '4px', cursor: 'pointer',
                            fontSize: '0.8125rem', fontWeight: 500,
                            transition: 'background 0.15s, color 0.15s',
                        }}
                        onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#fff'; }}
                        onMouseOut={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.55)'; }}
                    >
                        <LogOut size={14} /> Sign Out
                    </button>
                </div>
            </aside>

            {/* ── Right side (topbar + content) ──────────────────── */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>

                {/* Top Navigation Bar */}
                <header style={{
                    height: '56px',
                    backgroundColor: 'var(--color-sidebar-bg)',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 20px',
                    gap: '16px',
                    flexShrink: 0,
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                    zIndex: 99,
                }}>
                    {/* Hamburger */}
                    <button
                        onClick={() => setSidebarOpen(o => !o)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-sidebar-text)', padding: '4px', borderRadius: '4px', display: 'flex', alignItems: 'center' }}
                        title="Toggle sidebar"
                    >
                        {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>

                    {/* Breadcrumb / App Name */}
                    <div style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ color: '#fff', fontWeight: 600 }}>EMS</span>
                        <span>/</span>
                        <span>{filteredItems.find(i => isActive(i.path))?.name ?? 'Dashboard'}</span>
                    </div>

                    <div style={{ flex: 1 }} />

                    {/* Notification Bell */}
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', padding: '4px', borderRadius: '4px', display: 'flex', alignItems: 'center' }}
                        title="Notifications">
                        <Bell size={16} />
                    </button>

                    {/* User Chip */}
                    <div ref={userMenuRef} style={{ position: 'relative' }}>
                        <button
                            onClick={() => setUserMenuOpen(o => !o)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '6px',
                                background: 'rgba(255,255,255,0.08)', border: 'none',
                                color: '#fff', borderRadius: '4px', padding: '5px 10px',
                                cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 500,
                            }}
                        >
                            <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--color-sidebar-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 700 }}>
                                {user?.name?.[0]?.toUpperCase()}
                            </div>
                            {user?.name}
                            <ChevronDown size={12} />
                        </button>
                        {userMenuOpen && (
                            <div style={{
                                position: 'absolute', top: '100%', right: 0, marginTop: '4px',
                                background: '#fff', border: '1px solid var(--color-border)',
                                borderRadius: '4px', minWidth: '180px',
                                boxShadow: '0 4px 16px rgba(0,0,0,0.12)', zIndex: 1000,
                                overflow: 'hidden',
                            }}>
                                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border-light)', background: 'var(--color-bg)' }}>
                                    <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>{user?.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{user?.role}</div>
                                </div>
                                <button
                                    onClick={() => { setUserMenuOpen(false); navigate('/profile'); }}
                                    style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--color-text-primary)', textAlign: 'left' }}
                                >
                                    <User size={14} color="var(--color-text-secondary)" /> My Profile
                                </button>
                                <button
                                    onClick={handleLogout}
                                    style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--color-danger)', textAlign: 'left' }}
                                >
                                    <LogOut size={14} /> Sign Out
                                </button>
                            </div>
                        )}
                    </div>
                </header>

                {/* Page content */}
                <main style={{ flexGrow: 1, padding: '24px', backgroundColor: 'var(--color-bg)', overflowY: 'auto' }}>
                    <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
