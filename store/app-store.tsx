import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Template, ProductionEvent, ChecklistItem } from '@/types';
import { PREDEFINED_TEMPLATES } from '@/data/predefined-templates';

// ─── Storage ──────────────────────────────────────────────────────────────────

const STORAGE_KEY = '@visuaset/app_state';
const STORAGE_VERSION = 1;

// ─── Initial state ────────────────────────────────────────────────────────────

const initialState: AppState = {
  directorName: '',
  hasCompletedOnboarding: false,
  templates: PREDEFINED_TEMPLATES,
  events: [],
};

// ─── Actions ──────────────────────────────────────────────────────────────────

type Action =
  | { type: 'HYDRATE'; state: AppState }
  | { type: 'COMPLETE_ONBOARDING'; name: string }
  | { type: 'ADD_TEMPLATE'; template: Template }
  | { type: 'UPDATE_TEMPLATE'; template: Template }
  | { type: 'REMOVE_TEMPLATE'; id: string }
  | { type: 'TOGGLE_TEMPLATE_HIDDEN'; id: string }
  | { type: 'ADD_EVENT'; event: ProductionEvent }
  | { type: 'UPDATE_EVENT'; event: ProductionEvent }
  | { type: 'REMOVE_EVENT'; id: string }
  | { type: 'UPDATE_CHECKLIST_ITEM'; eventId: string; categoryId: string; item: ChecklistItem };

// ─── Reducer ──────────────────────────────────────────────────────────────────

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'HYDRATE':
      return action.state;

    case 'COMPLETE_ONBOARDING':
      return { ...state, directorName: action.name, hasCompletedOnboarding: true };

    case 'ADD_TEMPLATE':
      return { ...state, templates: [...state.templates, action.template] };

    case 'UPDATE_TEMPLATE':
      return {
        ...state,
        templates: state.templates.map((t) =>
          t.id === action.template.id ? action.template : t
        ),
      };

    case 'REMOVE_TEMPLATE':
      return {
        ...state,
        templates: state.templates.filter((t) => t.id !== action.id),
      };

    case 'TOGGLE_TEMPLATE_HIDDEN':
      return {
        ...state,
        templates: state.templates.map((t) =>
          t.id === action.id ? { ...t, isHidden: !t.isHidden } : t
        ),
      };

    case 'ADD_EVENT':
      return { ...state, events: [...state.events, action.event] };

    case 'UPDATE_EVENT':
      return {
        ...state,
        events: state.events.map((e) =>
          e.id === action.event.id ? action.event : e
        ),
      };

    case 'REMOVE_EVENT':
      return {
        ...state,
        events: state.events.filter((e) => e.id !== action.id),
      };

    case 'UPDATE_CHECKLIST_ITEM':
      return {
        ...state,
        events: state.events.map((e) => {
          if (e.id !== action.eventId) return e;
          return {
            ...e,
            updatedAt: Date.now(),
            checklist: e.checklist.map((cat) => {
              if (cat.id !== action.categoryId) return cat;
              return {
                ...cat,
                items: cat.items.map((item) =>
                  item.id === action.item.id ? action.item : item
                ),
              };
            }),
          };
        }),
      };

    default:
      return state;
  }
}

// ─── Persistence helpers ──────────────────────────────────────────────────────

async function loadState(): Promise<AppState | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Basic version guard — if schema changes in the future, migrate here
    if (parsed?.__version !== STORAGE_VERSION) return null;
    return parsed.state as AppState;
  } catch {
    return null;
  }
}

async function saveState(state: AppState): Promise<void> {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ __version: STORAGE_VERSION, state })
    );
  } catch {
    // Silently ignore write failures (e.g. storage full)
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface AppContextValue {
  state: AppState;
  isHydrated: boolean;
  dispatch: React.Dispatch<Action>;
  completeOnboarding: (name: string) => void;
  addTemplate: (template: Template) => void;
  updateTemplate: (template: Template) => void;
  removeTemplate: (id: string) => void;
  toggleTemplateHidden: (id: string) => void;
  addEvent: (event: ProductionEvent) => void;
  updateEvent: (event: ProductionEvent) => void;
  removeEvent: (id: string) => void;
  updateChecklistItem: (eventId: string, categoryId: string, item: ChecklistItem) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [isHydrated, setIsHydrated] = useState(false);
  // Track whether we're in the initial hydration so we don't persist
  // the default initial state before reading from storage.
  const isHydratedRef = useRef(false);

  // ── Load persisted state on mount ─────────────────────────────────────────
  useEffect(() => {
    loadState().then((persisted) => {
      if (persisted) {
        dispatch({ type: 'HYDRATE', state: persisted });
      }
      isHydratedRef.current = true;
      setIsHydrated(true);
    });
  }, []);

  // ── Persist on every state change after hydration ─────────────────────────
  useEffect(() => {
    if (!isHydratedRef.current) return;
    saveState(state);
  }, [state]);

  // ── Action helpers ────────────────────────────────────────────────────────
  const completeOnboarding = useCallback((name: string) => {
    dispatch({ type: 'COMPLETE_ONBOARDING', name });
  }, []);

  const addTemplate = useCallback((template: Template) => {
    dispatch({ type: 'ADD_TEMPLATE', template });
  }, []);

  const updateTemplate = useCallback((template: Template) => {
    dispatch({ type: 'UPDATE_TEMPLATE', template });
  }, []);

  const removeTemplate = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_TEMPLATE', id });
  }, []);

  const toggleTemplateHidden = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_TEMPLATE_HIDDEN', id });
  }, []);

  const addEvent = useCallback((event: ProductionEvent) => {
    dispatch({ type: 'ADD_EVENT', event });
  }, []);

  const updateEvent = useCallback((event: ProductionEvent) => {
    dispatch({ type: 'UPDATE_EVENT', event });
  }, []);

  const removeEvent = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_EVENT', id });
  }, []);

  const updateChecklistItem = useCallback(
    (eventId: string, categoryId: string, item: ChecklistItem) => {
      dispatch({ type: 'UPDATE_CHECKLIST_ITEM', eventId, categoryId, item });
    },
    []
  );

  return (
    <AppContext.Provider
      value={{
        state,
        isHydrated,
        dispatch,
        completeOnboarding,
        addTemplate,
        updateTemplate,
        removeTemplate,
        toggleTemplateHidden,
        addEvent,
        updateEvent,
        removeEvent,
        updateChecklistItem,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppProvider');
  return ctx;
}
