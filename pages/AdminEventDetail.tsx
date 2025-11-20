import React, { useState, useEffect } from 'react';
import { Event, Photo, EventStatus } from '../types';
import { getEventById, uploadMockPhotos, updateEventStatus, deleteEvent } from '../services/storage';
import { ArrowLeft, UploadCloud, Check, Image as ImageIcon, Shield, FileDown, Trash2, LayoutGrid, ListChecks, Download, ExternalLink, Lock, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import LazyImage from '../components/LazyImage';

interface AdminEventDetailProps {
  eventId: string;
  onBack: () => void;
}

type Tab = 'upload' | 'selection';

const AdminEventDetail: React.FC<AdminEventDetailProps> = ({ eventId, onBack }) => {
  const [event, setEvent] = useState<Event | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('upload');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Selection View State
  const [selectionFilter, setSelectionFilter] = useState<'all' | 'selected' | 'favorites'>('selected');

  const fetchData = async () => {
    const data = await getEventById(eventId);
    if (data) setEvent(data);
  };

  useEffect(() => {
    fetchData();
  }, [eventId]);

  const handleUploadSim = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!event || !e.target.files || e.target.files.length === 0) return;
    setUploading(true);
    
    // Simulate progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 95) return 95;
        return prev + 5;
      });
    }, 100);

    // Simulate async upload operation
    await uploadMockPhotos(event.id, 10);
    
    clearInterval(interval);
    setUploadProgress(100);
    
    setTimeout(() => {
        setUploading(false);
        setUploadProgress(0);
        fetchData();
        e.target.value = ''; // Reset input
    }, 500);
  };

  const handleDeleteEvent = async () => {
      if(confirm("Are you sure? This will delete all photos and data.")) {
          await deleteEvent(eventId);
          onBack();
      }
  };

  const handleMarkCompleted = async () => {
      if (!event) return;
      if(confirm("Mark this event as COMPLETED? This will lock the gallery for the client.")) {
          await updateEventStatus(event.id, EventStatus.COMPLETED);
          fetchData();
      }
  };

  const handleReopen = async () => {
      if (!event) return;
      if(confirm("Re-open this event? The client will be able to modify their selection again.")) {
          await updateEventStatus(event.id, EventStatus.OPEN);
          fetchData();
      }
  };

  const handleDownloadZip = () => {
      alert("Simulating ZIP generation for high-resolution images...");
  };

  if (!event) return <div className="p-10 ml-64">Loading event...</div>;

  const selectedPhotos = event.photos.filter(p => p.isSelected);
  const favoritePhotos = event.photos.filter(p => p.isFavorite);
  const filteredSelection = selectionFilter === 'all' ? event.photos : selectionFilter === 'selected' ? selectedPhotos : favoritePhotos;

  return (
    <div className="p-6 md:p-10 min-h-screen bg-gray-50 ml-0 md:ml-64">
      <div className="flex items-center justify-between mb-6">
          <button 
            onClick={onBack} 
            disabled={uploading}
            className={`flex items-center text-gray-500 hover:text-gray-800 transition-colors ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <ArrowLeft size={20} className="mr-2" /> Back to Events
          </button>
          <div className="flex gap-2">
             {/* Reopen allowed if closed or if client submitted */}
             {(event.status === EventStatus.COMPLETED || event.status === EventStatus.SELECTION_COMPLETED) && (
                 <button 
                    onClick={handleReopen} 
                    disabled={uploading}
                    className={`text-sm text-indigo-600 hover:underline flex items-center gap-1 ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    <Lock size={14}/> Re-open Event
                </button>
             )}
             <button 
                onClick={handleDeleteEvent} 
                disabled={uploading}
                className={`text-sm text-red-500 hover:text-red-700 hover:underline flex items-center gap-1 ml-4 ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                <Trash2 size={14}/> Delete Event
            </button>
          </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
                <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-3xl font-bold text-slate-900">{event.name}</h1>
                    <span className={`text-xs px-3 py-1 rounded-full border font-medium tracking-wide flex items-center gap-1.5 ${
                        event.status === EventStatus.COMPLETED ? 'bg-gray-100 border-gray-200 text-gray-700' : 
                        event.status === EventStatus.SELECTION_COMPLETED ? 'bg-green-50 border-green-200 text-green-700' :
                        event.status === EventStatus.OPEN ? 'bg-blue-50 border-blue-200 text-blue-700' :
                        'bg-yellow-50 border-yellow-200 text-yellow-700'
                    }`}>
                        {event.status === EventStatus.COMPLETED && <Lock size={12} />}
                        {event.status === EventStatus.SELECTION_COMPLETED && <Check size={12} />}
                        {event.status.toUpperCase().replace('_', ' ')}
                    </span>
                </div>
                <p className="text-slate-500">Access Code: <span className="font-mono font-bold text-slate-800 select-all cursor-pointer">{event.accessCode}</span></p>
            </div>
            
            <div className="flex gap-3">
                {event.status === EventStatus.SELECTION_COMPLETED || event.status === EventStatus.COMPLETED ? (
                     <button 
                        onClick={handleDownloadZip}
                        disabled={uploading}
                        className={`flex items-center gap-2 px-5 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl shadow-md transition-all ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <FileDown size={20} />
                        Download High-Res ZIP
                    </button>
                ) : (
                    <button 
                        className={`flex items-center gap-2 px-5 py-3 bg-gray-100 hover:bg-gray-200 text-slate-600 rounded-xl transition-all ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        onClick={() => alert('Copied: ' + window.location.origin + '/#/client/' + event.accessCode)}
                        disabled={uploading}
                    >
                        <ExternalLink size={18} /> Share Link
                    </button>
                )}
            </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-gray-200 mb-6">
          <button 
            onClick={() => !uploading && setActiveTab('upload')}
            disabled={uploading}
            className={`pb-4 px-2 flex items-center gap-2 font-medium transition-colors relative ${activeTab === 'upload' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-700'} ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
              <LayoutGrid size={18} />
              Gallery Management
              {activeTab === 'upload' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full"></div>}
          </button>
          <button 
            onClick={() => !uploading && setActiveTab('selection')}
            disabled={uploading}
            className={`pb-4 px-2 flex items-center gap-2 font-medium transition-colors relative ${activeTab === 'selection' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-700'} ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
              <ListChecks size={18} />
              Client Selections 
              <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-full ml-1">{selectedPhotos.length}</span>
              {activeTab === 'selection' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full"></div>}
          </button>
      </div>

      {/* TAB CONTENT: UPLOAD */}
      {activeTab === 'upload' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-xl font-bold text-slate-800">Photos ({event.photos.length})</h3>
                <label className={`cursor-pointer bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${uploading ? 'opacity-50 pointer-events-none cursor-not-allowed' : ''}`}>
                    {uploading ? <Loader2 size={18} className="animate-spin" /> : <UploadCloud size={18} />}
                    <span>{uploading ? 'Uploading...' : 'Upload Folder'}</span>
                    <input type="file" multiple className="hidden" onChange={handleUploadSim} disabled={uploading} />
                </label>
            </div>

            {uploading && (
                <div className="p-8 text-center border-b border-gray-100 bg-gray-50">
                    <div className="max-w-md mx-auto mb-2 flex justify-between text-xs font-semibold text-gray-500">
                         <span>Uploading</span>
                         <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full max-w-md mx-auto bg-gray-200 rounded-full h-2.5 mb-4 overflow-hidden">
                        <div className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300 ease-out" style={{ width: `${uploadProgress}%` }}></div>
                    </div>
                    <p className="text-slate-600 font-medium animate-pulse">Processing images, generating previews, and applying watermarks...</p>
                    <p className="text-slate-400 text-xs mt-2">Please do not close this tab.</p>
                </div>
            )}

            {!uploading && event.photos.length === 0 ? (
                <div className="p-20 text-center text-gray-400">
                    <ImageIcon size={48} className="mx-auto mb-4 opacity-50" />
                    <p>No photos uploaded yet. Upload a folder to start.</p>
                </div>
            ) : (
                <div className="p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {event.photos.map(photo => (
                        <div key={photo.id} className="relative aspect-[3/2] rounded-lg overflow-hidden group bg-gray-100 border border-gray-200">
                            <LazyImage 
                                src={photo.previewUrl} 
                                alt={photo.name} 
                                className="w-full h-full object-cover" 
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                                <p className="text-white text-xs font-mono">{photo.name}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
      )}

      {/* TAB CONTENT: SELECTION */}
      {activeTab === 'selection' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
             <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h3 className="text-xl font-bold text-slate-800">Review Selection</h3>
                    <p className="text-sm text-slate-500 mt-1">
                        {selectedPhotos.length} selected, {favoritePhotos.length} favorites.
                    </p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={() => setSelectionFilter('all')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium ${selectionFilter === 'all' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                    >All</button>
                    <button 
                        onClick={() => setSelectionFilter('selected')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${selectionFilter === 'selected' ? 'bg-green-600 text-white' : 'bg-green-50 text-green-700 hover:bg-green-100'}`}
                    >
                        <Check size={14} /> Selected
                    </button>
                    <button 
                        onClick={() => setSelectionFilter('favorites')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${selectionFilter === 'favorites' ? 'bg-pink-600 text-white' : 'bg-pink-50 text-pink-700 hover:bg-pink-100'}`}
                    >
                         Favorites
                    </button>
                </div>
            </div>

            {filteredSelection.length === 0 ? (
                <div className="p-20 text-center text-gray-400">
                    <p>No photos match this filter.</p>
                </div>
            ) : (
                <div className="p-6">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {filteredSelection.map(photo => (
                            <div key={photo.id} className={`relative aspect-[3/2] rounded-lg overflow-hidden border-4 transition-all ${photo.isSelected ? 'border-green-500' : 'border-transparent'}`}>
                                <LazyImage 
                                    src={photo.previewUrl} 
                                    alt={photo.name} 
                                    className="w-full h-full object-cover" 
                                />
                                
                                {/* Selection Status Icons */}
                                <div className="absolute top-2 right-2 flex gap-1 z-10">
                                    {photo.isSelected && <div className="bg-green-500 p-1 rounded-full text-white shadow-sm"><Check size={10} /></div>}
                                    {photo.isFavorite && <div className="bg-pink-500 p-1 rounded-full text-white shadow-sm"><Download size={10} /></div>}
                                </div>

                                {/* Client Comment */}
                                {photo.comment && (
                                    <div className="absolute inset-x-0 bottom-0 bg-black/80 text-white p-2 text-xs z-10">
                                        <span className="font-bold text-yellow-400 block mb-0.5">Client Note:</span>
                                        "{photo.comment}"
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {selectedPhotos.length > 0 && (
                         <div className="mt-8 p-6 bg-gray-50 rounded-xl border border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                             <div>
                                 <h4 className="font-bold text-slate-800 flex items-center gap-2">
                                     Ready to Process?
                                     {event.status === EventStatus.SELECTION_COMPLETED && (
                                         <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Client Submitted</span>
                                     )}
                                 </h4>
                                 <p className="text-sm text-slate-500">Marking as completed will lock client access.</p>
                             </div>
                             <div className="flex gap-3">
                                 <button onClick={handleDownloadZip} className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg text-slate-700 text-sm font-medium">Download CSV</button>
                                 {event.status !== EventStatus.COMPLETED && (
                                     <button 
                                        onClick={handleMarkCompleted} 
                                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow-md flex items-center gap-2"
                                    >
                                        <CheckCircle size={16} />
                                        {event.status === EventStatus.SELECTION_COMPLETED ? 'Finalize & Archive' : 'Mark Event Completed'}
                                    </button>
                                 )}
                             </div>
                         </div>
                    )}
                </div>
            )}
        </div>
      )}

    </div>
  );
};

export default AdminEventDetail;