import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  User, 
  Globe, 
  Shield, 
  Bell, 
  Cloud, 
  Smartphone,
  ChevronRight,
  Check
} from 'lucide-react';
import { UserProfile, Language } from '../types';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { cn } from '../lib/utils';

interface SettingsProps {
  profile: UserProfile;
  onUpdate: (profile: UserProfile) => void;
}

export default function Settings({ profile, onUpdate }: SettingsProps) {
  const { t, i18n } = useTranslation();

  const handleLanguageChange = async (lang: Language) => {
    await updateDoc(doc(db, 'users', profile.uid), { language: lang });
    i18n.changeLanguage(lang);
    onUpdate({ ...profile, language: lang });
  };

  const languages: { code: Language; name: string; flag: string }[] = [
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
    { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Profile Section */}
      <div className="bg-white p-8 rounded-3xl border border-neutral-200 shadow-sm">
        <div className="flex items-center gap-6 mb-8">
          <div className="w-24 h-24 rounded-3xl bg-neutral-100 flex items-center justify-center overflow-hidden border-4 border-white shadow-lg">
            {profile.photoURL ? (
              <img src={profile.photoURL} alt={profile.displayName} className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-neutral-300" />
            )}
          </div>
          <div>
            <h3 className="text-2xl font-bold text-neutral-900">{profile.displayName}</h3>
            <p className="text-neutral-500">{profile.email}</p>
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-orange-50 text-orange-600 rounded-full text-xs font-bold uppercase tracking-wider">
              <Shield className="w-3 h-3" />
              {profile.role}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Display Name</label>
            <input 
              type="text"
              defaultValue={profile.displayName}
              className="w-full p-4 bg-neutral-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Email Address</label>
            <input 
              type="email"
              defaultValue={profile.email}
              disabled
              className="w-full p-4 bg-neutral-50 border-none rounded-2xl text-sm opacity-50 cursor-not-allowed"
            />
          </div>
        </div>
      </div>

      {/* Language Section */}
      <div className="bg-white p-8 rounded-3xl border border-neutral-200 shadow-sm">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
            <Globe className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-bold text-neutral-900">{t('settings')} - {t('language')}</h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className={cn(
                "flex items-center justify-between p-4 rounded-2xl border transition-all",
                profile.language === lang.code 
                  ? "bg-neutral-900 border-neutral-900 text-white shadow-lg shadow-neutral-200" 
                  : "bg-white border-neutral-100 text-neutral-600 hover:border-neutral-300"
              )}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{lang.flag}</span>
                <span className="text-sm font-semibold">{lang.name}</span>
              </div>
              {profile.language === lang.code && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      </div>

      {/* Other Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SettingCard 
          icon={Bell} 
          title="Notifications" 
          description="Manage your audit alerts and reminders"
          color="purple"
        />
        <SettingCard 
          icon={Cloud} 
          title="Cloud Storage" 
          description="Connect Google Drive or Dropbox"
          color="blue"
        />
        <SettingCard 
          icon={Smartphone} 
          title="Mobile App" 
          description="Sync with your mobile device"
          color="emerald"
        />
        <SettingCard 
          icon={Shield} 
          title="Security" 
          description="Two-factor authentication and logs"
          color="red"
        />
      </div>
    </div>
  );
}

function SettingCard({ icon: Icon, title, description, color }: any) {
  const colors: any = {
    purple: "bg-purple-50 text-purple-600",
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <button className="flex items-center gap-4 p-6 bg-white rounded-3xl border border-neutral-200 shadow-sm hover:border-neutral-300 transition-all text-left">
      <div className={cn("p-3 rounded-2xl shrink-0", colors[color])}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-bold text-neutral-900">{title}</h4>
        <p className="text-xs text-neutral-500 truncate">{description}</p>
      </div>
      <ChevronRight className="w-5 h-5 text-neutral-300" />
    </button>
  );
}
