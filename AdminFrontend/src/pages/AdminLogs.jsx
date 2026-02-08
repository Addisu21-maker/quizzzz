
import React, { useState, useEffect } from 'react';
import '../styles/adminStyles.css';

const AdminLogs = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLogs = async () => {
        try {
            const response = await fetch('http://localhost:4000/api/super-admin/logs');
            if (response.ok) {
                const data = await response.json();
                setLogs(data);
            } else {
                console.error('Failed to fetch logs');
            }
        } catch (error) {
            console.error('Error fetching logs:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    return (
        <div className="admin-logs-container" style={{ padding: '20px' }}>
            <h2>Admin Activity Logs</h2>
            {loading ? (
                <p>Loading logs...</p>
            ) : (
                <div style={{ overflowX: 'auto', backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f3f4f6', textAlign: 'left' }}>
                                <th style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>Timestamp</th>
                                <th style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>Admin</th>
                                <th style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>Action</th>
                                <th style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.length > 0 ? (
                                logs.map((log) => (
                                    <tr key={log._id}>
                                        <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{new Date(log.timestamp).toLocaleString()}</td>
                                        <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{log.adminEmail}</td>
                                        <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}><span style={{ fontWeight: 'bold' }}>{log.action}</span></td>
                                        <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{log.details}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" style={{ padding: '20px', textAlign: 'center' }}>No logs found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AdminLogs;
