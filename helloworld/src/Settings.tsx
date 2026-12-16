
import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import './Settings.css';

interface SettingsContext {
    darkMode: boolean;
    setDarkMode: (value: boolean) => void;
}

function Settings() {
    const { darkMode, setDarkMode } = useOutletContext<SettingsContext>();
    const [activeTab, setActiveTab] = useState('Profile');

    const tabs = ['Profile', 'Visibility', 'Privacy', 'Auth', 'Notification'];

    return (
        <main className="settings-page">

            <nav className="settings-tabs">
                {tabs.map(tab => (
                    <button
                        key={tab}
                        className={activeTab === tab ? 'settings-tab active' : 'settings-tab'}
                        onClick={() => setActiveTab(tab)}
                    >
                        {tab}
                    </button>
                ))}
            </nav>

            <div className="settings-content">

                {activeTab === 'Profile' && (
                    <section className="settings-section">
                        <label>Username</label>
                        <input type="text" />

                        <label>Email</label>
                        <input type="email" />

                        <label>Country</label>
                        <input type="text" />

                        <label>Bio</label>
                        <textarea rows={5} />

                        <label>Phone Number</label>
                        <input type="tel" />
                    </section>
                )}

                {activeTab === 'Visibility' && (
                    <section className="settings-section">
                        <h2>Visibility</h2>

                        <div className="setting-option">
                            <div>
                                <strong>Dark Mode</strong>
                                <p>Use a darker appearance for the website.</p>
                            </div>

                            <label className="switch">
                                <input
                                    type="checkbox"
                                    checked={darkMode}
                                    onChange={event => setDarkMode(event.target.checked)}
                                />
                                <span className="switch-slider"></span>
                            </label>
                        </div>
                    </section>
                )}

                {activeTab === 'Privacy' && (
                    <section className="settings-section">
                        <h2>Privacy</h2>

                        <label>Profile visibility</label>
                        <input type="text" placeholder="Public / Private" />

                        <label>Who can see your lists?</label>
                        <input type="text" placeholder="Everyone / Friends / Only me" />
                    </section>
                )}

                {activeTab === 'Auth' && (
                    <section className="settings-section">
                        <h2>Authentication</h2>

                        <label>Current Password</label>
                        <input type="password" />

                        <label>New Password</label>
                        <input type="password" />

                        <label>Confirm New Password</label>
                        <input type="password" />
                    </section>
                )}

                {activeTab === 'Notification' && (
                    <section className="settings-section">
                        <h2>Notifications</h2>

                        <label>Email notifications</label>
                        <input type="text" placeholder="On / Off" />

                        <label>Website notifications</label>
                        <input type="text" placeholder="On / Off" />
                    </section>
                )}

            </div>
        </main>
    );
}

export default Settings;
