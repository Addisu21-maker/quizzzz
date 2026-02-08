
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/adminStyles.css';

const SystemSettings = () => {
    const [settings, setSettings] = useState({
        maintenanceMode: false,
        allowUserSignup: true,
        systemName: ''
    });
    const [loading, setLoading] = useState(false);
    const [backupStatus, setBackupStatus] = useState('');

    const fetchSettings = async () => {
        try {
            const response = await axios.get('http://localhost:4000/api/super-admin/settings');
            setSettings(response.data);
        } catch (error) {
            console.error('Error fetching settings:', error);
        }
    };

    const handleUpdate = async (field, value) => {
        setLoading(true);
        try {
            const adminEmail = localStorage.getItem('adminEmail');
            await axios.patch('http://localhost:4000/api/super-admin/settings/update', {
                [field]: value,
                updatedBy: adminEmail
            });
            fetchSettings();
            alert('Settings updated successfully');
        } catch (error) {
            console.error('Error updating settings:', error);
            alert('Failed to update settings');
        } finally {
            setLoading(false);
        }
    };

    const handleBackup = async () => {
        setBackupStatus('Backing up...');
        try {
            const adminEmail = localStorage.getItem('adminEmail');
            await axios.post('http://localhost:4000/api/super-admin/backup', { adminEmail });
            setBackupStatus('Backup completed successfully!');
        } catch (error) {
            setBackupStatus('Backup failed.');
        }
    };

    const handleRestore = async () => {
        if (!window.confirm('WARNING: Restore will overwrite current data. Are you sure?')) return;
        setBackupStatus('Restoring...');
        try {
            await axios.post('http://localhost:4000/api/super-admin/restore');
            setBackupStatus('System restored successfully!');
        } catch (error) {
            setBackupStatus('Restore failed.');
        }
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
            <h2>System Settings</h2>

            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
                <h3>General Settings</h3>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px 0', borderBottom: '1px solid #eee' }}>
                    <div>
                        <strong>Maintenance Mode</strong>
                        <p style={{ color: '#666', fontSize: '14px', margin: '5px 0' }}>Disable access for regular users during maintenance.</p>
                    </div>
                    <label className="switch">
                        <input
                            type="checkbox"
                            checked={settings.maintenanceMode}
                            onChange={(e) => handleUpdate('maintenanceMode', e.target.checked)}
                            disabled={loading}
                        />
                        <span className="slider round"></span>
                    </label>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px 0' }}>
                    <div>
                        <strong>Allow User Signup</strong>
                        <p style={{ color: '#666', fontSize: '14px', margin: '5px 0' }}>Enable or disable new user registrations.</p>
                    </div>
                    <label className="switch">
                        <input
                            type="checkbox"
                            checked={settings.allowUserSignup}
                            onChange={(e) => handleUpdate('allowUserSignup', e.target.checked)}
                            disabled={loading}
                        />
                        <span className="slider round"></span>
                    </label>
                </div>
            </div>

            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                <h3>Data Management</h3>
                <div style={{ display: 'flex', gap: '15px', marginTop: '15px' }}>
                    <button
                        onClick={handleBackup}
                        style={{ padding: '10px 20px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                    >
                        Backup Database
                    </button>
                    <button
                        onClick={handleRestore}
                        style={{ padding: '10px 20px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                    >
                        Restore Database
                    </button>
                </div>
                {backupStatus && <p style={{ marginTop: '10px', color: '#166534', fontWeight: 'bold' }}>{backupStatus}</p>}
            </div>

            <style>{`
                .switch {
                    position: relative;
                    display: inline-block;
                    width: 60px;
                    height: 34px;
                }
                .switch input { 
                    opacity: 0;
                    width: 0;
                    height: 0;
                }
                .slider {
                    position: absolute;
                    cursor: pointer;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-color: #ccc;
                    -webkit-transition: .4s;
                    transition: .4s;
                    border-radius: 34px;
                }
                .slider:before {
                    position: absolute;
                    content: "";
                    height: 26px;
                    width: 26px;
                    left: 4px;
                    bottom: 4px;
                    background-color: white;
                    -webkit-transition: .4s;
                    transition: .4s;
                    border-radius: 50%;
                }
                input:checked + .slider {
                    background-color: #2196F3;
                }
                input:checked + .slider:before {
                    -webkit-transform: translateX(26px);
                    -ms-transform: translateX(26px);
                    transform: translateX(26px);
                }
            `}</style>
        </div>
    );
};

export default SystemSettings;
