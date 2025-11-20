import React, { useState, useEffect, useMemo } from 'react';
import { Event, Photo, EventStatus } from '../types';
import { getEventByCode, togglePhotoSelection, submitSelection, updatePhotoComment } from '../services/storage';
import { Heart, X, Check, CheckCircle, Grid, LogOut, ChevronLeft, ChevronRight, MessageCircle, Save, Lock } from 'lucide-react';
import LazyImage from '../components/LazyImage';

interface ClientGalleryProps {
  accessCode: string;
  onLogout: () => void;
  onSuccess: () => void;
}

const ClientGallery: React.FC<ClientGalleryProps> = ({ accessCode, onLogout, onSuccess }) => {
  const [event, setEvent] = useState<Event | null>(null);
  const [filter, setFilter] = useState<'all' | 'selected' | 'favorites'>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Local comment state for the lightbox
  const [commentDraft, setCommentDraft] = useState('');
  const [isCommentDirty, setIsCommentDirty] = useState(false);

  useEffect(() => {
    const load = async () => {
      const data = await getEventByCode(accessCode);
      if (data) setEvent(data);
    };
    load();
  }, [accessCode]);

  // Reset comment draft when lightbox changes
  useEffect(() => {
    if (event && lightboxIndex !== null) {
        const photo = filteredPhotos[lightboxIndex];
        if (photo) {
            setCommentDraft(photo.comment || '');
            setIsCommentDirty(false);
        }
    }
  }, [lightboxIndex, event]); // Intentionally dependent on filteredPhotos logic essentially

  // Re-fetch function to update UI after interaction
  const refreshEvent = async () => {
    const data = await getEventByCode(accessCode);
    if (data) setEvent(data);
  };

  // Check if gallery is in read-only mode (Submitted or Completed)
  const isReadOnly = useMemo(() => {
    if (!event) return false;
    return event.status === EventStatus.SELECTION_COMPLETED || event.status === EventStatus.COMPLETED;
  }, [event]);

  const handleInteraction = async (photoId: string, type: 'isSelected' | 'isFavorite' | 'isRejected') => {
    if (isReadOnly) return;
    if (!event) return;
    await togglePhotoSelection(event.id, photoId, type);
    refreshEvent();
  };

  const handleSaveComment = async () => {
      if (!event || lightboxIndex === null || isReadOnly) return;
      const photo = filteredPhotos[lightboxIndex];
      await updatePhotoComment(event.id, photo.id, commentDraft);
      setIsCommentDirty(false);
      refreshEvent();
  };

  const handleSubmit = async () => {
    if (!event) return;
    if (confirm('Are you sure you are finished? Once submitted, you cannot change your selection.')) {
        setSubmitting(true);
        await submitSelection(event.id);
        setSubmitting(false);
        onSuccess();
    }
  };

  const filteredPhotos = useMemo(() => {
    if (!event) return [];
    return event.photos.filter(p => {
        if (filter === 'selected') return p.isSelected;
        if (filter === 'favorites') return p.isFavorite;
        return !p.isRejected; // Don't show rejected in main view
    });
  }, [event, filter]);

  // Navigation in lightbox
  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCommentDirty && !isReadOnly) handleSaveComment(); // Auto save on nav
    if (lightboxIndex !== null && lightboxIndex > 0) setLightboxIndex(lightboxIndex - 1);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCommentDirty && !isReadOnly) handleSaveComment(); // Auto save on nav
    if (lightboxIndex !== null && filteredPhotos.length > lightboxIndex + 1) setLightboxIndex(lightboxIndex + 1);
  };

  if (!event) return <div className="text-white p-10">Loading Gallery...</div>;

  const selectedCount = event.photos.filter(p => p.isSelected).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white sticky top-0 z-30 border-b border-gray-200 shadow-sm px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">
                {event.customerId.charAt(0).toUpperCase()}
            </div>
            <div>
                <h1 className="font-bold text-slate-900 text-sm md:text-base">{event.name}</h1>
                <p className="text-xs text-slate-500">{selectedCount} Selected</p>
            </div>
        </div>

        <div className="flex items-center gap-3">
             {isReadOnly ? (
                <span className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border ${
                    event.status === EventStatus.COMPLETED 
                    ? 'bg-gray-100 border-gray-200 text-gray-600' 
                    : 'bg-green-50 border-green-200 text-green-700'
                }`}>
                    {event.status === EventStatus.COMPLETED ? <Lock size={14} /> : <CheckCircle size={14} />}
                    {event.status === EventStatus.COMPLETED ? 'Gallery Closed' : 'Selection Submitted'}
                </span>
             ) : (
                <button 
                    onClick={handleSubmit}
                    disabled={selectedCount === 0}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg shadow-indigo-200 transition-all flex items-center gap-2"
                >
                    {submitting ? 'Sending...' : 'Submit Selection'} <Check size={16} />
                </button>
             )}
             <button onClick={onLogout} className="p-2 text-slate-400 hover:bg-gray-100 rounded-full">
                <LogOut size={20} />
             </button>
        </div>
      </header>

      {/* Toolbar */}
      <div className="py-4 px-4 md:px-8 flex justify-center gap-2 sticky top-16 z-20 pointer-events-none">
         <div className="bg-white/80 backdrop-blur-md p-1 rounded-full shadow-lg border border-gray-200 flex gap-1 pointer-events-auto">
            <button 
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${filter === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-gray-100'}`}
            >
                All Photos
            </button>
            <button 
                onClick={() => setFilter('favorites')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${filter === 'favorites' ? 'bg-pink-500 text-white' : 'text-slate-600 hover:bg-gray-100'}`}
            >
                <Heart size={14} className={filter === 'favorites' ? 'fill-current' : ''} /> Favorites
            </button>
            <button 
                onClick={() => setFilter('selected')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${filter === 'selected' ? 'bg-green-500 text-white' : 'text-slate-600 hover:bg-gray-100'}`}
            >
                <CheckCircle size={14} /> Selected
            </button>
         </div>
      </div>

      {/* Grid */}
      <div className="p-4 md:p-8 pt-2">
        {filteredPhotos.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
                <Grid size={48} className="mx-auto mb-4 opacity-30" />
                <p>No photos found in this filter.</p>
            </div>
        ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {filteredPhotos.map((photo, idx) => (
                    <div 
                        key={photo.id} 
                        className={`relative group aspect-[3/2] rounded-lg overflow-hidden bg-gray-200 cursor-pointer transition-transform hover:scale-[1.02] ${photo.isSelected ? 'ring-4 ring-green-500' : ''}`}
                        onClick={() => setLightboxIndex(idx)}
                    >
                        <LazyImage 
                            src={photo.previewUrl} 
                            alt="Preview" 
                            className="w-full h-full object-cover" 
                        />
                        
                        {/* Watermark Overlay */}
                        {event.watermark && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40 z-10">
                                <div className="text-white text-xl font-bold -rotate-45 select-none drop-shadow-md">PROOF</div>
                            </div>
                        )}

                        {/* Comment Indicator */}
                        {photo.comment && (
                            <div className="absolute top-2 left-2 bg-white/90 text-slate-900 p-1.5 rounded-full shadow-sm z-20">
                                <MessageCircle size={12} />
                            </div>
                        )}

                        {/* Action Overlay (Desktop Hover / Mobile Always partial) */}
                        {!isReadOnly && (
                            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/70 to-transparent flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20">
                                <button 
                                    onClick={(e) => { e.stopPropagation(); handleInteraction(photo.id, 'isFavorite'); }}
                                    className={`p-2 rounded-full ${photo.isFavorite ? 'bg-pink-500 text-white' : 'bg-white/20 text-white hover:bg-white/40'}`}
                                >
                                    <Heart size={16} className={photo.isFavorite ? 'fill-current' : ''} />
                                </button>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); handleInteraction(photo.id, 'isSelected'); }}
                                    className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 ${photo.isSelected ? 'bg-green-500 text-white' : 'bg-white text-slate-900'}`}
                                >
                                    {photo.isSelected ? 'SELECTED' : 'SELECT'}
                                </button>
                            </div>
                        )}
                        
                        {/* Mobile Indicators (Visible always) */}
                        <div className="absolute top-2 right-2 flex gap-1 z-20">
                             {photo.isFavorite && <div className="bg-pink-500 p-1 rounded-full shadow-sm"><Heart size={10} className="text-white fill-current" /></div>}
                             {photo.isSelected && <div className="bg-green-500 p-1 rounded-full shadow-sm"><Check size={10} className="text-white" /></div>}
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && filteredPhotos[lightboxIndex] && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col md:flex-row backdrop-blur-sm" onClick={() => setLightboxIndex(null)}>
            
            {/* Main Image Area */}
            <div className="flex-1 relative flex items-center justify-center p-4 h-[60vh] md:h-full">
                <div className="relative w-full h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                    <LazyImage 
                        src={filteredPhotos[lightboxIndex].url} 
                        className="max-h-[calc(100vh-100px)] md:max-h-[90vh] max-w-full object-contain shadow-2xl rounded-sm" 
                        alt="Full size" 
                        showSpinner={true}
                    />
                    {event.watermark && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30 z-20">
                            <div className="text-white text-4xl md:text-6xl font-bold -rotate-45 select-none drop-shadow-lg border-4 border-white p-6 md:p-10">PROOF</div>
                        </div>
                    )}
                </div>
                
                {/* Navigation Arrows */}
                <button onClick={handlePrev} className="absolute left-2 md:left-6 text-white/50 hover:text-white p-4 z-50"><ChevronLeft size={48} /></button>
                <button onClick={handleNext} className="absolute right-2 md:right-6 text-white/50 hover:text-white p-4 z-50"><ChevronRight size={48} /></button>
            </div>

            {/* Sidebar Controls */}
            <div className="w-full md:w-96 bg-slate-900 text-white border-t md:border-t-0 md:border-l border-slate-800 flex flex-col p-6 gap-6 overflow-y-auto h-[40vh] md:h-full shadow-xl" onClick={(e) => e.stopPropagation()}>
                
                <div className="flex justify-between items-center">
                    <h3 className="font-medium text-lg text-slate-300">{filteredPhotos[lightboxIndex].name}</h3>
                    <button onClick={() => setLightboxIndex(null)} className="text-slate-400 hover:text-white"><X size={24} /></button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                    <button 
                        onClick={() => handleInteraction(filteredPhotos[lightboxIndex].id, 'isFavorite')}
                        disabled={isReadOnly}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${filteredPhotos[lightboxIndex].isFavorite ? 'border-pink-500 bg-pink-500/10 text-pink-500' : 'border-slate-700 text-slate-400 hover:bg-slate-800'} ${isReadOnly ? 'opacity-50 cursor-not-allowed hover:bg-transparent' : ''}`}
                    >
                        <Heart size={24} className={filteredPhotos[lightboxIndex].isFavorite ? 'fill-current' : ''} />
                        <span className="text-xs mt-1">Favorite</span>
                    </button>

                    <button 
                        onClick={() => handleInteraction(filteredPhotos[lightboxIndex].id, 'isSelected')}
                        disabled={isReadOnly}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${filteredPhotos[lightboxIndex].isSelected ? 'border-green-500 bg-green-500/10 text-green-500' : 'border-slate-700 text-slate-400 hover:bg-slate-800'} ${isReadOnly ? 'opacity-50 cursor-not-allowed hover:bg-transparent' : ''}`}
                    >
                        <CheckCircle size={24} />
                        <span className="text-xs mt-1">{filteredPhotos[lightboxIndex].isSelected ? 'Selected' : 'Select'}</span>
                    </button>

                    <button 
                        onClick={() => handleInteraction(filteredPhotos[lightboxIndex].id, 'isRejected')}
                        disabled={isReadOnly}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${filteredPhotos[lightboxIndex].isRejected ? 'border-red-500 bg-red-500/10 text-red-500' : 'border-slate-700 text-slate-400 hover:bg-slate-800'} ${isReadOnly ? 'opacity-50 cursor-not-allowed hover:bg-transparent' : ''}`}
                    >
                        <X size={24} />
                        <span className="text-xs mt-1">Reject</span>
                    </button>
                </div>

                {!isReadOnly ? (
                    <div className="flex-1 flex flex-col">
                        <label className="text-xs uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-2">
                            <MessageCircle size={14} /> Comments for studio
                        </label>
                        <textarea
                            className="w-full flex-1 bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 resize-none"
                            placeholder="Any specific requests like cropping, B&W, etc..."
                            value={commentDraft}
                            onChange={(e) => { setCommentDraft(e.target.value); setIsCommentDirty(true); }}
                            onBlur={handleSaveComment}
                        />
                        {isCommentDirty && (
                            <button onClick={handleSaveComment} className="mt-2 flex items-center justify-center gap-2 bg-indigo-600 text-white py-2 rounded-lg text-xs font-bold uppercase tracking-wide hover:bg-indigo-500 transition-colors">
                                <Save size={14} /> Save Comment
                            </button>
                        )}
                    </div>
                ) : filteredPhotos[lightboxIndex].comment ? (
                     <div className="bg-slate-800 p-4 rounded-lg">
                        <p className="text-xs text-slate-500 uppercase mb-1">Your Comment</p>
                        <p className="text-sm text-slate-300 italic">"{filteredPhotos[lightboxIndex].comment}"</p>
                     </div>
                ) : (
                    <div className="bg-slate-800/50 p-4 rounded-lg text-center text-slate-500 text-sm">
                        Interactions disabled (ReadOnly)
                    </div>
                )}
                
                <div className="mt-auto text-center text-xs text-slate-600">
                    Image {lightboxIndex + 1} of {filteredPhotos.length}
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default ClientGallery;