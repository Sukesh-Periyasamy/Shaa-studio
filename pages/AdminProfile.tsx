import React, { useState, useEffect } from 'react';
import { StudioProfile } from '../types';
import { getStudioProfile, updateStudioProfile } from '../services/storage';
import { Save, Upload, Globe, Instagram, Facebook, Youtube, Mail, Phone, User, Image } from 'lucide-react';

const AdminProfile: React.FC = () => {
    const [profile, setProfile] = useState<StudioProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const load = async () => {
            const data = await getStudioProfile();
            setProfile(data);
            setLoading(false);
        };
        load();
    }, []);

    const handleChange = (field: keyof StudioProfile, value: string) => {
        if (profile) {
            setProfile({ ...profile, [field]: value });
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!profile) return;
        setSaving(true);
        await updateStudioProfile(profile);
        setSaving(false);
        alert('Profile updated successfully!');
    };

    if (loading) return <div className="p-10 ml-64">Loading profile...</div>;
    if (!profile) return null;

    return (
        <div className="p-6 md:p-10 min-h-screen bg-gray-50 ml-0 md:ml-64">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Studio Profile</h1>
                    <p className="text-slate-500">Manage your branding and contact details</p>
                </div>
                <button 
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-medium flex items-center gap-2 shadow-lg shadow-indigo-200 transition-all"
                >
                    {saving ? 'Saving...' : 'Save Changes'}
                    {!saving && <Save size={18} />}
                </button>
            </header>

            <form className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Branding */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="font-bold text-slate-800 mb-4">Branding</h3>
                        
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Cover Image</label>
                            <div className="relative h-32 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden group cursor-pointer hover:border-indigo-400 transition-colors">
                                {profile.coverUrl ? (
                                    <img src={profile.coverUrl} className="w-full h-full object-cover" alt="Cover" />
                                ) : (
                                    <div className="text-center text-gray-400">
                                        <Image size={24} className="mx-auto mb-1" />
                                        <span className="text-xs">Upload Cover</span>
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Upload className="text-white" size={24} />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                             <div className="relative w-20 h-20 bg-gray-100 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden group cursor-pointer hover:border-indigo-400 transition-colors shrink-0">
                                {profile.logoUrl ? (
                                    <img src={profile.logoUrl} className="w-full h-full object-cover" alt="Logo" />
                                ) : (
                                    <span className="text-xs text-gray-400">Logo</span>
                                )}
                             </div>
                             <div className="flex-1">
                                <p className="text-sm font-medium text-slate-900">Studio Logo</p>
                                <p className="text-xs text-slate-500 mb-2">Recommended: 500x500px</p>
                                <button type="button" className="text-xs text-indigo-600 font-bold hover:underline">Upload New</button>
                             </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                         <h3 className="font-bold text-slate-800 mb-4">Basic Info</h3>
                         <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Studio Name</label>
                                <div className="relative">
                                    <input 
                                        type="text" 
                                        className="w-full p-2.5 pl-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        value={profile.studioName}
                                        onChange={(e) => handleChange('studioName', e.target.value)}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Owner Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-2.5 text-gray-400" size={16} />
                                    <input 
                                        type="text" 
                                        className="w-full p-2.5 pl-10 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        value={profile.ownerName}
                                        onChange={(e) => handleChange('ownerName', e.target.value)}
                                    />
                                </div>
                            </div>
                         </div>
                    </div>
                </div>

                {/* Right Column: Contact & Socials */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="font-bold text-slate-800 mb-4">Contact Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-2.5 text-gray-400" size={16} />
                                    <input 
                                        type="email" 
                                        className="w-full p-2.5 pl-10 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        value={profile.email}
                                        onChange={(e) => handleChange('email', e.target.value)}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-2.5 text-gray-400" size={16} />
                                    <input 
                                        type="tel" 
                                        className="w-full p-2.5 pl-10 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        value={profile.mobile}
                                        onChange={(e) => handleChange('mobile', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="font-bold text-slate-800 mb-4">Social Media & Web</h3>
                        <div className="space-y-4">
                             <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Website</label>
                                <div className="relative">
                                    <Globe className="absolute left-3 top-2.5 text-gray-400" size={16} />
                                    <input 
                                        type="url" 
                                        className="w-full p-2.5 pl-10 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        placeholder="https://"
                                        value={profile.website || ''}
                                        onChange={(e) => handleChange('website', e.target.value)}
                                    />
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Instagram</label>
                                    <div className="relative">
                                        <Instagram className="absolute left-3 top-2.5 text-pink-500" size={16} />
                                        <input 
                                            type="text" 
                                            className="w-full p-2.5 pl-10 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                            placeholder="@username"
                                            value={profile.instagram || ''}
                                            onChange={(e) => handleChange('instagram', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Facebook</label>
                                    <div className="relative">
                                        <Facebook className="absolute left-3 top-2.5 text-blue-600" size={16} />
                                        <input 
                                            type="text" 
                                            className="w-full p-2.5 pl-10 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                            placeholder="Page Name"
                                            value={profile.facebook || ''}
                                            onChange={(e) => handleChange('facebook', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">YouTube</label>
                                    <div className="relative">
                                        <Youtube className="absolute left-3 top-2.5 text-red-600" size={16} />
                                        <input 
                                            type="text" 
                                            className="w-full p-2.5 pl-10 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                            placeholder="Channel"
                                            value={profile.youtube || ''}
                                            onChange={(e) => handleChange('youtube', e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default AdminProfile;