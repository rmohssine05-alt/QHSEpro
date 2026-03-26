import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Plus, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Calendar,
  User,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { collection, query, onSnapshot, addDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { ActionPlan, ActionPlanTask } from '../types';
import { motion } from 'motion/react';
import { cn, formatDate } from '../lib/utils';
import { GoogleGenAI } from '@google/genai';

export default function ActionPlanList() {
  const { t } = useTranslation();
  const [plans, setPlans] = useState<ActionPlan[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'actionPlans'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPlans(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ActionPlan)));
    });
    return () => unsubscribe();
  }, []);

  const handleAiSuggest = async () => {
    setIsAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Générer un plan d'action HSE pour une non-conformité de type 'Travail en hauteur sans harnais'. Retourner 3 tâches concrètes au format JSON avec description, responsable et délai (en jours).",
        config: {
          responseMimeType: "application/json"
        }
      });
      
      const suggestions = JSON.parse(response.text);
      console.log('AI Suggestions:', suggestions);
      // In a real app, we'd open a modal to confirm these
    } catch (error) {
      console.error('AI suggestion failed', error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const updateTaskStatus = async (planId: string, taskId: string, newStatus: any) => {
    const plan = plans.find(p => p.id === planId);
    if (!plan) return;

    const updatedTasks = plan.tasks.map(t => 
      t.id === taskId ? { ...t, status: newStatus } : t
    );

    await updateDoc(doc(db, 'actionPlans', planId), { tasks: updatedTasks });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-neutral-900">Active Action Plans</h3>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleAiSuggest}
            disabled={isAiLoading}
            className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-2xl text-sm font-semibold hover:bg-purple-700 transition-colors disabled:opacity-50"
          >
            {isAiLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            {t('aiAssistant')}
          </button>
          <button className="flex items-center gap-2 px-6 py-3 bg-neutral-900 text-white rounded-2xl text-sm font-semibold hover:bg-neutral-800 transition-colors">
            <Plus className="w-5 h-5" />
            New Plan
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {plans.map((plan) => (
          <div key={plan.id} className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm">
            <div className="p-6 border-b border-neutral-100 bg-neutral-50/50 flex items-center justify-between">
              <div>
                <h4 className="text-lg font-bold text-neutral-900">{plan.title}</h4>
                <p className="text-sm text-neutral-500">Audit ID: #{plan.auditId.slice(0, 8)}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Progress</p>
                  <p className="text-sm font-bold text-neutral-900">
                    {Math.round((plan.tasks.filter(t => t.status === 'completed').length / plan.tasks.length) * 100)}%
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full border-4 border-neutral-100 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-[10px] text-white font-bold">
                    {plan.tasks.filter(t => t.status === 'completed').length}/{plan.tasks.length}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                {plan.tasks.map((task) => (
                  <div key={task.id} className="flex items-start gap-4 p-4 rounded-2xl border border-neutral-100 hover:border-neutral-200 transition-all group">
                    <button 
                      onClick={() => updateTaskStatus(plan.id, task.id, task.status === 'completed' ? 'pending' : 'completed')}
                      className={cn(
                        "mt-1 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                        task.status === 'completed' ? "bg-emerald-500 border-emerald-500 text-white" : "border-neutral-200 text-transparent group-hover:border-neutral-300"
                      )}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        "text-sm font-semibold text-neutral-900 mb-2",
                        task.status === 'completed' && "line-through text-neutral-400"
                      )}>
                        {task.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-1.5 text-xs text-neutral-500">
                          <User className="w-3.5 h-3.5" />
                          {task.responsible}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-neutral-500">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(task.deadline)}
                        </div>
                        <span className={cn(
                          "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider",
                          task.status === 'completed' ? "bg-emerald-50 text-emerald-600" : 
                          task.status === 'in-progress' ? "bg-blue-50 text-blue-600" : "bg-amber-50 text-amber-600"
                        )}>
                          {task.status}
                        </span>
                      </div>
                    </div>
                    
                    <button className="p-2 text-neutral-400 hover:text-neutral-900 opacity-0 group-hover:opacity-100 transition-all">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}

        {plans.length === 0 && (
          <div className="bg-white p-12 rounded-3xl border border-neutral-200 text-center">
            <div className="w-16 h-16 bg-neutral-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Clock className="w-8 h-8 text-neutral-300" />
            </div>
            <h4 className="text-lg font-bold text-neutral-900 mb-2">No active plans</h4>
            <p className="text-sm text-neutral-500">Action plans will appear here after audits are completed.</p>
          </div>
        )}
      </div>
    </div>
  );
}
