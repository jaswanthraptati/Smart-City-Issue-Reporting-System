import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LogOut, LayoutDashboard, PlusCircle, Bell, User as UserIcon, CheckCircle2, MapPin, FileText, Clock, Loader2, LocateFixed } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';
import LocationPickerMap from '../components/LocationPickerMap';
import API_URL from '../config';

export default function UserDashboard({ user, onLogout }) {
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [complaints, setComplaints] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);

    // New Complaint Form
    const [category, setCategory] = useState('Road Damage');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [latitude, setLatitude] = useState(null);
    const [longitude, setLongitude] = useState(null);
    const [priority, setPriority] = useState('Medium');
    const [imageFile, setImageFile] = useState(null);
    const [loadingSubmit, setLoadingSubmit] = useState(false);

    // Feedback form per complaint logic handled directly in rendering loop (for simplicity/demo inline)
    const [feedbackRating, setFeedbackRating] = useState(5);
    const [feedbackComments, setFeedbackComments] = useState('');

    const priorities = ['Low', 'Medium', 'High', 'Emergency'];
    const categories = ['Road Damage', 'Garbage', 'Water Leakage', 'Street Light Issue', 'Electricity', 'Other'];

    useEffect(() => {
        fetchData();
    }, [user.id]);

    const fetchData = async () => {
        try {
            const [compRes, notifRes] = await Promise.all([
                axios.get(`${API_URL}/api/complaints/user/${user.id}`),
                axios.get(`${API_URL}/api/notifications/${user.id}`)
            ]);
            setComplaints(compRes.data);
            setNotifications(notifRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleImageChange = (e) => {
        if (e.target.files[0]) {
            setImageFile(e.target.files[0]);
        }
    };

    const handleUseMyLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser.');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                setLatitude(lat);
                setLongitude(lon);

                try {
                    const response = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
                    if (response.data && response.data.display_name) {
                        setLocation(response.data.display_name);
                    }
                } catch (error) {
                    console.error('Error fetching address:', error);
                    alert('Could not fetch address for this location, but coordinates were saved.');
                }
            },
            () => {
                alert('Location access denied. Please enter the address manually.');
            }
        );
    };

    const handleSubmitComplaint = async (e) => {
        e.preventDefault();
        setLoadingSubmit(true);

        const formData = new FormData();
        formData.append('user_id', user.id);
        formData.append('category', category);
        formData.append('description', description);
        formData.append('location', location);
        formData.append('priority', priority);
        if (latitude != null) formData.append('latitude', latitude);
        if (longitude != null) formData.append('longitude', longitude);
        if (imageFile) {
            formData.append('image', imageFile);
        }

        try {
            await axios.post(`${API_URL}/api/complaints`, formData);
            alert('Complaint Submitted Successfully!');
            setCategory('Road Damage');
            setDescription('');
            setLocation('');
            setLatitude(null);
            setLongitude(null);
            setPriority('Medium');
            setImageFile(null);
            setActiveTab('dashboard');
            fetchData();
        } catch (err) {
            alert('Error submitting complaint');
        } finally {
            setLoadingSubmit(false);
        }
    };

    const handleMarkNotificationRead = async (id) => {
        try {
            await axios.put(`${API_URL}/api/notifications/${id}/read`);
            fetchData(); // refresh notifications
        } catch (e) { console.error(e) }
    };

    const handleAddFeedback = async (complaintId) => {
        try {
            await axios.post(`${API_URL}/api/complaints/${complaintId}/feedback`, {
                user_id: user.id,
                rating: feedbackRating,
                comments: feedbackComments
            });
            alert('Feedback submitted. Thank you!');
            setFeedbackComments('');
            setFeedbackRating(5);
            fetchData();
        } catch (err) {
            alert(err.response?.data?.error || 'Feedback error');
        }
    };

    const unreadCount = notifications.filter(n => n.is_read === 0).length;

    // Stats from user's complaints
    const totalReports = complaints.length;
    const pending = complaints.filter(c => c.status === 'Pending').length;
    const inProgress = complaints.filter(c => c.status === 'In Progress').length;
    const resolved = complaints.filter(c => c.status === 'Resolved').length;

    const statCards = [
        { title: t('user', 'totalReports'), value: totalReports, icon: FileText },
        { title: t('user', 'pending'), value: pending, icon: Clock },
        { title: t('user', 'inProgress'), value: inProgress, icon: Loader2 },
        { title: t('user', 'resolved'), value: resolved, icon: CheckCircle2 },
    ];

    return (
        <div className="layout-app layout-app-user-worker">
            {/* Sidebar */}
            <aside className="layout-sidebar">
                <div className="sidebar-header">
                    <ShieldIcon /> CivicConnect
                </div>
                <div style={{ padding: '1rem 1.5rem', background: 'rgba(0,0,0,0.2)', fontSize: '0.875rem' }}>
                    {t('user', 'welcome')}, {user.name}
                </div>
                <nav className="sidebar-nav">
                    <a href="#" className={`sidebar-link ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('dashboard') }}>
                        <LayoutDashboard size={20} /> {t('user', 'myComplaints')}
                    </a>
                    <a href="#" className={`sidebar-link ${activeTab === 'new' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('new') }}>
                        <PlusCircle size={20} /> {t('user', 'reportIssue')}
                    </a>
                </nav>
                <div style={{ padding: '1rem' }}>
                    <button className="btn btn-outline" style={{ width: '100%', borderColor: 'rgba(255,255,255,0.2)', color: 'white' }} onClick={onLogout}>
                        <LogOut size={16} /> {t('user', 'logout')}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="layout-content">
                <header className="topbar">
                    <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{t('user', 'portalTitle')}</h2>

                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', position: 'relative' }}>
                        <LanguageSwitcher />
                        <div
                            style={{ position: 'relative', cursor: 'pointer' }}
                            onClick={() => setShowNotifications(!showNotifications)}
                        >
                            <Bell size={24} color="var(--text-muted)" />
                            {unreadCount > 0 && (
                                <span style={{
                                    position: 'absolute', top: -5, right: -5, background: 'var(--danger)', color: 'white',
                                    fontSize: '0.65rem', padding: '0.1rem 0.35rem', borderRadius: '50%', fontWeight: 'bold'
                                }}>
                                    {unreadCount}
                                </span>
                            )}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ background: 'var(--primary-light)', padding: '0.5rem', borderRadius: '50%', color: 'var(--primary-dark)' }}>
                                <UserIcon size={20} />
                            </div>
                        </div>

                        {/* Notifications Dropdown Panel */}
                        {showNotifications && (
                            <div className="notification-panel">
                                <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 'bold' }}>
                                    {t('user', 'notifications')}
                                </div>
                                {notifications.length === 0 ? (
                                    <div style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>{t('user', 'noNotifications')}</div>
                                ) : (
                                    notifications.map(n => (
                                        <div
                                            key={n.id}
                                            className={`notify-item ${n.is_read === 0 ? 'notify-unread' : ''}`}
                                            onClick={() => handleMarkNotificationRead(n.id)}
                                        >
                                            <div style={{ marginBottom: '0.25rem' }}>{n.message}</div>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(n.created_at).toLocaleString()}</div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </header>

                <div className="main-content">
                    {activeTab === 'dashboard' && (
                        <div>
                            {/* Summary Stats */}
                            <div className="user-stats-grid">
                                {statCards.map((stat, i) => (
                                    <div key={i} className="card user-stat-card">
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div className="stat-card-label">{stat.title}</div>
                                            <div className="stat-card-value">{stat.value}</div>
                                        </div>
                                        <div style={{
                                            width: '44px',
                                            height: '44px',
                                            borderRadius: '50%',
                                            background: 'var(--primary-light)',
                                            color: 'var(--primary)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                        }}>
                                            <stat.icon size={22} />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h3>{t('user', 'yourSubmissions')}</h3>
                                <button className="btn btn-primary" onClick={() => setActiveTab('new')}>
                                    <PlusCircle size={16} /> {t('user', 'reportIssueShort')}
                                </button>
                            </div>

                            {complaints.length === 0 ? (
                                <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                    <CheckCircle2 size={48} color="var(--success)" style={{ opacity: 0.5, marginBottom: '1rem' }} />
                                    <h4>{t('user', 'noIssuesYet')}</h4>
                                    <p>{t('user', 'noIssuesDesc')}</p>
                                </div>
                            ) : (
                                <div className="grid-cards" style={{ gridTemplateColumns: '1fr' }}>
                                    {complaints.map(complaint => (
                                        <div className="card" key={complaint.id} style={{ display: 'flex', gap: '1.5rem' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flexShrink: 0 }}>
                                                {complaint.image_url ? (
                                                    <div style={{ width: '150px', height: '150px', background: '#eee', borderRadius: '8px', overflow: 'hidden' }}>
                                                        <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#fff', background: 'rgba(0,0,0,0.5)', padding: '2px 6px', position: 'absolute', borderTopLeftRadius: '8px' }}>Before</div>
                                                        <img src={`${API_URL}${complaint.image_url}`} alt="issue" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    </div>
                                                ) : (
                                                    <div style={{ width: '150px', height: '150px', background: 'var(--bg-color)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                                        {t('user', 'noImage')}
                                                    </div>
                                                )}

                                                {complaint.resolution_image && (
                                                    <div style={{ width: '150px', height: '150px', background: '#eee', borderRadius: '8px', overflow: 'hidden', position: 'relative' }}>
                                                        <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#fff', background: 'rgba(16, 185, 129, 0.9)', padding: '2px 6px', position: 'absolute', borderTopLeftRadius: '8px' }}>Resolved</div>
                                                        <img src={`${API_URL}${complaint.resolution_image}`} alt="resolution" style={{ width: '100%', height: '100%', objectFit: 'cover', border: '2px solid var(--success)', boxSizing: 'border-box', borderRadius: '8px' }} />
                                                    </div>
                                                )}
                                            </div>

                                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                    <div>
                                                        <span className={`badge badge-${complaint.status.replace(' ', '').toLowerCase()}`} style={{ marginRight: '0.5rem' }}>
                                                            {complaint.status}
                                                        </span>
                                                        <span className={`badge badge-${complaint.priority.toLowerCase()}`}>
                                                            {complaint.priority} {t('user', 'priorityLabel')}
                                                        </span>
                                                    </div>
                                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600 }}>
                                                        {complaint.complaint_id}
                                                    </span>
                                                </div>

                                                <h4 style={{ margin: '0.5rem 0' }}>{complaint.category}</h4>
                                                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', flex: 1 }}>{complaint.description}</p>

                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '1rem' }}>
                                                    <MapPin size={16} color="var(--primary)" /> {complaint.location}
                                                </div>

                                                {/* Extensible block - if resolved, prompt for feedback */}
                                                {complaint.status === 'Resolved' && (
                                                    <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--success-light)', borderRadius: '6px' }}>
                                                        <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--success)' }}>{t('user', 'issueResolved')}</p>
                                                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                                                            <select className="form-select" style={{ width: '100px' }} value={feedbackRating} onChange={(e) => setFeedbackRating(e.target.value)}>
                                                                <option value={5}>{t('user', 'stars5')}</option>
                                                                <option value={4}>{t('user', 'stars4')}</option>
                                                                <option value={3}>{t('user', 'stars3')}</option>
                                                                <option value={2}>{t('user', 'stars2')}</option>
                                                                <option value={1}>{t('user', 'stars1')}</option>
                                                            </select>
                                                            <input type="text" className="form-input" placeholder={t('user', 'commentsOptional')} value={feedbackComments} onChange={e => setFeedbackComments(e.target.value)} />
                                                            <button className="btn btn-primary" onClick={() => handleAddFeedback(complaint.id)}>{t('user', 'submit')}</button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'new' && (
                        <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
                            <h3 style={{ marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                                {t('user', 'reportNewIssue')}
                            </h3>

                            <form onSubmit={handleSubmitComplaint}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                    <div className="form-group">
                                        <label className="form-label">{t('user', 'category')}</label>
                                        <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
                                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">{t('user', 'priority')}</label>
                                        <select className="form-select" value={priority} onChange={e => setPriority(e.target.value)}>
                                            {priorities.map(p => <option key={p} value={p}>{p}</option>)}
                                        </select>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">{t('user', 'descriptionOfIssue')}</label>
                                    <textarea
                                        className="form-textarea"
                                        rows="4"
                                        placeholder={t('user', 'provideDetails')}
                                        value={description}
                                        onChange={e => setDescription(e.target.value)}
                                        required
                                    ></textarea>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">{t('user', 'location')}</label>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'start' }}>
                                        <div>
                                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                <input
                                                    type="text"
                                                    className="form-input"
                                                    placeholder={t('user', 'locationPlaceholder')}
                                                    value={location}
                                                    onChange={e => setLocation(e.target.value)}
                                                    required
                                                    style={{ flex: 1 }}
                                                />
                                                <button
                                                    type="button"
                                                    className="btn btn-outline"
                                                    onClick={handleUseMyLocation}
                                                    title="Use My Location"
                                                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap' }}
                                                >
                                                    <LocateFixed size={18} /> Use My Location
                                                </button>
                                            </div>
                                            {latitude != null && longitude != null && (
                                                <div style={{ marginTop: '0.5rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                                                    Coordinates: {latitude.toFixed(5)}, {longitude.toFixed(5)}
                                                </div>
                                            )}
                                        </div>
                                        <LocationPickerMap
                                            latitude={latitude}
                                            longitude={longitude}
                                            onLocationSelect={(lat, lng) => { setLatitude(lat); setLongitude(lng); }}
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">{t('user', 'uploadImage')}</label>
                                    <div style={{ border: '2px dashed var(--border-color)', padding: '2rem', textAlign: 'center', borderRadius: '8px', background: 'var(--bg-color)' }}>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            style={{ display: 'none' }}
                                            id="image-upload"
                                        />
                                        <label htmlFor="image-upload" style={{ cursor: 'pointer', color: 'var(--primary)', fontWeight: 500 }}>
                                            {t('user', 'clickToBrowse')}
                                        </label>
                                        {imageFile && <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--success)' }}>{t('user', 'selected')} {imageFile.name}</div>}
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                                    <button type="button" className="btn btn-outline" onClick={() => setActiveTab('dashboard')}>{t('user', 'cancel')}</button>
                                    <button type="submit" className="btn btn-primary" disabled={loadingSubmit}>
                                        {loadingSubmit ? t('user', 'submitting') : t('user', 'submitReport')} <CheckCircle2 size={16} />
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

function ShieldIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    );
}
