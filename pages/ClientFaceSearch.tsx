
import React, { useState, useEffect } from 'react';
import { Photo, Event } from '../types';
import { getEventByCode, searchFaces, togglePhotoSelection } from '../services/storage';
import { Upload, Search, ArrowLeft, Check, Heart, Camera, Loader2 } from 'lucide-react';
import LazyImage from '../components/LazyImage';

const ClientFaceSearch: React.FC = () => {
  const [event, setEvent] = useState<Event | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [matches, setMatches] = useState<Photo[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
      // Hack to get event code from hash since we are in a sub-route
      const hash = window.location.hash;
      const code = hash.split('/')[3]; // #/client/face-search/:code
      if(code) {
          getEventByCode(code).then(setEvent);
      }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const f = e.target.files[0];
          setFile(f);
          setPreview(URL.createObjectURL(f));
      }
  };

  const handleSearch = async () => {
      if (!event || !file) return;
      setSearching(true);
      setHasSearched(true);
      try {
          const results = await searchFaces(event.id, file);
          setMatches(results);
      } catch (e) {
          alert("Error searching faces");
      } finally {
          setSearching(false);
      }
  };

  const handleBack = () => {
      if (event) window.location.hash = `/client/${event.accessCode}`;
  };

  const toggleSelect = async (photoId: string) => {
      if (!event) return;
      await togglePhotoSelection(event.id, photoId, 'isSelected');
      // Update local state to reflect change immediately
      setMatches(prev => prev.map(p => p.id === photoId ? { ...p, isSelected: !p.isSelected } : p));
  };

  if (!event) return <div className="p-10 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white p-4 shadow-sm border-b border-gray-200 flex items-center gap-4 sticky top-0 z-20">
          <button onClick={handleBack} className="p-2 hover:bg-gray-100 rounded-full">
              <ArrowLeft size={20} />
          </button>
          <div>
              <h1 className="font-bold text-slate-900">Find My Photos</h1>
              <p className="text-xs text-slate-500">{event.name}</p>
          </div>
      </div>

      <div className="flex-1 p-4 md:p-8 max-w-5xl mx-auto w-full">
          
          {/* Upload Section */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center mb-8">
              <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4 relative overflow-hidden">
                  {preview ? (
                      <img src={preview} className="w-full h-full object-cover" alt="Selfie" />
                  ) : (
                      <Camera size={32} className="text-indigo-400" />
                  )}
              </div>
              
              <h2 className="text-xl font-bold text-slate-800 mb-2">Upload a Selfie</h2>
              <p className="text-slate-500 text-sm mb-6 max-w-md mx-auto">
                  We will scan the gallery and show only photos that contain your face. Your photo is not stored.
              </p>

              <div className="flex flex-col gap-4 max-w-xs mx-auto">
                  <label className="bg-gray-100 hover:bg-gray-200 text-slate-700 py-3 px-6 rounded-xl font-medium cursor-pointer transition-colors flex items-center justify-center gap-2">
                      <Upload size={18} />
                      {file ? 'Change Photo' : 'Choose Photo'}
                      <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                  </label>

                  <button 
                    onClick={handleSearch}
                    disabled={!file || searching}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white py-3 px-6 rounded-xl font-bold shadow-lg shadow-indigo-200 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                      {searching ? <Loader2 className="animate-spin" /> : <Search size={18} />}
                      {searching ? 'Scanning Gallery...' : 'Find My Photos'}
                  </button>
              </div>
          </div>

          {/* Results Section */}
          {hasSearched && (
              <div className="space-y-4">
                  <h3 className="font-bold text-lg text-slate-800">Found {matches.length} Matches</h3>
                  
                  {matches.length === 0 ? (
                      <div className="text-center py-20 text-gray-400 bg-white rounded-2xl border border-dashed border-gray-300">
                          <p>No matches found. Try a clearer photo.</p>
                      </div>
                  ) : (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {matches.map(photo => (
                              <div 
                                key={photo.id} 
                                className={`relative aspect-[3/2] rounded-xl overflow-hidden cursor-pointer border-4 transition-all ${photo.isSelected ? 'border-green-500' : 'border-transparent'}`}
                                onClick={() => toggleSelect(photo.id)}
                              >
                                  <LazyImage src={photo.previewUrl} className="w-full h-full object-cover" alt="Match" />
                                  
                                  <div className="absolute bottom-0 inset-x-0 bg-black/60 p-2 text-white text-xs flex justify-between items-center">
                                      <span>Match</span>
                                      {photo.isSelected && <Check size={14} className="text-green-400" />}
                                  </div>

                                  {photo.isSelected && (
                                      <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                                          <div className="bg-green-500 text-white p-2 rounded-full shadow-lg">
                                              <Check size={24} />
                                          </div>
                                      </div>
                                  )}
                              </div>
                          ))}
                      </div>
                  )}
              </div>
          )}
      </div>
    </div>
  );
};

export default ClientFaceSearch;
