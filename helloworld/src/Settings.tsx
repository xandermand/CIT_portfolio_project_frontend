import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import Form from 'react-bootstrap/Form';
import './Settings.css';

interface SettingsContext {
    darkMode: boolean;
    setDarkMode: (value: boolean) => void;
}

interface ToggleProps {
    id: string;
    title: string;
    description: string;
    checked: boolean;
    onChange: (value: boolean) => void;
}

function SettingToggle({ id, title, description, checked, onChange }: ToggleProps) {
    return (
        <div className="setting-option">
            <div>
                <strong>{title}</strong>
                <p>{description}</p>
            </div>

            <Form.Check
                type="switch"
                id={id}
                checked={checked}
                onChange={event => onChange(event.target.checked)}
                aria-label={title}
            />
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
                        type="button"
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
                        <Form.Group className="w-100" controlId="settings-username">
                            <Form.Label>Username</Form.Label>
                            <Form.Control type="text" />
                        </Form.Group>

                        <Form.Group className="w-100" controlId="settings-email">
                            <Form.Label>Email</Form.Label>
                            <Form.Control type="email" />
                        </Form.Group>

                        <Form.Group className="w-100" controlId="settings-country">
                            <Form.Label>Country</Form.Label>
                            <Form.Control type="text" />
                        </Form.Group>

                        <Form.Group className="w-100" controlId="settings-bio">
                            <Form.Label>Bio</Form.Label>
                            <Form.Control as="textarea" rows={5} />
                        </Form.Group>

                        <Form.Group className="w-100" controlId="settings-phone">
                            <Form.Label>Phone Number</Form.Label>
                            <Form.Control type="tel" />
                        </Form.Group>
                    </section>
                )}

                {activeTab === 'Visibility' && (
                    <section className="settings-section">
                        <h2>Visibility</h2>

                        <SettingToggle
                            id="dark-mode"
                            title="Dark Mode"
                            description="Use a darker appearance for the website."
                            checked={darkMode}
                            onChange={setDarkMode}
                        />
                    </section>
                )}

                {activeTab === 'Privacy' && (
                    <section className="settings-section">
                        <h2>Privacy</h2>

                        <Form.Group className="w-100" controlId="profile-visibility">
                            <Form.Label>Profile visibility</Form.Label>
                            <Form.Select
                                value={profileVisibility}
                                onChange={event => setProfileVisibility(event.target.value)}
                            >
                                <option>Public</option>
                                <option>Private</option>
                            </Form.Select>
                        </Form.Group>

                        <Form.Group className="w-100" controlId="list-visibility">
                            <Form.Label>Who can see your lists?</Form.Label>
                            <Form.Select
                                value={listVisibility}
                                onChange={event => setListVisibility(event.target.value)}
                            >
                                <option>Everyone</option>
                                <option>Friends</option>
                                <option>Only me</option>
                            </Form.Select>
                        </Form.Group>
                    </section>
                )}

                {activeTab === 'Notification' && (
                    <section className="settings-section">
                        <h2>Notifications</h2>

                        <SettingToggle
                            id="email-notifications"
                            title="Email notifications"
                            description="Receive updates by email."
                            checked={emailNotifications}
                            onChange={setEmailNotifications}
                        />

                        <SettingToggle
                            id="website-notifications"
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
