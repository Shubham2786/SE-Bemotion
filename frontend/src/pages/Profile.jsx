import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../services/api';
import { User, Phone, MapPin, Mail, Briefcase, Calendar, Shield, Camera, Edit2, Check, X, Contact } from 'lucide-react';

const API_BASE = 'http://localhost:5000'; // Make sure this matches backend config

const Profile = () => {
    const { user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({});
    const [msg, setMsg] = useState(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await profileApi.getProfile();
                setProfile(res.data);
                // Pre-fill editable fields
                setForm({
                    phone_number: res.data.phone_number || '',
                    address: res.data.address || '',
                    gender: res.data.gender || '',
                    dob: res.data.dob ? new Date(res.data.dob).toISOString().split('T')[0] : '',
                    emergency_contact_name: res.data.emergency_contact_name || '',
                    emergency_contact_number: res.data.emergency_contact_number || ''
                });
            } catch (err) {
                setMsg({ type: 'error', text: 'Error loading profile' });
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleSave = async () => {
        try {
            const res = await profileApi.updateProfile(form);
            setProfile(res.data.profile);
            setEditing(false);
            setMsg({ type: 'success', text: 'Profile updated successfully.' });
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Error updating profile.' });
        }
    };

    const handleAvatarUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('avatar', file);

        try {
            const res = await profileApi.uploadAvatar(formData);
            setProfile({ ...profile, profile_image_url: res.data.url });
            setMsg({ type: 'success', text: 'Avatar updated successfully.' });
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Error uploading image.' });
        }
    };

    if (loading) return <div className="ems-empty"><User size={30} />Loading Profile...</div>;
    if (!profile) return <div className="ems-empty">Profile not found</div>;

    const avatarUrl = profile.profile_image_url 
        ? `${API_BASE}${profile.profile_image_url}` 
        : null;

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <div className="ems-page-header">
                <div>
                    <h1 className="ems-page-title">My Profile</h1>
                    <p className="ems-page-subtitle">Manage your personal and account details</p>
                </div>
                {!editing ? (
                    <button className="ems-btn ems-btn-primary" onClick={() => setEditing(true)}>
                        <Edit2 size={15} /> Edit Contact Details
                    </button>
                ) : (
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="ems-btn ems-btn-secondary" onClick={() => setEditing(false)}>
                            <X size={15} /> Cancel
                        </button>
                        <button className="ems-btn ems-btn-success" onClick={handleSave}>
                            <Check size={15} /> Save Changes
                        </button>
                    </div>
                )}
            </div>

            {msg && (
                <div className={`ems-alert ems-alert-${msg.type === 'error' ? 'error' : 'success'}`}>
                    <span>{msg.text}</span>
                    <button onClick={() => setMsg(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}><X size={15} /></button>
                </div>
            )}

            {/* Profile Header Card */}
            <div className="ems-card" style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '24px', background: 'linear-gradient(to right, #f8fafc, #ffffff)' }}>
                <div style={{ position: 'relative', width: '100px', height: '100px', flexShrink: 0 }}>
                    {avatarUrl ? (
                        <img src={avatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '3px solid #fff', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                    ) : (
                        <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'var(--color-primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)', fontSize: '2rem', fontWeight: 700, border: '3px solid #fff', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                            {profile.name[0].toUpperCase()}
                        </div>
                    )}
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}
                    >
                        <Camera size={14} />
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleAvatarUpload} accept="image/jpeg, image/png, image/webp" style={{ display: 'none' }} />
                </div>
                <div>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{profile.name}</h2>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Shield size={14} /> {profile.role}</span>
                        <span>•</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Briefcase size={14} /> {profile.designation || 'TBD'}</span>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                {/* Personal & Contact Details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div className="ems-card">
                        <div className="ems-panel-header" style={{ padding: '0 0 16px', borderBottom: 'none' }}>
                            <h3 className="ems-panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><User size={18} /> Personal Details</h3>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <Field label="Phone Number" value={form.phone_number} isEdit={editing} onChange={(v) => setForm({ ...form, phone_number: v })} icon={Phone} placeholder="e.g. +1 234 567 8900" />
                            <Field label="Address" value={form.address} isEdit={editing} onChange={(v) => setForm({ ...form, address: v })} icon={MapPin} placeholder="Enter full address" />
                            <Field label="Gender" value={form.gender} isEdit={editing} onChange={(v) => setForm({ ...form, gender: v })} type="select" options={['Male', 'Female', 'Other']} />
                            <Field label="Date of Birth" value={form.dob} isEdit={editing} onChange={(v) => setForm({ ...form, dob: v })} type="date" />
                        </div>
                    </div>

                    <div className="ems-card">
                        <div className="ems-panel-header" style={{ padding: '0 0 16px', borderBottom: 'none' }}>
                            <h3 className="ems-panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Contact size={18} /> Emergency Contact</h3>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            <Field label="Contact Name" value={form.emergency_contact_name} isEdit={editing} onChange={(v) => setForm({ ...form, emergency_contact_name: v })} placeholder="e.g. Jane Doe" />
                            <Field label="Contact Number" value={form.emergency_contact_number} isEdit={editing} onChange={(v) => setForm({ ...form, emergency_contact_number: v })} placeholder="e.g. +1 987 654 3210" />
                        </div>
                    </div>
                </div>

                {/* Job Information (Read-Only via Profile Page, Handled by HR internally) */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div className="ems-card" style={{ borderLeft: '4px solid var(--color-primary)' }}>
                        <div className="ems-panel-header" style={{ padding: '0 0 16px', borderBottom: 'none' }}>
                            <h3 className="ems-panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Briefcase size={18} /> Employment Records</h3>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px' }}>
                            <ReadOnlyField label="Employee ID" value={profile.employee_id || `EMP-${profile.id}`} />
                            <ReadOnlyField label="Email Address" value={profile.email} icon={Mail} />
                            <ReadOnlyField label="Department" value={profile.department || 'Unassigned'} />
                            <ReadOnlyField label="Employment Type" value={profile.employment_type || 'Full-time'} />
                            <ReadOnlyField label="Work Mode" value={profile.work_mode || 'Hybrid'} />
                            <ReadOnlyField label="Joining Date" value={profile.joining_date ? new Date(profile.joining_date).toLocaleDateString() : 'N/A'} icon={Calendar} />
                        </div>
                        <p style={{ marginTop: '16px', fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>* Contact your HR department to modify strict professional data constraints.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ── Shared Subcomponents ──────────────────────────────────────────────────────

const Field = ({ label, value, isEdit, onChange, icon: Icon, type = 'text', options = [], placeholder }) => {
    return (
        <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</label>
            {isEdit ? (
                type === 'select' ? (
                    <select value={value || ''} onChange={(e) => onChange(e.target.value)} style={{ padding: '6px 10px' }}>
                        <option value="">Select {label}</option>
                        {options.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                ) : (
                    <input type={type} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={{ padding: '6px 10px' }} />
                )
            ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', color: 'var(--color-text-primary)' }}>
                    {Icon && <Icon size={14} color="var(--color-text-tertiary)" />}
                    {value || <span style={{ color: 'var(--color-text-tertiary)', fontStyle: 'italic' }}>Not provided</span>}
                </div>
            )}
        </div>
    );
};

const ReadOnlyField = ({ label, value, icon: Icon }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--color-border-light)' }}>
        <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>{label}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-text-primary)' }}>
            {Icon && <Icon size={14} color="var(--color-primary)" />}
            {value}
        </div>
    </div>
);

export default Profile;
