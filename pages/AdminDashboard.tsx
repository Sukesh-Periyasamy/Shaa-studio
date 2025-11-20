import React, { useEffect, useState } from 'react';
import { ActivityLog, DashboardStats } from '../types';
import { getDashboardStats, getActivityLogs } from '../services/storage';
import { Users, Camera, CheckCircle, Clock, Image, Activity, Bell } from 'lucide-react';

const AdminDashboard: React.FC = () => {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [activities, setActivities] = useState<ActivityLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            const [s, a] = await Promise.all([getDashboardStats(), getActivityLogs()]);
            setStats(s);
            setActivities(a);
            setLoading(false);
        };
        loadData();
    }, []);

    if (loading) return <div className="p-10 ml-64">Loading dashboard...</div>;

    return (
        <div className="p-6 md:p-10 min-h-screen bg-gray-50 ml-0 md:ml-64">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
                <p className="text-slate-500">Welcome back! Here is what's happening in your studio.</p>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start justify-between">
                    <div>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Total Customers</p>
                        <h3 className="text-3xl font-bold text-slate-800 mt-1">{stats?.totalCustomers}</h3>
                    </div>
                    <div className="bg-blue-100 p-3 rounded-lg text-blue-600">
                        <Users size={24} />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start justify-between">
                    <div>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Active Events</p>
                        <h3 className="text-3xl font-bold text-slate-800 mt-1">{stats?.activeEvents}</h3>
                    </div>
                    <div className="bg-indigo-100 p-3 rounded-lg text-indigo-600">
                        <Camera size={24} />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start justify-between">
                    <div>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Pending Selection</p>
                        <h3 className="text-3xl font-bold text-slate-800 mt-1">{stats?.pendingSelections}</h3>
                    </div>
                    <div className="bg-orange-100 p-3 rounded-lg text-orange-600">
                        <Clock size={24} />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start justify-between">
                    <div>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Total Photos</p>
                        <h3 className="text-3xl font-bold text-slate-800 mt-1">{stats?.totalPhotos}</h3>
                    </div>
                    <div className="bg-green-100 p-3 rounded-lg text-green-600">
                        <Image size={24} />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Activity */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                            <Activity size={20} className="text-indigo-500" />
                            Recent Activity
                        </h3>
                        <button className="text-sm text-indigo-600 hover:underline">View All</button>
                    </div>
                    
                    <div className="space-y-6">
                        {activities.length === 0 ? (
                            <p className="text-gray-400 italic">No recent activity.</p>
                        ) : (
                            activities.slice(0, 8).map((log) => (
                                <div key={log.id} className="flex gap-4">
                                    <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                                        log.type === 'success' ? 'bg-green-500' : 
                                        log.type === 'warning' ? 'bg-red-500' : 'bg-blue-500'
                                    }`} />
                                    <div>
                                        <p className="text-sm font-medium text-slate-900">{log.action}</p>
                                        <p className="text-xs text-slate-500">{log.description}</p>
                                        <p className="text-[10px] text-slate-400 mt-1">{new Date(log.timestamp).toLocaleString()}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Quick Actions / Notifications */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl shadow-lg p-6 text-white">
                        <h3 className="font-bold text-lg mb-2">Ready to deliver?</h3>
                        <p className="text-indigo-100 text-sm mb-4">You have {stats?.pendingSelections} events where clients have finished selection.</p>
                        <button className="bg-white text-indigo-700 px-4 py-2 rounded-lg text-sm font-bold shadow-sm w-full hover:bg-indigo-50 transition-colors">
                            Process Selections
                        </button>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <Bell size={18} className="text-yellow-500" />
                            System Status
                        </h3>
                        <div className="space-y-3">
                             <div className="flex items-center justify-between text-sm">
                                <span className="text-slate-600">Storage Usage</span>
                                <span className="text-slate-900 font-mono">45%</span>
                             </div>
                             <div className="w-full bg-gray-200 rounded-full h-2">
                                <div className="bg-green-500 h-2 rounded-full" style={{ width: '45%' }}></div>
                             </div>
                             
                             <div className="flex items-center justify-between text-sm pt-2">
                                <span className="text-slate-600">Queue Status</span>
                                <span className="text-green-600 font-medium flex items-center gap-1"><CheckCircle size={12}/> Operational</span>
                             </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
