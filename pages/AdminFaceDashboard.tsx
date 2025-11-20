
import React, { useState, useEffect } from 'react';
import { Event, Photo } from '../types';
import { getEvents, scanEventFaces, searchFaces } from '../services/storage';
import { ScanFace, Search, Upload, User, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import LazyImage from '../components/LazyImage';

const AdminFaceDashboard: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  
  // Scan State
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{ scanned: number, facesFound: number } | null>(null);

  // Search State
  const [searchFile, setSearchFile] = useState<File | null>(null);
  const [searching, setSearching] = useState(false);
  const [matches, setMatches] = useState<Photo[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    getEvents().then(setEvents);
  }, []);

  const handleScan = async () => {
      if(!selectedEventId) return;
      setScanning(true);
      setScanResult(null);
      try {
          const result = await scanEventFaces(selectedEventId);
          setScanResult(result);
      } catch (e) {
          alert("Scan failed");
      } finally {
          setScanning(false);
      }
  };

  const handleSearch = async () => {
      if(!selectedEventId || !searchFile) return;
      setSearching(true);
      setHasSearched(true);
      try {
          const results = await searchFaces(selectedEventId, searchFile);
          setMatches(results);
      } catch(e) {
          alert("Search failed");
      } finally {
          setSearching(false);
      }
  };

  return (
    <div className="p-6 md:p-10 min-h-screen bg-gray-50 ml-0 md:ml-64">
      <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Face Search System</h1>
          <p className="text-slate-500">Scan events and find specific people using AI</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* CONTROLS */}
          <div className="space-y-6">
              {/* 1. Select Event */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <h3 className="font-bold text-slate-800 mb-4">1. Select Event</h3>
                  <select 
                    className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={selectedEventId}
                    onChange={(e) => { setSelectedEventId(e.target.value); setScanResult(null); setMatches([]); setHasSearched(false); }}
                  >
                      <option value="">-- Choose Event --</option>
                      {events.map(e => <option key={e.id} value={e.id}>{e.name} ({e.photos.length} photos)</option>)}
                  </select>
              </div>

              {/* 2. Scan Faces */}
              {selectedEventId && (
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-10"><ScanFace size={100}/></div>
                      <h3 className="font-bold text-slate-800 mb-4">2. Scan Index</h3>
                      <p className="text-sm text-slate-500 mb-4">System must scan all photos to build the face index before searching.</p>
                      
                      {scanResult ? (
                          <div className="bg-green-50 border border-green-100 rounded-lg p-4 mb-4">
                              <div className="flex items-center gap-2 text-green-700 font-bold mb-1">
                                  <CheckCircle size={18} /> Scan Complete
                              </div>
                              <p className="text-xs text-green-600">Processed {scanResult.scanned} images.</p>
                              <p className="text-xs text-green-600">Found {scanResult.facesFound} faces.</p>
                          </div>
                      ) : (
                          <button 
                            onClick={handleScan}
                            disabled={scanning}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                          >
                              {scanning ? <Loader2 className="animate-spin"/> : <ScanFace />}
                              {scanning ? 'Analyzing Photos...' : 'Start Face Scan'}
                          </button>
                      )}
                  </div>
              )}

              {/* 3. Search */}
              {selectedEventId && (
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                      <h3 className="font-bold text-slate-800 mb-4">3. Find Person</h3>
                      
                      <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors relative">
                          <input 
                            type="file" 
                            accept="image/*" 
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            onChange={(e) => setSearchFile(e.target.files?.[0] || null)} 
                          />
                          {searchFile ? (
                              <div className="relative h-32 w-32 mx-auto rounded-lg overflow-hidden">
                                  <img src={URL.createObjectURL(searchFile)} className="w-full h-full object-cover" alt="Reference" />
                              </div>
                          ) : (
                              <>
                                  <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-2">
                                      <User size={24} />
                                  </div>
                                  <p className="text-sm font-medium text-slate-600">Upload Reference Photo</p>
                                  <p className="text-xs text-slate-400 mt-1">Selfie or clear face photo</p>
                              </>
                          )}
                      </div>

                      <button 
                        onClick={handleSearch}
                        disabled={!searchFile || searching}
                        className="w-full mt-4 bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                      >
                          {searching ? <Loader2 className="animate-spin"/> : <Search />}
                          {searching ? 'Searching...' : 'Find Matches'}
                      </button>
                  </div>
              )}
          </div>

          {/* RESULTS */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-[600px]">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="font-bold text-slate-800">Search Results</h3>
                  <span className="bg-gray-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold">
                      {matches.length} Matches
                  </span>
              </div>

              <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
                  {!hasSearched ? (
                      <div className="h-full flex flex-col items-center justify-center text-gray-400">
                          <Search size={48} className="opacity-20 mb-4" />
                          <p>Select an event and upload a photo to start searching.</p>
                      </div>
                  ) : matches.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-gray-400">
                          <AlertCircle size={48} className="opacity-20 mb-4" />
                          <p>No matching faces found in this event.</p>
                      </div>
                  ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                          {matches.map(photo => (
                              <div key={photo.id} className="relative aspect-[3/2] rounded-lg overflow-hidden group bg-gray-200">
                                  <LazyImage src={photo.previewUrl} alt="Match" className="w-full h-full object-cover" />
                                  <div className="absolute top-2 right-2 bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm">
                                      MATCH
                                  </div>
                              </div>
                          ))}
                      </div>
                  )}
              </div>
          </div>
      </div>
    </div>
  );
};

export default AdminFaceDashboard;
