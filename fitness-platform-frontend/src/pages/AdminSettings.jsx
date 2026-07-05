import { useState, useEffect } from 'react';
import AdminLayout from '../components/AdminLayout';
import settingsService from '../services/settingsService';

const AdminSettings = () => {
    const [settings, setSettings] = useState({
        maintenance_mode: false,
        chatbot_enabled: true
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            setLoading(true);
            const data = await settingsService.getAllSettings();
            // Convert API response to flat key-value format
            const flatSettings = {};
            for (const [key, val] of Object.entries(data)) {
                flatSettings[key] = val.value === 'true';
            }
            setSettings(flatSettings);
        } catch (err) {
            console.error('Failed to load settings:', err);
            setError('Failed to load settings');
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = async (key) => {
        const newValue = !settings[key];
        const previousValue = settings[key];

        // Optimistic update
        setSettings(prev => ({ ...prev, [key]: newValue }));
        setSaved(false);

        try {
            await settingsService.updateSetting(key, String(newValue));
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            // Revert on error
            setSettings(prev => ({ ...prev, [key]: previousValue }));
            setError('Failed to save setting');
            setTimeout(() => setError(null), 3000);
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-gray-400">Loading settings...</div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="p-8 max-w-3xl">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white">Platform Settings</h1>
                    <p className="mt-2 text-gray-400">Configure platform-wide settings</p>
                </div>

                {/* Status Messages */}
                {saved && (
                    <div className="mb-6 bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-3 rounded-xl flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Settings saved successfully
                    </div>
                )}

                {error && (
                    <div className="mb-6 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl flex justify-between items-center">
                        <span>{error}</span>
                        <button onClick={() => setError(null)} className="text-red-300 hover:text-red-200">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                )}

                {/* Maintenance Mode */}
                <div className="bg-[#1c222c] rounded-[20px] p-6 mb-6">
                    <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${settings.maintenance_mode ? 'bg-red-500/20' : 'bg-[#ff6b35]/20'
                            }`}>
                            <svg className={`w-6 h-6 ${settings.maintenance_mode ? 'text-red-400' : 'text-[#ff6b35]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                            </svg>
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-bold text-white">Maintenance Mode</h2>
                                    <p className="text-gray-400 text-sm mt-1">
                                        When enabled, users will see a maintenance page and cannot access the platform. Admins can still access all features.
                                    </p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer ml-4">
                                    <input
                                        type="checkbox"
                                        checked={settings.maintenance_mode}
                                        onChange={() => handleToggle('maintenance_mode')}
                                        className="sr-only peer"
                                    />
                                    <div className="w-14 h-7 bg-[#2a303c] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-red-500"></div>
                                </label>
                            </div>
                            {settings.maintenance_mode && (
                                <div className="mt-4 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                    Platform is currently in maintenance mode - users cannot access
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Chatbot Toggle */}
                <div className="bg-[#1c222c] rounded-[20px] p-6">
                    <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${settings.chatbot_enabled ? 'bg-green-500/20' : 'bg-gray-500/20'
                            }`}>
                            <svg className={`w-6 h-6 ${settings.chatbot_enabled ? 'text-green-400' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                            </svg>
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-bold text-white">Nutrition Chatbot</h2>
                                    <p className="text-gray-400 text-sm mt-1">
                                        Enable or disable the AI-powered nutrition advisor chatbot on the Nutrition page.
                                    </p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer ml-4">
                                    <input
                                        type="checkbox"
                                        checked={settings.chatbot_enabled}
                                        onChange={() => handleToggle('chatbot_enabled')}
                                        className="sr-only peer"
                                    />
                                    <div className="w-14 h-7 bg-[#2a303c] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-green-500"></div>
                                </label>
                            </div>
                            <div className={`mt-4 px-4 py-3 rounded-xl text-sm flex items-center gap-2 ${settings.chatbot_enabled
                                    ? 'bg-green-500/10 border border-green-500/30 text-green-400'
                                    : 'bg-gray-500/10 border border-gray-500/30 text-gray-400'
                                }`}>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={
                                        settings.chatbot_enabled
                                            ? "M5 13l4 4L19 7"
                                            : "M6 18L18 6M6 6l12 12"
                                    } />
                                </svg>
                                {settings.chatbot_enabled
                                    ? 'Chatbot is active - users can get nutrition advice'
                                    : 'Chatbot is disabled - nutrition page shows food search only'
                                }
                            </div>
                        </div>
                    </div>
                </div>

                {/* Info Card */}
                <div className="mt-8 bg-[#0f1216] border border-[#2a303c] rounded-[20px] p-6">
                    <h3 className="text-white font-medium mb-2">About Platform Settings</h3>
                    <p className="text-gray-500 text-sm">
                        These settings take effect immediately across the entire platform.
                        Changes are logged and can be reviewed in the admin audit log.
                    </p>
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminSettings;
