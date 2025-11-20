import React, { useState, useEffect } from 'react';
import { AppSettings, PhotoQuality } from '../types';
import { getAppSettings, updateAppSettings } from '../services/storage';
import { Save, Moon, Sun, Bell, Shield, Image } from 'lucide-react';

const AdminSettings: React.FC = () => {
    const [settings, setSettings] = useState<AppSettings | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const load = async () => {
            const data = await getAppSettings();
            setSettings(data);
        };
        load();
    }, []);

    const handleToggle = (key: keyof AppSettings) => {
        if (settings) {
            setSettings({ ...settings, [key]: !settings[key] });
        }
    };

    const handleSave = async () => {
        if (!settings) return;
        setSaving(true);
        await updateAppSettings(settings);
        setSaving(false);
        alert('Settings saved!');
    };

    if (!settings) return <div className="p-10 ml-64">Loading settings...</div>;

    return (
        <div className="p-6 md:p-10 min-h-screen bg-gray-50 ml-0 md:ml-64">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
                <p className="text-slate-500">Configure application defaults and preferences</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Defaults Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 border-b pb-2">Event Defaults</h3>
                    
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex gap-3">
                                <div className="bg-blue-100 p-2 rounded-lg text-blue-600 h-fit"><Shield size={20}/></div>
                                <div>
                                    <p className="font-medium text-slate-900">Apply Watermark by Default</p>
                                    <p className="text-sm text-slate-500">Automatically toggle watermark ON for new events.</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => handleToggle('defaultWatermark')}
                                className={`w-12 h-6 rounded-full transition-colors relative ${settings.defaultWatermark ? 'bg-indigo-600' : 'bg-gray-300'}`}
                            >
                                <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${settings.defaultWatermark ? 'left-7' : 'left-1'}`}></div>
                            </button>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex gap-3">
                                <div className="bg-green-100 p-2 rounded-lg text-green-600 h-fit"><Image size={20}/></div>
                                <div>
                                    <p className="font-medium text-slate-900">Default Photo Quality</p>
                                    <p className="text-sm text-slate-500">Initial quality setting for new events.</p>
                                </div>
                            </div>
                            <select 
                                value={settings.defaultQuality}
                                onChange={(e) => setSettings({ ...settings, defaultQuality: e.target.value as PhotoQuality })}
                                className="border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500"
                            >
                                {Object.values(PhotoQuality).map(q => <option key={q} value={q}>{q}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Notifications & Theme */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 border-b pb-2">System Preferences</h3>

                    <div className="space-y-6">
                         <div className="flex items-center justify-between">
                            <div className="flex gap-3">
                                <div className="bg-yellow-100 p-2 rounded-lg text-yellow-600 h-fit"><Bell size={20}/></div>
                                <div>
                                    <p className="font-medium text-slate-900">Selection Notifications</p>
                                    <p className="text-sm text-slate-500">Receive alerts when clients submit selections.</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => handleToggle('notifyOnSubmit')}
                                className={`w-12 h-6 rounded-full transition-colors relative ${settings.notifyOnSubmit ? 'bg-indigo-600' : 'bg-gray-300'}`}
                            >
                                <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${settings.notifyOnSubmit ? 'left-7' : 'left-1'}`}></div>
                            </button>
                        </div>

                        <div className="flex items-center justify-between opacity-50 cursor-not-allowed">
                            <div className="flex gap-3">
                                <div className="bg-purple-100 p-2 rounded-lg text-purple-600 h-fit"><Moon size={20}/></div>
                                <div>
                                    <p className="font-medium text-slate-900">Dark Mode (Beta)</p>
                                    <p className="text-sm text-slate-500">Switch dashboard interface to dark theme.</p>
                                </div>
                            </div>
                            <button 
                                disabled
                                className={`w-12 h-6 rounded-full transition-colors relative bg-gray-300`}
                            >
                                <div className={`w-4 h-4 bg-white rounded-full absolute top-1 left-1`}></div>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8 flex justify-end">
                <button 
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-bold shadow-lg shadow-indigo-200 transition-all flex items-center gap-2"
                >
                    {saving ? 'Saving...' : 'Save Settings'}
                    <Save size={18} />
                </button>
            </div>
        </div>
    );
};

export default AdminSettings;
