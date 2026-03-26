import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Plus, 
  Search, 
  MapPin, 
  Building2, 
  MoreVertical, 
  Edit2, 
  Trash2,
  ExternalLink
} from 'lucide-react';
import { collection, onSnapshot, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { Site } from '../types';
import { motion } from 'motion/react';

export default function SiteList() {
  const { t } = useTranslation();
  const [sites, setSites] = useState<Site[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newSite, setNewSite] = useState({ name: '', location: '', description: '' });

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'sites'), (snapshot) => {
      setSites(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Site)));
    });
    return () => unsubscribe();
  }, []);

  const handleAddSite = async () => {
    if (!newSite.name) return;
    await addDoc(collection(db, 'sites'), newSite);
    setNewSite({ name: '', location: '', description: '' });
    setIsAdding(false);
  };

  const handleDeleteSite = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this site?')) {
      await deleteDoc(doc(db, 'sites', id));
    }
  };

  const filteredSites = sites.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.location?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
          <input 
            type="text"
            placeholder="Search sites..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-neutral-200 rounded-2xl text-sm focus:ring-2 focus:ring-orange-500 transition-all"
          />
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-6 py-3 bg-neutral-900 text-white rounded-2xl text-sm font-semibold hover:bg-neutral-800 transition-colors"
        >
          <Plus className="w-5 h-5" />
          {t('sites')}
        </button>
      </div>

      {isAdding && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-3xl border border-neutral-200 shadow-xl space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Site Name</label>
              <input 
                type="text"
                value={newSite.name}
                onChange={(e) => setNewSite(prev => ({ ...prev, name: e.target.value }))}
                className="w-full p-4 bg-neutral-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-orange-500"
                placeholder="e.g. Site A"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Location</label>
              <input 
                type="text"
                value={newSite.location}
                onChange={(e) => setNewSite(prev => ({ ...prev, location: e.target.value }))}
                className="w-full p-4 bg-neutral-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-orange-500"
                placeholder="e.g. Paris, France"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Description</label>
            <textarea 
              value={newSite.description}
              onChange={(e) => setNewSite(prev => ({ ...prev, description: e.target.value }))}
              className="w-full p-4 bg-neutral-50 border-none rounded-2xl text-sm min-h-[100px] focus:ring-2 focus:ring-orange-500"
              placeholder="Site details..."
            />
          </div>
          <div className="flex justify-end gap-3">
            <button 
              onClick={() => setIsAdding(false)}
              className="px-6 py-3 text-neutral-500 font-bold hover:bg-neutral-50 rounded-2xl transition-all"
            >
              {t('cancel')}
            </button>
            <button 
              onClick={handleAddSite}
              className="px-8 py-3 bg-orange-500 text-white font-bold rounded-2xl hover:bg-orange-600 transition-all"
            >
              {t('save')}
            </button>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSites.map((site) => (
          <div key={site.id} className="bg-white p-8 rounded-3xl border border-neutral-200 hover:shadow-lg hover:shadow-neutral-100 transition-all group">
            <div className="flex items-start justify-between mb-6">
              <div className="w-14 h-14 bg-neutral-50 rounded-2xl flex items-center justify-center group-hover:bg-orange-50 transition-colors">
                <Building2 className="w-7 h-7 text-neutral-400 group-hover:text-orange-500 transition-colors" />
              </div>
              <div className="flex items-center gap-1">
                <button className="p-2 text-neutral-400 hover:text-neutral-900 rounded-lg transition-all">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDeleteSite(site.id)}
                  className="p-2 text-neutral-400 hover:text-red-500 rounded-lg transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <h3 className="text-xl font-bold text-neutral-900 mb-2">{site.name}</h3>
            <div className="flex items-center gap-2 text-sm text-neutral-500 mb-4">
              <MapPin className="w-4 h-4" />
              {site.location || 'No location set'}
            </div>
            <p className="text-sm text-neutral-400 line-clamp-2 mb-8">{site.description || 'No description provided.'}</p>
            
            <div className="flex items-center justify-between pt-6 border-t border-neutral-100">
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-400 uppercase tracking-widest">
                <ExternalLink className="w-4 h-4" />
                View Details
              </div>
              <div className="flex -space-x-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-neutral-100 flex items-center justify-center text-[10px] font-bold">
                    U{i}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}

        {filteredSites.length === 0 && !isAdding && (
          <div className="col-span-full py-20 text-center">
            <div className="w-20 h-20 bg-neutral-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Building2 className="w-10 h-10 text-neutral-200" />
            </div>
            <h4 className="text-xl font-bold text-neutral-900 mb-2">No sites found</h4>
            <p className="text-neutral-500 max-w-xs mx-auto">Add your first site to start conducting audits across your locations.</p>
          </div>
        )}
      </div>
    </div>
  );
}
