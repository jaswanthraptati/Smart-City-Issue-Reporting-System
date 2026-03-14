import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LogOut, CheckCircle2, ListTodo, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';
import API_URL from '../config';

export default function WorkerDashboard({ user, onLogout }) {
    const { t } = useLanguage();
    const [tasks, setTasks] = useState([]);
    const [resolutionFiles, setResolutionFiles] = useState({});

    useEffect(() => {
        fetchTasks();
    }, [user.id]);

    const fetchTasks = async () => {
        try {
            const res = await axios.get(`${API_URL}/api/worker/assignments/${user.id}`);
            setTasks(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleFileChange = (taskId, file) => {
        setResolutionFiles(prev => ({ ...prev, [taskId]: file }));
    };

    const handleUpdateStatus = async (id, newStatus) => {
        try {
            const formData = new FormData();
            formData.append('status', newStatus);
            if (newStatus === 'Resolved' && resolutionFiles[id]) {
                formData.append('resolution_image', resolutionFiles[id]);
            }

            await axios.put(`${API_URL}/api/worker/complaints/${id}/status`, formData);
            
            // Clear file input on success
            setResolutionFiles(prev => {
                const updated = { ...prev };
                delete updated[id];
                return updated;
            });
            fetchTasks();
        } catch (err) {
            console.error(err);
            alert('Error updating status');
        }
    };

    return (
        <div className="layout-app layout-app-user-worker">
            <aside className="layout-sidebar">
                <div className="sidebar-header">🛠️ {t('worker', 'portalTitle')}</div>
                <div style={{ padding: '1rem 1.5rem', background: 'rgba(0,0,0,0.2)' }}>
                    <div>{user.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' }}>{t('worker', 'dept')} {user.department || t('worker', 'general')}</div>
                </div>
                <nav className="sidebar-nav">
                    <a href="#" className="sidebar-link active">
                        <ListTodo size={20} /> {t('worker', 'myAssignments')}
                    </a>
                </nav>
                <div style={{ padding: '1rem' }}>
                    <button className="btn btn-outline" style={{ width: '100%', borderColor: 'rgba(255,255,255,0.2)', color: 'white' }} onClick={onLogout}>
                        <LogOut size={16} /> {t('worker', 'logout')}
                    </button>
                </div>
            </aside>

            <main className="layout-content">
                <header className="topbar">
                    <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{t('worker', 'fieldAssignments')}</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <LanguageSwitcher />
                    </div>
                </header>

                <div className="main-content">
                    <div className="grid-cards" style={{ gridTemplateColumns: '1fr' }}>
                        {tasks.length === 0 ? (
                            <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                <CheckCircle2 size={48} color="var(--success)" style={{ opacity: 0.5, marginBottom: '1rem' }} />
                                <h4>{t('worker', 'noAssignments')}</h4>
                                <p>{t('worker', 'noAssignmentsDesc')}</p>
                            </div>
                        ) : (
                            tasks.map(task => (
                                <div key={task.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                            <span className={`badge badge-${task.status.replace(' ', '').toLowerCase()}`}>{task.status}</span>
                                            <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority} {t('worker', 'priorityLabel')}</span>
                                        </div>
                                        <h4>{task.category}</h4>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{task.description}</p>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                                            <MapPin size={16} color="var(--primary)" /> {task.location}
                                        </div>
                                        {task.image_url && (
                                            <div style={{ marginTop: '1rem', width: '100%', maxWidth: '300px', borderRadius: '8px', overflow: 'hidden' }}>
                                                <div style={{fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.25rem'}}>Issue (Before)</div>
                                                <img src={`${API_URL}${task.image_url}`} alt="issue" style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }} />
                                            </div>
                                        )}
                                        {task.resolution_image && (
                                            <div style={{ marginTop: '1rem', width: '100%', maxWidth: '300px', borderRadius: '8px', overflow: 'hidden' }}>
                                                <div style={{fontSize: '0.75rem', fontWeight: 600, color: 'var(--success)', marginBottom: '0.25rem'}}>Resolved (After)</div>
                                                <img src={`${API_URL}${task.resolution_image}`} alt="resolution" style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover', border: '2px solid var(--success)' }} />
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '0.5rem' }}>{t('worker', 'updateStatus')}</div>
                                        <button className="btn btn-outline" onClick={() => handleUpdateStatus(task.id, 'In Progress')} disabled={task.status === 'In Progress' || task.status === 'Resolved'}>{t('worker', 'inProgress')}</button>
                                        
                                        {task.status !== 'Resolved' && (
                                            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Resolution Photo (Optional)</label>
                                                <input 
                                                    type="file" 
                                                    accept="image/*" 
                                                    onChange={(e) => handleFileChange(task.id, e.target.files[0])}
                                                    style={{ fontSize: '0.75rem', maxWidth: '180px' }}
                                                />
                                            </div>
                                        )}

                                        <button className="btn btn-primary" onClick={() => handleUpdateStatus(task.id, 'Resolved')} disabled={task.status === 'Resolved'} style={{ marginTop: '0.5rem' }}>
                                            <CheckCircle2 size={16} /> {t('worker', 'markResolved')}
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
