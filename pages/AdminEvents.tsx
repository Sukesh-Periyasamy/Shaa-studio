import React, { useState, useEffect } from 'react';
import { Event, Customer, PhotoQuality, EventStatus } from '../types';
import { getEvents, getCustomers, createEvent } from '../services/storage';
import { Plus, Calendar, Image as ImageIcon, ExternalLink, Copy, CheckCircle, Clock } from 'lucide-react';

interface AdminEventsProps {
  onSelectEvent: (id: string) => void;
}

const AdminEvents: React.FC<AdminEventsProps> = ({ onSelectEvent }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form
  const [eventName, setEventName] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [quality, setQuality] = useState<PhotoQuality>(PhotoQuality.STANDARD);
  const [watermark, setWatermark] = useState(true);
  const [accessCode, setAccessCode] = useState('');

  const fetchData = async () => {
    setLoading(true);
    const [eData, cData] = await Promise.all([getEvents(), getCustomers()]);
    setEvents(eData);
    setCustomers(cData);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const generateCode = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setAccessCode(code);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId || !eventName || !accessCode) return;
    await createEvent({
      customerId: selectedCustomerId,
      name: eventName,
      accessCode,
      quality,
      watermark,
    });
    setIsModalOpen(false);
    resetForm();
    fetchData();
  };

  const resetForm = () => {
    setEventName('');
    setSelectedCustomerId('');
    setAccessCode('');
    setWatermark(true);
  };

  const copyLink = (code: string) => {
    const url = `${window.location.origin}/#/client/${code}`;
    navigator.clipboard.writeText(`Hello! Here is your photo selection gallery link: ${url} \nAccess Code: ${code}`);
    alert('Link copied to clipboard!');
  };

  const getStatusBadge = (status: EventStatus) => {
    switch (status) {
      case EventStatus.PENDING:
        return <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-1 rounded-full flex items-center gap-1"><Clock size={12}/> Pending</span>;
      case EventStatus.OPEN:
        return <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full flex items-center gap-1"><CheckCircle size={12}/> Open</span>;
      case EventStatus.COMPLETED:
        return <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full flex items-center gap-1"><CheckCircle size={12}/> Completed</span>;
    }
  };

  return (
    <div className="p-6 md:p-10 min-h-screen bg-gray-50 ml-0 md:ml-64">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Photo Selection Events</h2>
          <p className="text-slate-500 mt-1">Create events and upload photos for clients</p>
        </div>
        <button
          onClick={() => { setIsModalOpen(true); generateCode(); }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-md transition-all"
        >
          <Plus size={18} />
          New Event
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {events.map((event) => {
            const customer = customers.find(c => c.id === event.customerId);
            return (
                <div key={event.id} className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex flex-col">
                    <div className="p-6 flex-1">
                        <div className="flex justify-between items-start mb-4">
                            <div className="bg-indigo-50 text-indigo-600 rounded-lg p-2">
                                <Calendar size={24} />
                            </div>
                            {getStatusBadge(event.status)}
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-1">{event.name}</h3>
                        <p className="text-slate-500 text-sm mb-4">Client: {customer?.name || 'Unknown'}</p>
                        
                        <div className="bg-gray-50 p-3 rounded-lg flex items-center justify-between mb-4 border border-gray-100">
                             <div>
                                <p className="text-xs text-gray-400 uppercase">Code</p>
                                <p className="font-mono font-bold text-slate-700 tracking-wider">{event.accessCode}</p>
                             </div>
                             <button onClick={() => copyLink(event.accessCode)} className="text-gray-400 hover:text-indigo-600">
                                <Copy size={18} />
                             </button>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                                <ImageIcon size={16} />
                                {event.photos.length} Photos
                            </div>
                            <div>
                                {event.photos.filter(p => p.isSelected).length} Selected
                            </div>
                        </div>
                    </div>
                    <div className="border-t border-gray-100 p-4 bg-gray-50 rounded-b-xl flex justify-between items-center">
                         <span className="text-xs text-gray-400">Created: {new Date(event.createdAt).toLocaleDateString()}</span>
                         <button 
                            onClick={() => onSelectEvent(event.id)}
                            className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold flex items-center gap-1"
                         >
                            Manage <ExternalLink size={14} />
                         </button>
                    </div>
                </div>
            );
        })}
      </div>
      
      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-xl font-bold mb-4">Create New Event</h3>
            <form onSubmit={handleCreate} className="space-y-4">
                
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Customer</label>
                <select 
                    required
                    className="w-full p-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                >
                    <option value="">-- Select --</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.mobile})</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Event Name</label>
                <input
                    required
                    type="text"
                    className="w-full p-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    placeholder="e.g. Smith Wedding"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quality</label>
                    <select 
                        className="w-full p-2 border rounded-lg outline-none bg-white"
                        value={quality}
                        onChange={(e) => setQuality(e.target.value as PhotoQuality)}
                    >
                        {Object.values(PhotoQuality).map(q => <option key={q} value={q}>{q}</option>)}
                    </select>
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Access Code</label>
                    <div className="relative">
                        <input 
                            type="text" 
                            readOnly 
                            value={accessCode} 
                            className="w-full p-2 border rounded-lg bg-gray-100 font-mono text-center" 
                        />
                         <button type="button" onClick={generateCode} className="absolute right-2 top-2 text-xs text-indigo-600 underline">Regenerate</button>
                    </div>
                 </div>
              </div>

              <div className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    id="watermark" 
                    checked={watermark} 
                    onChange={(e) => setWatermark(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <label htmlFor="watermark" className="text-sm text-gray-700">Apply Watermark to Previews</label>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Create Event</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEvents;