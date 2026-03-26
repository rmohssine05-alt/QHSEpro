import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  ArrowLeft, 
  Camera, 
  MapPin, 
  CheckCircle2, 
  AlertCircle,
  Save,
  X,
  ChevronRight,
  ChevronLeft,
  Loader2
} from 'lucide-react';
import { AuditTemplate, Audit, Site } from '../types';
import { db, auth, storage } from '../firebase';
import { collection, addDoc, getDocs } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface AuditFormProps {
  template: AuditTemplate;
  onCancel: () => void;
  onComplete: () => void;
}

export default function AuditForm({ template, onCancel, onComplete }: AuditFormProps) {
  const { t } = useTranslation();
  const [currentSectionIdx, setCurrentSectionIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSite, setSelectedSite] = useState('');
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [observations, setObservations] = useState('');
  const [recommendations, setRecommendations] = useState('');

  useEffect(() => {
    const fetchSites = async () => {
      const snapshot = await getDocs(collection(db, 'sites'));
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Site));
      setSites(fetched);
      if (fetched.length > 0) setSelectedSite(fetched[0].id);
    };
    fetchSites();

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        });
      });
    }
  }, []);

  const currentSection = template.sections[currentSectionIdx];

  const handleResponseChange = (questionId: string, value: any) => {
    setResponses(prev => ({ ...prev, [questionId]: value }));
  };

  const handlePhotoCapture = async (questionId: string) => {
    // Mock photo capture for demo
    const mockPhoto = `https://picsum.photos/seed/${questionId}/800/600`;
    handleResponseChange(questionId, mockPhoto);
  };

  const calculateScore = () => {
    const totalQuestions = template.sections.reduce((acc, s) => acc + s.questions.filter(q => q.type === 'checkbox').length, 0);
    if (totalQuestions === 0) return 100;
    
    const positiveResponses = Object.values(responses).filter(v => v === true).length;
    return Math.round((positiveResponses / totalQuestions) * 100);
  };

  const handleSubmit = async () => {
    if (!selectedSite) return;
    setIsSubmitting(true);
    
    try {
      const auditData: Omit<Audit, 'id'> = {
        templateId: template.id,
        siteId: selectedSite,
        auditorId: auth.currentUser?.uid || '',
        auditorName: auth.currentUser?.displayName || 'Unknown',
        date: new Date().toISOString(),
        location: location || undefined,
        responses,
        observations,
        recommendations,
        score: calculateScore(),
        status: 'completed'
      };

      await addDoc(collection(db, 'audits'), auditData);
      onComplete();
    } catch (error) {
      console.error('Failed to save audit', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-20">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={onCancel}
          className="flex items-center gap-2 text-neutral-500 hover:text-neutral-900 font-medium"
        >
          <ArrowLeft className="w-5 h-5" />
          {t('cancel')}
        </button>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-neutral-900">{template.title}</h2>
          <p className="text-sm text-neutral-500">{t('site')}: {sites.find(s => s.id === selectedSite)?.name || '...'}</p>
        </div>
        <button 
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="flex items-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-2xl font-bold hover:bg-orange-600 disabled:opacity-50 transition-colors"
        >
          {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          {t('complete')}
        </button>
      </div>

      {/* Progress Bar */}
      <div className="bg-white p-6 rounded-3xl border border-neutral-200 mb-8">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-bold text-neutral-900">
            Section {currentSectionIdx + 1} of {template.sections.length}
          </span>
          <span className="text-sm font-medium text-neutral-500">
            {Math.round(((currentSectionIdx + 1) / template.sections.length) * 100)}% Complete
          </span>
        </div>
        <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-orange-500"
            initial={{ width: 0 }}
            animate={{ width: `${((currentSectionIdx + 1) / template.sections.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Site & Meta Info */}
      {currentSectionIdx === 0 && (
        <div className="bg-white p-8 rounded-3xl border border-neutral-200 mb-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2">{t('site')}</label>
              <select 
                value={selectedSite}
                onChange={(e) => setSelectedSite(e.target.value)}
                className="w-full p-4 bg-neutral-50 border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-orange-500"
              >
                {sites.map(site => (
                  <option key={site.id} value={site.id}>{site.name}</option>
                ))}
                {sites.length === 0 && <option value="">No sites available</option>}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2">{t('location')}</label>
              <div className="flex items-center gap-3 p-4 bg-neutral-50 rounded-2xl text-sm text-neutral-600">
                <MapPin className="w-5 h-5 text-neutral-400" />
                {location ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}` : 'Detecting...'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Questions */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold text-neutral-900 px-2">{currentSection.title}</h3>
        <div className="space-y-4">
          {currentSection.questions.map((q) => (
            <div key={q.id} className="bg-white p-6 rounded-3xl border border-neutral-200 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex-1">
                <p className="text-neutral-900 font-semibold mb-1">{q.text}</p>
                {q.type === 'photo' && responses[q.id] && (
                  <img src={responses[q.id]} className="mt-4 w-32 h-24 object-cover rounded-xl border border-neutral-100" alt="Capture" />
                )}
              </div>
              
              <div className="shrink-0">
                {q.type === 'checkbox' && (
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => handleResponseChange(q.id, true)}
                      className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
                        responses[q.id] === true ? "bg-emerald-500 text-white shadow-lg shadow-emerald-100" : "bg-neutral-50 text-neutral-400 hover:bg-neutral-100"
                      )}
                    >
                      <CheckCircle2 className="w-6 h-6" />
                    </button>
                    <button 
                      onClick={() => handleResponseChange(q.id, false)}
                      className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
                        responses[q.id] === false ? "bg-red-500 text-white shadow-lg shadow-red-100" : "bg-neutral-50 text-neutral-400 hover:bg-neutral-100"
                      )}
                    >
                      <AlertCircle className="w-6 h-6" />
                    </button>
                  </div>
                )}

                {q.type === 'photo' && (
                  <button 
                    onClick={() => handlePhotoCapture(q.id)}
                    className="flex items-center gap-2 px-6 py-3 bg-neutral-900 text-white rounded-2xl text-sm font-bold hover:bg-neutral-800 transition-colors"
                  >
                    <Camera className="w-5 h-5" />
                    {t('photo')}
                  </button>
                )}

                {q.type === 'dropdown' && (
                  <select 
                    value={responses[q.id] || ''}
                    onChange={(e) => handleResponseChange(q.id, e.target.value)}
                    className="bg-neutral-50 border-none rounded-2xl px-6 py-3 text-sm font-bold focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">Select...</option>
                    {q.options?.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between mt-12">
        <button
          disabled={currentSectionIdx === 0}
          onClick={() => setCurrentSectionIdx(prev => prev - 1)}
          className="flex items-center gap-2 px-6 py-3 bg-white border border-neutral-200 rounded-2xl font-bold text-neutral-600 hover:bg-neutral-50 disabled:opacity-30 transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
          Previous
        </button>
        
        {currentSectionIdx < template.sections.length - 1 ? (
          <button
            onClick={() => setCurrentSectionIdx(prev => prev + 1)}
            className="flex items-center gap-2 px-8 py-3 bg-neutral-900 text-white rounded-2xl font-bold hover:bg-neutral-800 transition-all"
          >
            Next Section
            <ChevronRight className="w-5 h-5" />
          </button>
        ) : (
          <div className="flex flex-col items-end gap-4">
             <div className="bg-white p-6 rounded-3xl border border-neutral-200 w-full max-w-md space-y-4">
                <textarea 
                  placeholder={t('observations')}
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  className="w-full p-4 bg-neutral-50 border-none rounded-2xl text-sm min-h-[100px] focus:ring-2 focus:ring-orange-500"
                />
                <textarea 
                  placeholder={t('recommendations')}
                  value={recommendations}
                  onChange={(e) => setRecommendations(e.target.value)}
                  className="w-full p-4 bg-neutral-50 border-none rounded-2xl text-sm min-h-[100px] focus:ring-2 focus:ring-orange-500"
                />
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
