export type UserRole = 'admin' | 'auditor' | 'manager';
export type Language = 'ar' | 'fr' | 'en' | 'es' | 'de' | 'it';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  language: Language;
  sites?: string[];
}

export interface Site {
  id: string;
  name: string;
  location?: string;
  description?: string;
}

export type QuestionType = 'text' | 'checkbox' | 'dropdown' | 'photo';

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  options?: string[];
}

export interface Section {
  title: string;
  questions: Question[];
}

export interface AuditTemplate {
  id: string;
  title: string;
  description?: string;
  sections: Section[];
}

export interface Audit {
  id: string;
  templateId: string;
  siteId: string;
  auditorId: string;
  auditorName: string;
  date: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  responses: Record<string, any>;
  observations?: string;
  recommendations?: string;
  score: number;
  status: 'draft' | 'completed';
}

export interface ActionPlanTask {
  id: string;
  description: string;
  responsible: string;
  deadline: string;
  status: 'pending' | 'in-progress' | 'completed';
}

export interface ActionPlan {
  id: string;
  auditId: string;
  title: string;
  tasks: ActionPlanTask[];
}
