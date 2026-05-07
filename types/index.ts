// ─── Core Domain Types ────────────────────────────────────────────────────────

export type ShootType = 'interior' | 'exterior' | 'mixed';
export type LightCondition = 'day' | 'night' | 'controlled';
export type Stage = 'preproduction' | 'production' | 'postproduction';
export type ItemStatus = 'pending' | 'verified' | 'not_applicable';

// ─── Template Model ───────────────────────────────────────────────────────────

export interface TemplateItem {
  id: string;
  name: string;
  defaultActive: boolean;
  order: number;
}

export interface TemplateCategory {
  id: string;
  templateId: string;
  name: string;
  order: number;
  items: TemplateItem[];
}

export interface Template {
  id: string;
  name: string;
  description: string | null;
  shootType: ShootType;
  lightCondition: LightCondition;
  isPredefined: boolean;
  isHidden: boolean;
  categories: TemplateCategory[];
  createdAt: number;
  updatedAt: number;
}

// ─── Event / Checklist Model ──────────────────────────────────────────────────

export interface ChecklistItem {
  id: string;
  checklistCategoryId: string;
  name: string;
  status: ItemStatus;
  note: string | null;
  order: number;
}

export interface ChecklistCategory {
  id: string;
  eventId: string;
  name: string;
  order: number;
  items: ChecklistItem[];
}

export interface ProductionEvent {
  id: string;
  name: string;
  startDate: string;       // ISO date string YYYY-MM-DD
  startTime: string | null; // HH:mm
  endDate: string | null;
  location: string | null;
  shootType: ShootType;
  lightCondition: LightCondition;
  stage: Stage;
  templateId: string;
  notes: string | null;
  checklist: ChecklistCategory[];
  createdAt: number;
  updatedAt: number;
}

// ─── Computed / UI helpers ────────────────────────────────────────────────────

export interface EventProgress {
  total: number;
  verified: number;
  notApplicable: number;
  percentage: number;
}

export function computeEventProgress(event: ProductionEvent): EventProgress {
  let total = 0;
  let verified = 0;
  let notApplicable = 0;

  for (const cat of event.checklist) {
    for (const item of cat.items) {
      total++;
      if (item.status === 'verified') verified++;
      else if (item.status === 'not_applicable') notApplicable++;
    }
  }

  const percentage = total === 0 ? 0 : Math.round(((verified + notApplicable) / total) * 100);
  return { total, verified, notApplicable, percentage };
}

// ─── App Store State ──────────────────────────────────────────────────────────

export interface AppState {
  directorName: string;
  hasCompletedOnboarding: boolean;
  templates: Template[];
  events: ProductionEvent[];
}
