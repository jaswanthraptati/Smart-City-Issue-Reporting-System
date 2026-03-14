import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

function getMarkerColor(status) {
    if (status === 'Pending') return '#F59E0B';
    if (status === 'In Progress') return '#3B82F6';
    if (status === 'Resolved') return '#10B981';
    return '#64748B';
}

function createColoredIcon(status) {
    const color = getMarkerColor(status);
    return new L.DivIcon({
        html: `<div style="background:${color};width:20px;height:20px;border-radius:50%;border:2px solid white;box-shadow:0 2px 5px rgba(0,0,0,0.3);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
    });
}

export default function ComplaintMap({ complaints }) {
    const complaintsWithCoords = useMemo(() =>
        complaints.filter(c => c.latitude != null && c.longitude != null && !isNaN(c.latitude) && !isNaN(c.longitude)),
        [complaints]
    );

    const center = useMemo(() => {
        if (complaintsWithCoords.length === 0) return [12.9716, 77.5946];
        const lat = complaintsWithCoords.reduce((s, c) => s + c.latitude, 0) / complaintsWithCoords.length;
        const lng = complaintsWithCoords.reduce((s, c) => s + c.longitude, 0) / complaintsWithCoords.length;
        return [lat, lng];
    }, [complaintsWithCoords]);

    if (complaintsWithCoords.length === 0) {
        return (
            <div className="card" style={{ padding: '1.5rem' }}>
                <h4 style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>Complaint Map</h4>
                <div style={{ height: '350px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-color)', borderRadius: 'var(--border-radius-sm)', color: 'var(--text-muted)' }}>
                    No complaints with location data to display
                </div>
            </div>
        );
    }

    return (
        <div className="card" style={{ padding: '1.5rem' }}>
            <h4 style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>Complaint Map</h4>
            <div style={{ height: '350px', borderRadius: 'var(--border-radius-sm)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                <MapContainer
                    center={center}
                    zoom={12}
                    style={{ height: '100%', width: '100%' }}
                    scrollWheelZoom={true}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {complaintsWithCoords.map((complaint) => (
                        <Marker
                            key={complaint.id}
                            position={[complaint.latitude, complaint.longitude]}
                            icon={createColoredIcon(complaint.status)}
                        >
                            <Popup>
                                <div style={{ minWidth: '160px', fontSize: '0.875rem' }}>
                                    <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{complaint.complaint_id}</div>
                                    <div style={{ marginBottom: '0.25rem' }}><strong>Category:</strong> {complaint.category}</div>
                                    <div style={{ marginBottom: '0.25rem' }}><strong>Status:</strong> {complaint.status}</div>
                                    {complaint.location && (
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                            {complaint.location.substring(0, 40)}{complaint.location.length > 40 ? '...' : ''}
                                        </div>
                                    )}
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>
        </div>
    );
}
