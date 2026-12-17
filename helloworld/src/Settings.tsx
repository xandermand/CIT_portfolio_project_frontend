
import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import './Settings.css';

interface SettingsContext {
    darkMode: boolean;
    setDarkMode: (value: boolean) => void;
}

interface ToggleProps {
    title: string;
    description: string;
    checked: boolean;
    onChange: (value: boolean) => void;
}

function SettingToggle({ title, description, checked, onChange }: ToggleProps) {
    return (
        <div className="setting-option">
            <div>
                <strong>{title}</strong>
                <p>{description}</p>
            </div>

            <label className="switch">
                <input
                    type="checkbox"
                    checked={checked}
                    onChange={event => onChange(event.target.checked)}
                />
                <span className="switch-slider"></span>
            </label>
        </div>
    );
}

function Settings() {
    const { darkMode, setDarkMode } = useOutletContext<SettingsContext>();
    const [activeTab, setActiveTab] = useState('Profile');

    const [profileVisibility, setProfileVisibility] = useState('Public');
    const [listVisibility, setListVisibility] = useState('Everyone');
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [websiteNotifications, setWebsiteNotifications] = useState(true);

    const tabs = ['Profile', 'Visibility', 'Privacy', 'Notification'];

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

                        <label htmlFor="profile-visibility">Profile visibility</label>
                        <select
                            id="profile-visibility"
                            value={profileVisibility}
                            onChange={event => setProfileVisibility(event.target.value)}
                        >
                            <option>Public</option>
                            <option>Private</option>
                        </select>

                        <label htmlFor="list-visibility">Who can see your lists?</label>
                        <select
                            id="list-visibility"
                            value={listVisibility}
                            onChange={event => setListVisibility(event.target.value)}
                        >
                            <option>Everyone</option>
                            <option>Friends</option>
                            <option>Only me</option>
                        </select>
                    </section>
                )}

                {activeTab === 'Notification' && (
                    <section className="settings-section">
                        <h2>Notifications</h2>

                        <SettingToggle
                            title="Email notifications"
                            description="Receive updates by email."
                            checked={emailNotifications}
                            onChange={setEmailNotifications}
                        />

                        <SettingToggle
                            title="Website notifications"
                            description="Show notifications while you are on the website."
                            checked={websiteNotifications}
                            onChange={setWebsiteNotifications}
                        />
                    </section>
                )}

            </div>
        </main>
    );
}

export default Settings;
