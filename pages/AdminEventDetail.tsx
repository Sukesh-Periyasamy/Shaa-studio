
import React, { useState, useEffect } from 'react';
import { Event, EventStatus } from '../types';
import { getEventById, uploadMockPhotos, updateEventStatus, deleteEvent, generateZip } from '../services/storage';
import { ArrowLeft, UploadCloud, Check, Image as ImageIcon, Shield, FileDown, Trash2, LayoutGrid, ListChecks, Lock, Loader2, CheckCircle, RefreshCw } from 'lucide-react';
import LazyImage from '../components/LazyImage';

interface AdminEventDetailProps {
  eventId: string;
  onBack: () => void;
}

type Tab = 'upload' | 'selection';

const AdminEventDetail: React.FC<AdminEventDetailProps> = ({ eventId, onBack }) => {
  const [event, setEvent] = useState<Event | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('upload');
  
  // Upload State
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Zip State
  const [generatingZip, setGeneratingZip] = useState(false);

  // Filter State
  const [selectionFilter, setSelectionFilter] = useState<'all' | 'selected' | 'favorites'>('selected');

  const fetchData = async () => {
    const data = await getEventById(eventId);
    if (data) setEvent(data);
  };

  useEffect(() => {
    fetchData();
  }, [eventId]);

  // --- REAL UPLOAD HANDLER ---
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!event || !e.target.files || e.target.files.length === 0) return;
    const files = e.target.files;
    
    setUploading(true);
    setUploadProgress(0);

    // In a real app, we'd use axios onUploadProgress here
    // Simulating progressive steps
    const progressInterval = setInterval(() => {
        setUploadProgress(prev => (prev < 90 ? prev + 5 : prev));
    }, 200);

    try {
        await uploadMockPhotos(event.id, files);
        setUploadProgress(100);
        setTimeout(() => {
            setUploading(false);
            fetchData();
            alert(`Successfully uploaded ${files.length} photos.`);
        }, 500);
    } catch (err) {
        alert("Upload failed. Please try again.");
        setUploading(false);
    } finally {
        clearInterval(progressInterval);
        e.target.value = '';
    }
  };

  const handleGenerateZip = async () => {
      setGeneratingZip(true);
      try {
          const url = await generateZip(eventId);
          // Simulating download trigger
          const a = document.createElement('a');
          a.href = url; // In mock, this is fake. In real, it works.
          a.download = `shaa-studios-${event?.name}.zip`;
          a.click();
          alert("ZIP Generated! (This is a mock download link)");
      } catch (error) {
          alert("Failed to generate ZIP");
      } finally {
          setGeneratingZip(false);
      }
  };

  const handleMarkCompleted = async () => {
      if (!event) return;
      if(confirm("Mark COMPLETED? This will LOCK the client gallery.")) {
          await updateEventStatus(event.id, EventStatus.COMPLETED);
          fetchData();
      }
  };

  const handleDeleteEvent = async () => {
      if(confirm("DELETE EVENT? This action is irreversible.")) {
          await deleteEvent(eventId);
          onBack();
      }
  };

  if (!event) return <div className="p-10 ml-64">Loading event...</div>;

  const selectedPhotos = event.photos.filter(p => p.isSelected);
  const favoritePhotos = event.photos.filter(p => p.isFavorite);
  const filteredSelection = selectionFilter === 'all' ? event.photos : selectionFilter === 'selected' ? selectedPhotos : favoritePhotos;

  return (
    <div className="p-6 md:p-10 min-h-screen bg-gray-50 ml-0 md:ml-64">
      <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="flex items-center text-gray-500 hover:text-gray-800 transition-colors">
            <ArrowLeft size={20} className="mr-2" /> Back to Events
          </button>
          
          <div className="flex gap-3">
             {event.status === EventStatus.COMPLETED && (
                 <button onClick={() => updateEventStatus(event.id, EventStatus.OPEN).then(fetchData)} className="text-indigo-600 text-sm font-medium flex items-center gap-1">
                    <RefreshCw size={14} /> Reopen
                 </button>
             )}
             <button onClick={handleDeleteEvent} className="text-red-500 text-sm font-medium flex items-center gap-1 hover:underline">
                <Trash2 size={14} /> Delete
            </button>
          </div>
      </div>

      {/* Header Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
        <div className="flex flex-col md:flex-row justify-between gap-4">
            <div>
                <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-3xl font-bold text-slate-900">{event.name}</h1>
                    <span className={`text-xs px-3 py-1 rounded-full border font-medium tracking-wide flex items-center gap-1.5 ${
                        event.status === EventStatus.COMPLETED ? 'bg-gray-100 border-gray-200 text-gray-700' : 
                        event.status === EventStatus.SELECTION_COMPLETED ? 'bg-green-50 border-green-200 text-green-700' :
                        event.status === EventStatus.OPEN ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-yellow-50 border-yellow-200 text-yellow-700'
                    }`}>
                        {event.status === EventStatus.COMPLETED && <Lock size={12} />}
                        {event.status}
                    </span>
                </div>
                <p className="text-slate-500">Access Code: <span className="font-mono font-bold text-slate-900 select-all">{event.accessCode}</span></p>
            </div>
            
            <div className="flex flex-col items-end gap-2">
                 <div className="text-right text-sm text-slate-500">
                    <p>{event.photos.length} Photos Uploaded</p>
                    <p>{selectedPhotos.length} Selected</p>
                 </div>
                 {(event.status === EventStatus.SELECTION_COMPLETED || event.status === EventStatus.COMPLETED) && (
                     <button 
                        onClick={handleGenerateZip}
                        disabled={generatingZip}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg shadow-md flex items-center gap-2 text-sm font-bold transition-all disabled:opacity-50"
                    >
                        {generatingZip ? <Loader2 size={16} className="animate-spin"/> : <FileDown size={16} />}
                        {generatingZip ? 'Zipping...' : 'Download High-Res ZIP'}
                    </button>
                 )}
            </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-gray-200 mb-6">
          <button 
            onClick={() => setActiveTab('upload')}
            className={`pb-4 px-2 flex items-center gap-2 font-medium transition-colors relative ${activeTab === 'upload' ? 'text-indigo-600' : 'text-gray-500'}`}
          >
              <LayoutGrid size={18} /> Gallery Management
              {activeTab === 'upload' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full"></div>}
          </button>
          <button 
            onClick={() => setActiveTab('selection')}
            className={`pb-4 px-2 flex items-center gap-2 font-medium transition-colors relative ${activeTab === 'selection' ? 'text-indigo-600' : 'text-gray-500'}`}
          >
              <ListChecks size={18} /> Review Selection 
              <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-full ml-1">{selectedPhotos.length}</span>
              {activeTab === 'selection' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full"></div>}
          </button>
      </div>

      {/* UPLOAD TAB */}
      {activeTab === 'upload' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-xl font-bold text-slate-800">Photos</h3>
                <label className={`bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all cursor-pointer ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                    {uploading ? <Loader2 size={18} className="animate-spin"/> : <UploadCloud size={18} />}
                    <span>{uploading ? 'Uploading...' : 'Upload Folder'}</span>
                    <input type="file" multiple className="hidden" onChange={handleUpload} />
                </label>
            </div>

            {uploading && (
                <div className="p-6 bg-indigo-50 border-b border-indigo-100">
                    <div className="flex justify-between text-xs font-bold text-indigo-700 mb-1">
                        <span>Processing Images...</span>
                        <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-indigo-200 rounded-full h-2">
                        <div className="bg-indigo-600 h-2 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                    </div>
                    <p className="text-xs text-indigo-500 mt-2 text-center">Creating watermarked previews & thumbnails. Do not close.</p>
                </div>
            )}

            <div className="p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {event.photos.length === 0 ? (
                    <div className="col-span-full py-20 text-center text-gray-400">
                        <ImageIcon size={48} className="mx-auto mb-4 opacity-50" />
                        <p>No photos yet.</p>
                    </div>
                ) : (
                    event.photos.map(photo => (
                        <div key={photo.id} className="relative aspect-[3/2] rounded-lg overflow-hidden group bg-gray-100 border border-gray-200">
                            <LazyImage src={photo.previewUrl} alt={photo.name} className="w-full h-full object-cover" />
                            {photo.facesDetected > 0 && (
                                <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
                                    FACE
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
      )}

      {/* SELECTION TAB */}
      {activeTab === 'selection' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
             <div className="flex gap-2 mb-6">
                <button onClick={() => setSelectionFilter('all')} className={`px-4 py-2 rounded-lg text-sm font-medium ${selectionFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-gray-100'}`}>All</button>
                <button onClick={() => setSelectionFilter('selected')} className={`px-4 py-2 rounded-lg text-sm font-medium ${selectionFilter === 'selected' ? 'bg-green-600 text-white' : 'bg-green-50 text-green-700'}`}>Selected</button>
                <button onClick={() => setSelectionFilter('favorites')} className={`px-4 py-2 rounded-lg text-sm font-medium ${selectionFilter === 'favorites' ? 'bg-pink-600 text-white' : 'bg-pink-50 text-pink-700'}`}>Favorites</button>
             </div>

             <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {filteredSelection.map(photo => (
                    <div key={photo.id} className={`relative aspect-[3/2] rounded-lg overflow-hidden border-4 ${photo.isSelected ? 'border-green-500' : 'border-transparent'}`}>
                        <LazyImage src={photo.previewUrl} alt={photo.name} className="w-full h-full object-cover" />
                        <div className="absolute bottom-0 inset-x-0 bg-black/60 p-2">
                            <p className="text-white text-xs truncate">{photo.name}</p>
                        </div>
                        {photo.isSelected && <div className="absolute top-2 right-2 bg-green-500 text-white p-1 rounded-full"><Check size={12} /></div>}
                    </div>
                ))}
             </div>

             {selectedPhotos.length > 0 && event.status !== EventStatus.COMPLETED && (
                 <div className="mt-8 border-t pt-6 flex justify-end">
                     <button onClick={handleMarkCompleted} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-bold shadow-md flex items-center gap-2">
                        <CheckCircle size={18} /> Finalize & Lock Gallery
                     </button>
                 </div>
             )}
        </div>
      )}
    </div>
  );
};

export default AdminEventDetail;
