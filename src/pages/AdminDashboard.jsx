import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LogOut, Users, Activity, FileText, Trash2 } from 'lucide-react';
import ComplaintMap from '../components/ComplaintMap';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import API_URL from '../config';

export default function AdminDashboard({ user, onLogout }) {
    const [activeTab, setActiveTab] = useState('overview'); // overview, complaints, workers
    const [complaints, setComplaints] = useState([]);
    const [workers, setWorkers] = useState([]);
    const [workerStats, setWorkerStats] = useState([]);
    const [stats, setStats] = useState({ summary: {}, category: [], status: [] });

    // New worker form
    const [newWorker, setNewWorker] = useState({ name: '', email: '', password: '', department: '' });

    // Filter
    const [filterPriority, setFilterPriority] = useState('All');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [compRes, workRes, statRes, workPerfRes] = await Promise.all([
                axios.get(`${API_URL}/api/admin/complaints`),
                axios.get(`${API_URL}/api/admin/workers`),
                axios.get(`${API_URL}/api/admin/stats`),
                axios.get(`${API_URL}/api/admin/worker-performance`)
            ]);
            setComplaints(compRes.data);
            setWorkers(workRes.data);
            setStats(statRes.data);
            setWorkerStats(workPerfRes.data);
        } catch (err) { console.error(err); }
    };

    const assignWorker = async (complaintId, workerId) => {
        try {
            await axios.post(`${API_URL}/api/admin/assign`, { complaint_id: complaintId, worker_id: workerId });
            alert('Worker assigned!');
            fetchData();
        } catch (err) {
            alert('Error assigning worker');
        }
    };

    const handleAddWorker = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/api/admin/workers`, newWorker);
            alert('Worker added successfully!');
            setNewWorker({ name: '', email: '', password: '', department: '' });
            fetchData();
        } catch (err) {
            alert('Error creating worker email may exist');
        }
    };

    const handleRemoveWorker = async (workerId) => {
        if (window.confirm("Are you sure you want to remove this worker?\nThis will disable their login access.")) {
            try {
                await axios.delete(`${API_URL}/api/admin/workers/${workerId}`);
                alert('Worker removed successfully');
                fetchData();
            } catch (err) {
                alert('Error removing worker');
            }
        }
    };

    const filteredComplaints = filterPriority === 'All'
        ? complaints
        : complaints.filter(c => c.priority === filterPriority);

    const COLORS = ['#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#8B5CF6'];

    return (
        <div className="layout-app layout-app-user-worker">
            <aside className="layout-sidebar">
                <div className="sidebar-header">
                    🏛️ Admin Portal
                </div>
                <nav className="sidebar-nav">
                    <a href="#" className={`sidebar-link ${activeTab === 'overview' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('overview') }}>
                        <Activity size={20} /> Analytics & Reports
                    </a>
                    <a href="#" className={`sidebar-link ${activeTab === 'complaints' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('complaints') }}>
                        <FileText size={20} /> Complaint Hub
                    </a>
                    <a href="#" className={`sidebar-link ${activeTab === 'workers' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('workers') }}>
                        <Users size={20} /> Worker Mgmt
                    </a>
                </nav>
                <div style={{ padding: '1rem' }}>
                    <button className="btn btn-outline" style={{ width: '100%', borderColor: 'rgba(255,255,255,0.2)', color: 'white' }} onClick={onLogout}>
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            </aside>

            <main className="layout-content">
                <header className="topbar">
                    <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Civic Operations Center</h2>
                </header>

                <div className="main-content">
                    {activeTab === 'overview' && (
                        <div>
                            {/* Summary Cards */}
                            <div className="grid-cards">
                                <div className="card">
                                    <div className="stat-card-label">Total Complaints (All-Time)</div>
                                    <div className="stat-card-value">{stats.summary?.total || 0}</div>
                                </div>
                                <div className="card" style={{ borderLeft: '4px solid var(--warning)' }}>
                                    <div className="stat-card-label">Pending / Unassigned</div>
                                    <div className="stat-card-value">{stats.summary?.pending || 0}</div>
                                </div>
                                <div className="card" style={{ borderLeft: '4px solid var(--success)' }}>
                                    <div className="stat-card-label">Resolved Issues</div>
                                    <div className="stat-card-value">{stats.summary?.resolved || 0}</div>
                                </div>
                            </div>

                            {/* Charts Row */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                                <div className="card">
                                    <h4 style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>Status Breakdown</h4>
                                    <div style={{ height: '300px' }}>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={stats.status}
                                                    cx="50%"
                                                    cy="50%"
                                                    outerRadius={100}
                                                    fill="#8884d8"
                                                    dataKey="count"
                                                    nameKey="status"
                                                    label
                                                >
                                                    {stats.status?.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                                <Legend />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="card">
                                    <h4 style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>Issues by Category</h4>
                                    <div style={{ height: '300px' }}>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={stats.category}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="category" />
                                                <YAxis />
                                                <Tooltip />
                                                <Bar dataKey="count" fill="var(--primary)" />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>

                            {/* Complaint Map */}
                            <div style={{ marginBottom: '2rem' }}>
                                <ComplaintMap complaints={complaints} />
                            </div>
                        </div>
                    )}

                    {activeTab === 'complaints' && (
                        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                            <div style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)' }}>
                                <h3 style={{ margin: 0 }}>All Complaints</h3>
                                <div>
                                    <select className="form-select" style={{ width: '200px' }} value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
                                        <option value="All">All Priorities</option>
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Emergency">Emergency</option>
                                    </select>
                                </div>
                            </div>
                            <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Ref ID</th>
                                            <th>Image</th>
                                            <th>Category</th>
                                            <th>Citizen Focus</th>
                                            <th>Priority</th>
                                            <th>Status</th>
                                            <th>Assignment</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredComplaints.length === 0 ? (
                                            <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem' }}>No complaints found.</td></tr>
                                        ) : (
                                            filteredComplaints.map(complaint => (
                                                <tr key={complaint.id}>
                                                    <td style={{ fontWeight: 600 }}>{complaint.complaint_id}</td>
                                                    <td>
                                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                            {complaint.image_url ? (
                                                                <div style={{ width: '60px', height: '60px', borderRadius: '8px', overflow: 'hidden', position: 'relative', border: '1px solid var(--border-color)' }}>
                                                                    <div style={{ fontSize: '0.55rem', fontWeight: 'bold', color: 'white', background: 'rgba(0,0,0,0.6)', position: 'absolute', bottom: 0, width: '100%', textAlign: 'center' }}>Before</div>
                                                                    <img src={`${API_URL}${complaint.image_url}`} alt="issue" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                                </div>
                                                            ) : (
                                                                <div style={{ width: '60px', height: '60px', background: 'var(--bg-color)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.65rem', border: '1px solid var(--border-color)' }}>
                                                                    No Image
                                                                </div>
                                                            )}

                                                            {complaint.resolution_image && (
                                                                <div style={{ width: '60px', height: '60px', borderRadius: '8px', overflow: 'hidden', position: 'relative', border: '2px solid var(--success)' }}>
                                                                    <div style={{ fontSize: '0.55rem', fontWeight: 'bold', color: 'white', background: 'var(--success)', position: 'absolute', bottom: 0, width: '100%', textAlign: 'center' }}>After</div>
                                                                    <img src={`${API_URL}${complaint.resolution_image}`} alt="resolution" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div style={{ fontWeight: 500 }}>{complaint.category}</div>
                                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{complaint.location.substring(0, 20)}...</div>
                                                    </td>
                                                    <td>{complaint.user_name || 'Generic System User'}</td>
                                                    <td>
                                                        <span className={`badge badge-${complaint.priority.toLowerCase()}`}>
                                                            {complaint.priority}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className={`badge badge-${complaint.status.replace(' ', '').toLowerCase()}`}>
                                                            {complaint.status}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {complaint.worker_name ? (
                                                            <div style={{ fontSize: '0.875rem' }}>Assigned: <strong>{complaint.worker_name}</strong></div>
                                                        ) : complaint.status !== 'Resolved' ? (
                                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                                <select className="form-select" style={{ padding: '0.4rem', width: '150px' }} id={`worker-select-${complaint.id}`}>
                                                                    {workers.map(w => <option key={w.id} value={w.id}>{w.name} ({w.department || 'Gen'})</option>)}
                                                                </select>
                                                                <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem' }} onClick={() => assignWorker(complaint.id, document.getElementById(`worker-select-${complaint.id}`).value)}>
                                                                    Assign
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <span>-</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'workers' && (
                        <div>
                            <div className="grid-cards" style={{ gridTemplateColumns: 'minmax(300px, 1fr) 2fr' }}>
                                <div className="card">
                                    <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Hire/Add Field Worker</h3>
                                    <form onSubmit={handleAddWorker}>
                                        <div className="form-group">
                                            <label className="form-label">Name</label>
                                            <input type="text" className="form-input" required value={newWorker.name} onChange={e => setNewWorker({ ...newWorker, name: e.target.value })} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Email Context</label>
                                            <input type="email" className="form-input" required value={newWorker.email} onChange={e => setNewWorker({ ...newWorker, email: e.target.value })} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Temporary Password</label>
                                            <input type="text" className="form-input" required value={newWorker.password} onChange={e => setNewWorker({ ...newWorker, password: e.target.value })} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Department / Sector</label>
                                            <select className="form-select" required value={newWorker.department} onChange={e => setNewWorker({ ...newWorker, department: e.target.value })}>
                                                <option value="">Select Department</option>
                                                <option value="Road Repair">Road Repair</option>
                                                <option value="Water Supply">Water Supply</option>
                                                <option value="Sanitation">Sanitation</option>
                                                <option value="Electricity">Electricity</option>
                                                <option value="General">General Taskforce</option>
                                            </select>
                                        </div>
                                        <button type="submit" className="btn btn-primary">Create Worker Account</button>
                                    </form>
                                </div>

                                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                                    <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                                        <h3 style={{ margin: 0 }}>Worker Performance Directory</h3>
                                    </div>
                                    <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                                        <table>
                                            <thead>
                                                <tr>
                                                    <th>Worker Info</th>
                                                    <th>Department</th>
                                                    <th>Overall Assigned</th>
                                                    <th>Workload</th>
                                                    <th>Successfully Resolved</th>
                                                    <th>Efficiency</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {workerStats.map(w => {
                                                    const eff = w.assigned ? Math.round(((w.resolved || 0) / w.assigned) * 100) : 0;

                                                    // Workload calculation logic
                                                    const assignedCount = w.assigned || 0;
                                                    let workloadBadge;
                                                    if (assignedCount <= 3) {
                                                        workloadBadge = <span className="badge" style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)', whiteSpace: 'nowrap' }}>🟢 Low Load</span>;
                                                    } else if (assignedCount <= 6) {
                                                        workloadBadge = <span className="badge" style={{ backgroundColor: 'var(--warning-light)', color: 'var(--warning)', whiteSpace: 'nowrap' }}>🟡 Medium Load</span>;
                                                    } else {
                                                        workloadBadge = <span className="badge" style={{ backgroundColor: 'var(--danger-light)', color: 'var(--danger)', whiteSpace: 'nowrap' }}>🔴 Heavy Load</span>;
                                                    }

                                                    return (
                                                        <tr key={w.id}>
                                                            <td style={{ fontWeight: 500 }}>{w.name}</td>
                                                            <td>{w.department}</td>
                                                            <td>{assignedCount} tasks</td>
                                                            <td>{workloadBadge}</td>
                                                            <td><span style={{ color: 'var(--success)', fontWeight: 600 }}>{w.resolved || 0} tasks</span></td>
                                                            <td>{eff}%</td>
                                                            <td>
                                                                <button
                                                                    className="btn"
                                                                    style={{ backgroundColor: 'var(--danger-light)', color: 'var(--danger)', padding: '0.4rem 0.8rem' }}
                                                                    onClick={() => handleRemoveWorker(w.id)}
                                                                    title="Remove Worker"
                                                                >
                                                                    <Trash2 size={16} /> Remove
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
