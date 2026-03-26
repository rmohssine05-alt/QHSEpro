import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Plus, 
  Search, 
  Filter, 
  ChevronRight, 
  ClipboardList,
  HardHat,
  Zap,
  Construction,
  Building2
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { AuditTemplate } from '../types';
import { motion } from 'motion/react';

interface AuditListProps {
  onNewAudit: (template: AuditTemplate) => void;
}

export default function AuditList({ onNewAudit }: AuditListProps) {
  const { t } = useTranslation();
  const [templates, setTemplates] = useState<AuditTemplate[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Default templates if none exist
  const defaultTemplates: AuditTemplate[] = [
    {
      id: 'height',
      title: 'Travail en hauteur',
      description: 'Audit de sécurité pour les travaux sur échafaudages, nacelles et toitures.',
      sections: [
        {
          title: 'Équipements de Protection Individuelle',
          questions: [
            { id: 'h1', text: 'Harnais de sécurité en bon état ?', type: 'checkbox' },
            { id: 'h2', text: 'Longe de sécurité avec absorbeur ?', type: 'checkbox' },
            { id: 'h3', text: 'Casque avec jugulaire ?', type: 'checkbox' },
            { id: 'h4', text: 'Photo de l\'équipement', type: 'photo' }
          ]
        },
        {
          title: 'Environnement de travail',
          questions: [
            { id: 'h5', text: 'Zone de balisage installée ?', type: 'checkbox' },
            { id: 'h6', text: 'Points d\'ancrage vérifiés ?', type: 'checkbox' },
            { id: 'h7', text: 'Conditions météo favorables ?', type: 'dropdown', options: ['Oui', 'Non', 'Risque vent'] }
          ]
        }
      ]
    },
    {
      id: 'electrical',
      title: 'Travail sous tension',
      description: 'Vérification des habilitations et des procédures de consignation.',
      sections: [
        {
          title: 'Habilitations',
          questions: [
            { id: 'e1', text: 'Habilitation électrique à jour ?', type: 'checkbox' },
            { id: 'e2', text: 'Ordre de mission signé ?', type: 'checkbox' }
          ]
        },
        {
          title: 'Matériel',
          questions: [
            { id: 'e3', text: 'Outils isolés 1000V ?', type: 'checkbox' },
            { id: 'e4', text: 'VAT (Vérificateur d\'Absence de Tension) fonctionnel ?', type: 'checkbox' },
            { id: 'e5', text: 'Photo du poste de travail', type: 'photo' }
          ]
        }
      ]
    },
    {
      id: 'site',
      title: 'Travail en chantier',
      description: 'Audit général de sécurité sur chantier de construction.',
      sections: [
        {
          title: 'Signalisation',
          questions: [
            { id: 's1', text: 'Panneaux de signalisation visibles ?', type: 'checkbox' },
            { id: 's2', text: 'Accès sécurisés ?', type: 'checkbox' }
          ]
        }
      ]
    }
  ];

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'templates'), (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AuditTemplate));
      if (fetched.length === 0) {
        setTemplates(defaultTemplates);
      } else {
        setTemplates(fetched);
      }
    });
    return () => unsubscribe();
  }, []);

  const filteredTemplates = templates.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getIcon = (id: string) => {
    switch(id) {
      case 'height': return HardHat;
      case 'electrical': return Zap;
      case 'site': return Construction;
      default: return Building2;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
          <input 
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-neutral-200 rounded-2xl text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
          />
        </div>
        <div className="flex items-center gap-3">
          <button className="p-3 bg-white border border-neutral-200 rounded-2xl text-neutral-500 hover:bg-neutral-50">
            <Filter className="w-5 h-5" />
          </button>
          <button className="flex items-center gap-2 px-6 py-3 bg-neutral-900 text-white rounded-2xl text-sm font-semibold hover:bg-neutral-800 transition-colors">
            <Plus className="w-5 h-5" />
            Create Template
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template, idx) => {
          const Icon = getIcon(template.id);
          return (
            <motion.button
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => onNewAudit(template)}
              className="group bg-white p-8 rounded-3xl border border-neutral-200 text-left hover:border-orange-500 hover:shadow-xl hover:shadow-orange-50 transition-all"
            >
              <div className="w-14 h-14 bg-neutral-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-orange-50 transition-colors">
                <Icon className="w-7 h-7 text-neutral-400 group-hover:text-orange-500 transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-neutral-900 mb-2">{template.title}</h3>
              <p className="text-sm text-neutral-500 mb-8 line-clamp-2">{template.description}</p>
              
              <div className="flex items-center justify-between pt-6 border-t border-neutral-100">
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-400 uppercase tracking-widest">
                  <ClipboardList className="w-4 h-4" />
                  {template.sections.reduce((acc, s) => acc + s.questions.length, 0)} Questions
                </div>
                <div className="w-8 h-8 rounded-full bg-neutral-50 flex items-center justify-center group-hover:bg-orange-500 transition-colors">
                  <ChevronRight className="w-5 h-5 text-neutral-400 group-hover:text-white transition-colors" />
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
