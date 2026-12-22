import React, { useState, useEffect } from 'react';
import { ClassId, SchoolDay, ClassworkEntry, HomeworkEntry, UserProfile, TomorrowSpecialNote } from './types';
import { INITIAL_CLASSWORK, INITIAL_HOMEWORK } from './data/defaultWeeklyPlan';
import { SCHOOL_DAYS, SCHOOL_NAME, SCHOOL_BRANCH, NEXT_SCHOOL_DAY } from './data/timetables';
import { Navbar } from './components/Navbar';
import { ClassworkView } from './components/ClassworkView';
import { HomeworkView } from './components/HomeworkView';
import { TomorrowView } from './components/TomorrowView';
import { TimetableGrid } from './components/TimetableGrid';
import { OnlineTestView } from './components/OnlineTestView';
import { PrintSheet } from './components/PrintSheet';

// Lazy-loaded modals to drastically optimize initial page load speed
const WeeklyPlanModal = React.lazy(() => import('./components/WeeklyPlanModal').then((m) => ({ default: m.WeeklyPlanModal })));
const StudentAuthModal = React.lazy(() => import('./components/StudentAuthModal').then((m) => ({ default: m.StudentAuthModal })));
const AdminAuthModal = React.lazy(() => import('./components/AdminAuthModal').then((m) => ({ default: m.AdminAuthModal })));
const AdminDashboardModal = React.lazy(() => import('./components/AdminDashboardModal').then((m) => ({ default: m.AdminDashboardModal })));
const MaterialsModal = React.lazy(() => import('./components/MaterialsModal').then((m) => ({ default: m.MaterialsModal })));
const PdfViewerModal = React.lazy(() => import('./components/PdfViewerModal').then((m) => ({ default: m.PdfViewerModal })));
const SupabaseConfigModal = React.lazy(() => import('./components/SupabaseConfigModal').then((m) => ({ default: m.SupabaseConfigModal })));
const InteractiveEditorModal = React.lazy(() => import('./components/InteractiveEditorModal').then((m) => ({ default: m.InteractiveEditorModal })));
import { notifyTomorrowNotesListeners, saveTomorrowNotes, saveDeletedTomorrowNoteId, removeDeletedTomorrowNoteId } from './utils/tomorrowNotesStorage';
import {
  getActiveUserProfile,
  setActiveUserProfile,
  getStudentProgress,
  saveStudentProgress,
  getGuestProgress,
  saveGuestProgress,
  syncStudentProgressFromDb,
} from './utils/studentStorage';
import {
  isSupabaseConfigured,
  supabase,
  fetchAllClasswork,
  upsertClasswork,
  updateClassworkCompletion,
  deleteClasswork,
  bulkInsertClasswork,
  fetchAllHomework,
  upsertHomework,
  updateHomeworkCompletion,
  deleteHomework,
  bulkInsertHomework,
  seedInitialDataIfEmpty,
  forceSyncBaselineToSupabase,
  seedSupabaseFromPlannerData,
  fetchPlannerSettings,
  savePlannerSetting,
  rowToClasswork,
  rowToHomework,
  ClassworkRow,
  HomeworkRow,
  syncSupabaseConfigWithServer,
  syncLocalDataToServer,
  saveActiveSupabaseConfig,
  getLocalCustomClasswork,
  getLocalCustomHomework,
  removeDeletedPlannerItemId,
  isGrade2Item,
  isFrozenPeriod,
  invalidatePlannerDataCache,
} from './lib/supabase';
import { getAllMaterials, invalidateMaterialsClientCache } from './utils/materialsStorage';
import initialData from './data/initialData.json';
import { Sparkles, RotateCcw, Database, Loader2, CheckCircle2, AlertCircle, Shield } from 'lucide-react';

function getAppCookie(name: string): string | null {
  try {
    if (typeof document === 'undefined') return null;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      const encodedVal = parts.pop()?.split(';').shift();
      return encodedVal ? decodeURIComponent(encodedVal) : null;
    }
  } catch (e) {
    console.error('Error reading app cookie fallback', e);
  }
  return null;
}

function setAppCookie(name: string, value: string): void {
  try {
    if (typeof document === 'undefined') return;
    const encodedVal = encodeURIComponent(value);
    document.cookie = `${name}=${encodedVal}; path=/; max-age=31536000; SameSite=None; Secure`;
  } catch (e) {
    console.error('Error setting app cookie fallback', e);
  }
}

function removeAppCookie(name: string): void {
  try {
    if (typeof document === 'undefined') return;
    document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=None; Secure`;
  } catch (e) {
    console.error('Error removing app cookie fallback', e);
  }
}

// Real local app storage with fallback for browser environment
const appStorage = {
  getItem: (key: string) => {
    try {
      const val = typeof window !== 'undefined' ? window.localStorage?.getItem(key) : null;
      if (val !== null) return val;
    } catch {}
    return getAppCookie(key);
  },
  setItem: (key: string, val: string) => {
    try {
      if (typeof window !== 'undefined') window.localStorage?.setItem(key, val);
    } catch {}
    setAppCookie(key, val);
  },
  removeItem: (key: string) => {
    try {
      if (typeof window !== 'undefined') window.localStorage?.removeItem(key);
    } catch {}
    removeAppCookie(key);
  }
};

// Isolated storage keys specifically for Grade 2 to prevent any cross-grade collision with KG
const STORAGE_KEYS = {
  CLASS: 'nile_g2_planner_current_class_v4',
  DAY: 'nile_g2_planner_selected_day_v4',
  WEEK: 'nile_g2_planner_current_week_v4',
};

// Clean up any legacy shared keys that might contain contaminated KG data
try {
  const legacyCw = appStorage.getItem('nile_planner_custom_classwork_v3') || appStorage.getItem('nile_local_custom_classwork_v3');
  if (legacyCw && (legacyCw.includes('KG') || legacyCw.includes('kg') || legacyCw.includes('kindergarten') || legacyCw.includes('أطفال'))) {
    appStorage.removeItem('nile_planner_custom_classwork_v3');
    appStorage.removeItem('nile_local_custom_classwork_v3');
  }
  const legacyHw = appStorage.getItem('nile_planner_custom_homework_v3') || appStorage.getItem('nile_local_custom_homework_v3');
  if (legacyHw && (legacyHw.includes('KG') || legacyHw.includes('kg') || legacyHw.includes('kindergarten') || legacyHw.includes('أطفال'))) {
    appStorage.removeItem('nile_planner_custom_homework_v3');
    appStorage.removeItem('nile_local_custom_homework_v3');
  }
  const legacyTn = appStorage.getItem('tomorrow_special_notes_custom_v3');
  if (legacyTn && (legacyTn.includes('KG') || legacyTn.includes('kg') || legacyTn.includes('kindergarten') || legacyTn.includes('أطفال') || legacyTn.includes('اللعبة المفضلة'))) {
    appStorage.removeItem('tomorrow_special_notes_custom_v3');
  }
} catch {}

function getProfileClasswork(profile: UserProfile | null): ClassworkEntry[] {
  const cached = getLocalCustomClasswork().filter((c) => isGrade2Item(c) && !isFrozenPeriod(c.block, c.week));
  let deletedSet = new Set<string>();
  try {
    const raw = appStorage.getItem('nile_g2_deleted_planner_item_ids_v4') || appStorage.getItem('nile_deleted_planner_item_ids_v3');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) deletedSet = new Set(parsed);
    }
  } catch {}

  const map = new Map<string, ClassworkEntry>();
  const baseItems: ClassworkEntry[] = ((initialData && Array.isArray((initialData as any).classwork)) ? (initialData as any).classwork : INITIAL_CLASSWORK);
  baseItems.forEach((c) => {
    if (c && c.id && !deletedSet.has(c.id) && isGrade2Item(c)) map.set(c.id, c);
  });
  (cached || []).forEach((c) => {
    if (c && c.id && !deletedSet.has(c.id) && isGrade2Item(c)) map.set(c.id, c);
  });
  const source = Array.from(map.values()).filter(isGrade2Item);

  if (profile?.mode === 'student' && profile.studentName) {
    const progress = getStudentProgress(profile.studentName);
    const set = new Set(progress.completedClassworkIds);
    return source.map((c) => ({
      ...c,
      completed: set.has(c.id),
    }));
  }
  const guestProgress = getGuestProgress();
  const guestSet = new Set(guestProgress.completedClassworkIds);
  return source.map((c) => ({
    ...c,
    completed: guestSet.has(c.id),
  }));
}

function getProfileHomework(profile: UserProfile | null): HomeworkEntry[] {
  const cached = getLocalCustomHomework().filter((h) => isGrade2Item(h) && !isFrozenPeriod(h.block, h.week));
  let deletedSet = new Set<string>();
  try {
    const raw = appStorage.getItem('nile_g2_deleted_planner_item_ids_v4') || appStorage.getItem('nile_deleted_planner_item_ids_v3');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) deletedSet = new Set(parsed);
    }
  } catch {}

  const map = new Map<string, HomeworkEntry>();
  const baseItems: HomeworkEntry[] = ((initialData && Array.isArray((initialData as any).homework)) ? (initialData as any).homework : INITIAL_HOMEWORK);
  baseItems.forEach((h) => {
    if (h && h.id && !deletedSet.has(h.id) && isGrade2Item(h)) map.set(h.id, h);
  });
  (cached || []).forEach((h) => {
    if (h && h.id && !deletedSet.has(h.id) && isGrade2Item(h)) map.set(h.id, h);
  });
  const source = Array.from(map.values()).filter(isGrade2Item);

  if (profile?.mode === 'student' && profile.studentName) {
    const progress = getStudentProgress(profile.studentName);
    const set = new Set(progress.completedHomeworkIds);
    return source.map((h) => ({
      ...h,
      completed: set.has(h.id),
    }));
  }
  const guestProgress = getGuestProgress();
  const guestSet = new Set(guestProgress.completedHomeworkIds);
  return source.map((h) => ({
    ...h,
    completed: guestSet.has(h.id),
  }));
}

export default function App() {
  // Active User Profile (Guest vs Student)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    return getActiveUserProfile() || { mode: 'guest', classId: 'G2B' };
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  // Class selection (G2A, G2B, G2C)
  const [currentClass, setCurrentClass] = useState<ClassId>(() => {
    const profile = getActiveUserProfile();
    if (profile?.classId) return profile.classId;
    const saved = appStorage.getItem(STORAGE_KEYS.CLASS);
    return saved === 'G2A' || saved === 'G2B' || saved === 'G2C' ? saved : 'G2B';
  });

  // One-time transition for returning browsers previously pinned to Block 2 Week 6/7 or Block 3 Week 1
  const isNewReleaseTransition = (() => {
    const RELEASE_KEY = 'nile_g2_active_release_v';
    const CURRENT_RELEASE = 'b3-w2';
    try {
      if (appStorage.getItem(RELEASE_KEY) !== CURRENT_RELEASE) {
        appStorage.setItem(RELEASE_KEY, CURRENT_RELEASE);
        appStorage.setItem('nile_planner_block', '3');
        appStorage.setItem(STORAGE_KEYS.WEEK, '2');
        return true;
      }
    } catch {}
    return false;
  })();

  // Current Block (1, 2, 3, 4) - Default to Block 3
  const [currentBlock, setCurrentBlock] = useState<number>(() => {
    if (isNewReleaseTransition) return 3;
    const saved = appStorage.getItem('nile_planner_block');
    return saved ? Number(saved) : 3;
  });

  // Current Week (1..7) - Default to Week 2
  const [currentWeek, setCurrentWeek] = useState<number>(() => {
    if (isNewReleaseTransition) return 2;
    const saved = appStorage.getItem(STORAGE_KEYS.WEEK);
    return saved ? Number(saved) : 2;
  });

  // Selected Day (Sunday, Monday, Tuesday, Wednesday, Thursday)
  const [selectedDay, setSelectedDay] = useState<SchoolDay>(() => {
    const saved = appStorage.getItem(STORAGE_KEYS.DAY);
    const validDays: SchoolDay[] = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
    if (saved && validDays.includes(saved as SchoolDay)) {
      return saved as SchoolDay;
    }
    const dayOfWeek = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.
    const dayMap: Record<number, SchoolDay> = {
      0: 'Sunday',
      1: 'Monday',
      2: 'Tuesday',
      3: 'Wednesday',
      4: 'Thursday',
      5: 'Sunday',
      6: 'Saturday',
    };
    return dayMap[dayOfWeek] || 'Sunday';
  });

  // Active View Tab: 'classwork' | 'homework' | 'tomorrow' | 'timetable' | 'onlinetest'
  const [activeTab, setActiveTab] = useState<'classwork' | 'homework' | 'tomorrow' | 'timetable' | 'onlinetest'>(() => {
    const saved = appStorage.getItem('nile_planner_active_tab_v3');
    if (saved === 'classwork' || saved === 'homework' || saved === 'tomorrow' || saved === 'timetable' || saved === 'onlinetest') {
      return saved;
    }
    return 'classwork';
  });

  useEffect(() => {
    appStorage.setItem('nile_planner_active_tab_v3', activeTab);
  }, [activeTab]);

  // Supabase Connection Status
  const [supabaseStatus, setSupabaseStatus] = useState<'connecting' | 'connected' | 'unconfigured' | 'error'>(() => {
    return isSupabaseConfigured ? 'connecting' : 'unconfigured';
  });

  // Classwork state initialized based on user profile
  const [classworkList, setClassworkList] = useState<ClassworkEntry[]>(() => {
    return getProfileClasswork(getActiveUserProfile());
  });

  // Homework state initialized based on user profile
  const [homeworkList, setHomeworkList] = useState<HomeworkEntry[]>(() => {
    return getProfileHomework(getActiveUserProfile());
  });

  // Admin Direct Edit Mode and Interactive Editor States
  const [isAdminEditMode, setIsAdminEditMode] = useState<boolean>(false);
  const [isEditorModalOpen, setIsEditorModalOpen] = useState<boolean>(false);
  const [editorModalMode, setEditorModalMode] = useState<'add' | 'edit'>('add');
  const [editorItemType, setEditorItemType] = useState<'classwork' | 'homework' | 'tomorrow'>('classwork');
  const [selectedEditorItem, setSelectedEditorItem] = useState<any>(null);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [undoAction, setUndoAction] = useState<(() => Promise<void>) | null>(null);
  const [isRefreshingData, setIsRefreshingData] = useState<boolean>(false);
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(true);
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  });

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast('🟢 تم استعادة الاتصال بالإنترنت بنجاح.');
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast('🔴 تنبيه: الاتصال بالإنترنت مقطوع أو ضعيف جداً.');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [isAdminAuthOpen, setIsAdminAuthOpen] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [isMaterialsModalOpen, setIsMaterialsModalOpen] = useState(false);
  const [isSupabaseConfigOpen, setIsSupabaseConfigOpen] = useState(false);

  const handleManualForceRefresh = async () => {
    setIsRefreshingData(true);
    showToast('🔄 جارٍ جلب وتحديث أحدث البيانات من السحابة...');
    try {
      const keysToClear = [
        'classwork_planner_custom_entries_v3',
        'homework_planner_custom_entries_v3',
        'tomorrow_special_notes_custom_v3',
        'nile_planner_custom_classwork_v2',
        'nile_planner_custom_homework_v2',
      ];
      keysToClear.forEach((k) => {
        try { localStorage.removeItem(k); } catch {}
      });
      invalidatePlannerDataCache();
      invalidateMaterialsClientCache();

      const [cwData, hwData] = await Promise.all([
        fetchAllClasswork(),
        fetchAllHomework(),
      ]);

      if (cwData && cwData.length > 0) {
        const uniqueCwMap = new Map<string, ClassworkEntry>();
        cwData.forEach((c) => uniqueCwMap.set(c.id, c));
        const dedupedCw = Array.from(uniqueCwMap.values());
        const profile = getActiveUserProfile();
        const progress = profile?.mode === 'student' && profile.studentName
          ? getStudentProgress(profile.studentName)
          : getGuestProgress();
        const cwSet = new Set(progress.completedClassworkIds);
        setClassworkList(dedupedCw.map((c) => ({ ...c, completed: cwSet.has(c.id) })));
      }

      if (hwData && hwData.length > 0) {
        const uniqueHwMap = new Map<string, HomeworkEntry>();
        hwData.forEach((h) => uniqueHwMap.set(h.id, h));
        const dedupedHw = Array.from(uniqueHwMap.values());
        const profile = getActiveUserProfile();
        const progress = profile?.mode === 'student' && profile.studentName
          ? getStudentProgress(profile.studentName)
          : getGuestProgress();
        const hwSet = new Set(progress.completedHomeworkIds);
        setHomeworkList(dedupedHw.map((h) => ({ ...h, completed: hwSet.has(h.id) })));
      }

      window.dispatchEvent(new CustomEvent('supabase_config_updated'));
      window.dispatchEvent(new CustomEvent('planner_force_refresh'));

      showToast('✅ تم تحديث ومزامنة أحدث البيانات من السحابة بنجاح!');
    } catch (e) {
      console.error('Error during manual refresh:', e);
      showToast('⚠️ حدث خطأ أثناء التحديث، يُرجى المحاولة مجدداً.');
    } finally {
      setIsRefreshingData(false);
    }
  };

  // Listen for Supabase config updates (saving URL / API Key from UI)
  useEffect(() => {
    const handleConfigUpdated = async () => {
      setSupabaseStatus('connecting');
      try {
        // Auto-seed if database is empty upon connecting
        const seedRes = await seedInitialDataIfEmpty().catch(() => null);
        if (seedRes && seedRes.seeded) {
          showToast(`🌱 تم استيراد ورفع ${seedRes.classworkCount} درساً و ${seedRes.homeworkCount} واجباً من planner_data.json إلى Supabase!`);
        }

        const [cwData, hwData] = await Promise.all([
          fetchAllClasswork(),
          fetchAllHomework(),
        ]);
        if (cwData && cwData.length > 0) setClassworkList(cwData);
        if (hwData && hwData.length > 0) setHomeworkList(hwData);
        setSupabaseStatus('connected');
        showToast('تم تحديث اتصال Supabase وقراءة البيانات السحابية بنجاح!');
      } catch (err) {
        console.error('Error reloading data after Supabase config change:', err);
        setSupabaseStatus('error');
      }
    };

    const handleDataSeeded = async () => {
      try {
        const [cwData, hwData] = await Promise.all([
          fetchAllClasswork(),
          fetchAllHomework(),
        ]);
        if (cwData && cwData.length > 0) setClassworkList(cwData);
        if (hwData && hwData.length > 0) setHomeworkList(hwData);
        setSupabaseStatus('connected');
      } catch {}
    };

    window.addEventListener('supabase_config_updated', handleConfigUpdated);
    window.addEventListener('supabase_data_seeded', handleDataSeeded);
    return () => {
      window.removeEventListener('supabase_config_updated', handleConfigUpdated);
      window.removeEventListener('supabase_data_seeded', handleDataSeeded);
    };
  }, []);

  useEffect(() => {
    if (isAdminEditMode) {
      showToast('🛠️ تم تفعيل وضع التعديل المباشر! يمكنك الآن إضافة وتعديل وحذف أي عنصر مباشرة من الصفحة.');
    }
  }, [isAdminEditMode]);

  // Persistence & Sync effects for class, week, day (skip initial mount so local cache never overwrites cloud defaults)
  const settingsMountedRef = React.useRef(false);
  useEffect(() => {
    appStorage.setItem(STORAGE_KEYS.CLASS, currentClass);
    if (settingsMountedRef.current && isSupabaseConfigured) {
      savePlannerSetting('g2_current_class', currentClass);
      savePlannerSetting('current_class', currentClass);
    }
  }, [currentClass]);

  useEffect(() => {
    appStorage.setItem('nile_planner_block', String(currentBlock));
  }, [currentBlock]);

  useEffect(() => {
    appStorage.setItem(STORAGE_KEYS.WEEK, String(currentWeek));
    if (settingsMountedRef.current && isSupabaseConfigured) {
      savePlannerSetting('g2_current_week', String(currentWeek));
    }
  }, [currentWeek]);

  useEffect(() => {
    appStorage.setItem(STORAGE_KEYS.DAY, selectedDay);
    if (settingsMountedRef.current && isSupabaseConfigured) {
      savePlannerSetting('g2_selected_day', selectedDay);
    }
    settingsMountedRef.current = true;
  }, [selectedDay]);

  // Initial Server and Supabase Data Initialization & Realtime Subscriptions
  useEffect(() => {
    let isMounted = true;

    async function initializeFromSupabase() {
      try {
        if (isSupabaseConfigured) {
          setSupabaseStatus('connecting');
        } else {
          setSupabaseStatus('unconfigured');
        }

        // Fetch classwork, homework, and planner settings IMMEDIATELY in parallel (do not wait for seed check!)
        const [cwData, hwData, settings] = await Promise.all([
          fetchAllClasswork(),
          fetchAllHomework(),
          fetchPlannerSettings(),
        ]);

        // Background non-blocking tasks: seed check, credentials sync, local data sync
        Promise.allSettled([
          isSupabaseConfigured
            ? seedInitialDataIfEmpty().then((seedRes) => {
                if (seedRes && seedRes.seeded) {
                  console.log(`[Supabase] Seeded ${seedRes.classworkCount} classwork and ${seedRes.homeworkCount} homework rows.`);
                }
              })
            : Promise.resolve(),
          syncLocalDataToServer(),
          syncSupabaseConfigWithServer(),
        ]).catch(() => {});

        if (!isMounted) return;

        const profile = getActiveUserProfile();
        let progress: any = null;
        if (profile?.mode === 'student' && profile.studentName) {
          if (isSupabaseConfigured) {
            try {
              progress = await syncStudentProgressFromDb(profile.studentName);
            } catch (err) {
              console.warn('Error fetching student progress from Supabase:', err);
              progress = getStudentProgress(profile.studentName);
            }
          } else {
            progress = getStudentProgress(profile.studentName);
          }
        }

        // Apply classwork with student or guest completion checks
        if (cwData && cwData.length > 0) {
          const uniqueCwMap = new Map<string, ClassworkEntry>();
          cwData.forEach((c) => uniqueCwMap.set(c.id, c));
          const dedupedCw = Array.from(uniqueCwMap.values()).filter(isGrade2Item);

          if (profile?.mode === 'student' && profile.studentName) {
            const cwSet = new Set(progress ? progress.completedClassworkIds : []);
            setClassworkList(dedupedCw.map((c) => ({ ...c, completed: cwSet.has(c.id) })));
          } else {
            const guestProgress = getGuestProgress();
            const cwSet = new Set(guestProgress.completedClassworkIds);
            setClassworkList(dedupedCw.map((c) => ({ ...c, completed: cwSet.has(c.id) })));
          }
        }

        // Apply homework with student or guest completion checks
        if (hwData && hwData.length > 0) {
          const uniqueHwMap = new Map<string, HomeworkEntry>();
          hwData.forEach((h) => uniqueHwMap.set(h.id, h));
          const dedupedHw = Array.from(uniqueHwMap.values()).filter(isGrade2Item);

          const normalizedHw = dedupedHw.map((h) => {
            if (
              (h.id === 'hw-w2-ar-tue-g2a-wb' ||
                h.id === 'hw-w2-ar-tue-g2b-wb' ||
                h.id === 'hw-w2-ar-tue-g2c-wb' ||
                (h.subject === 'Arabic' && h.assignedDay === 'Tuesday' && h.week === 2)) &&
              ((h.task && h.task.includes('46')) || (h.pages && h.pages.includes('46')) || (h.details && h.details.includes('46')))
            ) {
              return {
                ...h,
                task: h.task ? h.task.replace(/46/g, '47') : h.task,
                pages: h.pages ? h.pages.replace(/46/g, '47') : h.pages,
                details: h.details ? h.details.replace(/46/g, '47') : h.details,
              };
            }
            return h;
          });

          if (profile?.mode === 'student' && profile.studentName) {
            const hwSet = new Set(progress ? progress.completedHomeworkIds : []);
            setHomeworkList(normalizedHw.map((h) => ({ ...h, completed: hwSet.has(h.id) })));
          } else {
            const guestProgress = getGuestProgress();
            const hwSet = new Set(guestProgress.completedHomeworkIds);
            setHomeworkList(normalizedHw.map((h) => ({ ...h, completed: hwSet.has(h.id) })));
          }
        }

        // Apply settings if found in DB only if user has no local choice saved
        const localClass = appStorage.getItem(STORAGE_KEYS.CLASS);
        const resolvedDbClass = settings.g2_current_class || settings.current_class;
        if (
          !localClass &&
          resolvedDbClass &&
          (resolvedDbClass === 'G2A' || resolvedDbClass === 'G2B' || resolvedDbClass === 'G2C')
        ) {
          setCurrentClass(resolvedDbClass as ClassId);
        }
        const localWeek = appStorage.getItem(STORAGE_KEYS.WEEK);
        const resolvedDbWeek = settings.g2_current_week || settings.current_week;
        if (!localWeek && resolvedDbWeek) {
          setCurrentWeek(Number(resolvedDbWeek) || 1);
        }
        const localDay = appStorage.getItem(STORAGE_KEYS.DAY);
        const resolvedDbDay = settings.g2_selected_day || settings.selected_day;
        if (!localDay && resolvedDbDay) {
          const validDays: SchoolDay[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
          if (validDays.includes(resolvedDbDay as SchoolDay)) {
            setSelectedDay(resolvedDbDay as SchoolDay);
          }
        }
        const localBlock = appStorage.getItem('nile_planner_block');
        const resolvedDbBlock = settings.g2_current_block || settings.current_block;
        if (!localBlock && resolvedDbBlock) {
          setCurrentBlock(Number(resolvedDbBlock) || 3);
        }

        if (isSupabaseConfigured) {
          setSupabaseStatus('connected');
        }
      } catch (err) {
        console.error('Failed to initialize data from server/Supabase:', err);
        if (isMounted && isSupabaseConfigured) setSupabaseStatus('error');
      }
    }

    initializeFromSupabase();

    // =========================================================================
    // Unified WhatsApp-style Live Synchronization Engine
    // (Server SSE + Supabase Realtime + BroadcastChannel + Window Visibility/Focus)
    // =========================================================================
    let syncDebounceTimer: any = null;

    const performLiveSync = async (sourceDesc?: string) => {
      if (!isMounted) return;
      if (syncDebounceTimer) clearTimeout(syncDebounceTimer);

      syncDebounceTimer = setTimeout(async () => {
        if (!isMounted) return;
        try {
          const [cwData, hwData] = await Promise.all([
            fetchAllClasswork(),
            fetchAllHomework(),
          ]);

          if (cwData && cwData.length > 0 && isMounted) {
            const uniqueCwMap = new Map<string, ClassworkEntry>();
            cwData.forEach((c) => uniqueCwMap.set(c.id, c));
            const dedupedCw = Array.from(uniqueCwMap.values()).filter(isGrade2Item);
            const profile = getActiveUserProfile();
            const progress = profile?.mode === 'student' && profile.studentName
              ? getStudentProgress(profile.studentName)
              : getGuestProgress();
            const cwSet = new Set(progress.completedClassworkIds);
            setClassworkList(dedupedCw.map((c) => ({ ...c, completed: cwSet.has(c.id) })));
          }

          if (hwData && hwData.length > 0 && isMounted) {
            const uniqueHwMap = new Map<string, HomeworkEntry>();
            hwData.forEach((h) => uniqueHwMap.set(h.id, h));
            const dedupedHw = Array.from(uniqueHwMap.values()).filter(isGrade2Item);
            const profile = getActiveUserProfile();
            const progress = profile?.mode === 'student' && profile.studentName
              ? getStudentProgress(profile.studentName)
              : getGuestProgress();
            const hwSet = new Set(progress.completedHomeworkIds);
            setHomeworkList(dedupedHw.map((h) => ({ ...h, completed: hwSet.has(h.id) })));
          }

          // Trigger Tomorrow view update
          window.dispatchEvent(new CustomEvent('planner_force_refresh'));
          if (sourceDesc) {
            showToast(`⚡ مزامنة فورية: تم تحديث البيانات تلقائياً (${sourceDesc})`);
          }
        } catch (err) {
          console.warn('Realtime live sync refresh failed:', err);
        }
      }, 200);
    };

    // 1. Server-Sent Events (SSE) Live Stream
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/realtime-stream');
      eventSource.onopen = () => {
        if (isMounted) setIsLiveConnected(true);
      };
      eventSource.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.type === 'planner_updated') {
            performLiveSync('تحديث لحظي');
          }
        } catch {}
      };
      eventSource.onerror = () => {
        // SSE auto-reconnects automatically
      };
    } catch {}

    // 2. Supabase Realtime Channels (PostgreSQL changes)
    let sbChannel: any = null;
    if (isSupabaseConfigured) {
      try {
        sbChannel = supabase
          .channel('planner-live-realtime-channel')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'classwork' }, () => {
            performLiveSync('تحديث سحابي');
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'homework' }, () => {
            performLiveSync('تحديث سحابي');
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'planner_settings' }, () => {
            performLiveSync('تحديث سحابي');
          })
          .subscribe((status) => {
            if (status === 'SUBSCRIBED' && isMounted) {
              setIsLiveConnected(true);
            }
          });
      } catch {}
    }

    // 3. Inter-Tab BroadcastChannel (Sync across tabs on same device) - Namespaced for Grade 2
    let bc: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        bc = new BroadcastChannel('nile_g2_planner_live_sync');
        bc.onmessage = (ev) => {
          if (ev.data === 'sync') {
            performLiveSync();
          }
        };
      }
    } catch {}

    // 4. Window Visibility & Focus (Mobile screen unlock / tab switch) — throttled to 30s to prevent UI flicker
    let lastFocusSyncAt = Date.now();
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastFocusSyncAt > 30000) {
        lastFocusSyncAt = Date.now();
        performLiveSync('تحديث الشاشة');
      }
    };
    const handleWindowFocus = () => {
      if (Date.now() - lastFocusSyncAt > 30000) {
        lastFocusSyncAt = Date.now();
        performLiveSync();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleWindowFocus);

    // Periodic polling disabled to prevent UI blinking / disappearing items
    const pollInterval = null as any;

    return () => {
      isMounted = false;
      if (syncDebounceTimer) clearTimeout(syncDebounceTimer);
      if (eventSource) eventSource.close();
      if (sbChannel) supabase.removeChannel(sbChannel);
      if (bc) bc.close();
      clearInterval(pollInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, []);

  const prefetchMaterialsExperience = React.useCallback(() => {
    import('./components/MaterialsModal').catch(() => {});
    import('./components/PdfViewerModal').catch(() => {});
    getAllMaterials(false).catch(() => {});
  }, []);

  // Preload Materials & PDF Viewer chunks + metadata in browser idle time so opening them is instant
  useEffect(() => {
    const win = window as any;
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(() => prefetchMaterialsExperience(), { timeout: 1800 });
      return () => {
        if (typeof win.cancelIdleCallback === 'function') win.cancelIdleCallback(id);
      };
    }
    const timer = setTimeout(() => prefetchMaterialsExperience(), 900);
    return () => clearTimeout(timer);
  }, [prefetchMaterialsExperience]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4500);
  };

  // Handle switching user profile (Student vs Guest)
  const handleSelectProfile = async (newProfile: UserProfile) => {
    setUserProfile(newProfile);
    setActiveUserProfile(newProfile);

    if (newProfile.classId && newProfile.classId !== currentClass) {
      setCurrentClass(newProfile.classId);
    }

    if (newProfile.mode === 'student' && newProfile.studentName) {
      let progress = getStudentProgress(newProfile.studentName);
      if (isSupabaseConfigured) {
        try {
          progress = await syncStudentProgressFromDb(newProfile.studentName);
        } catch (e) {
          console.warn('Could not sync student progress on login:', e);
        }
      }
      const cwSet = new Set(progress.completedClassworkIds);
      const hwSet = new Set(progress.completedHomeworkIds);

      setClassworkList((prev) =>
        prev.map((c) => ({
          ...c,
          completed: cwSet.has(c.id),
        }))
      );
      setHomeworkList((prev) =>
        prev.map((h) => ({
          ...h,
          completed: hwSet.has(h.id),
        }))
      );
      showToast(`مرحباً يا ${newProfile.studentName}! تم تحميل إنجازاتك وواجباتك المحفوظة.`);
    } else {
      // Guest mode: Restore guest progress
      const guestProgress = getGuestProgress();
      const cwSet = new Set(guestProgress.completedClassworkIds);
      const hwSet = new Set(guestProgress.completedHomeworkIds);
      setClassworkList((prev) => prev.map((c) => ({ ...c, completed: cwSet.has(c.id) })));
      setHomeworkList((prev) => prev.map((h) => ({ ...h, completed: hwSet.has(h.id) })));
      showToast('تم التبديل لوضع الزائر (تُحفظ علامات الإنجاز على هذا الجهاز).');
    }
    setIsAuthModalOpen(false);
  };

  // Classwork handlers with Supabase CRUD
  const handleToggleClasswork = async (id: string) => {
    const currentItem = classworkList.find((c) => c.id === id);
    const nextCompleted = currentItem ? !currentItem.completed : true;

    // 1. Synchronous state update for immediate UI feedback
    setClassworkList((prev) =>
      prev.map((c) => (c.id === id ? { ...c, completed: nextCompleted } : c))
    );

    // 2. Persist progress in student or guest storage
    if (userProfile?.mode === 'student' && userProfile.studentName) {
      const currentProgress = getStudentProgress(userProfile.studentName);
      const cwSet = new Set(currentProgress.completedClassworkIds);
      if (nextCompleted) {
        cwSet.add(id);
      } else {
        cwSet.delete(id);
      }
      const newCwIds = Array.from(cwSet);
      const hwIds = homeworkList.filter((h) => h.completed).map((h) => h.id);
      saveStudentProgress(userProfile.studentName, newCwIds, hwIds, currentClass);
    } else {
      const guestProgress = getGuestProgress();
      const cwSet = new Set(guestProgress.completedClassworkIds);
      if (nextCompleted) {
        cwSet.add(id);
      } else {
        cwSet.delete(id);
      }
      saveGuestProgress(
        Array.from(cwSet),
        homeworkList.filter((h) => h.completed).map((h) => h.id)
      );
    }

    if (isSupabaseConfigured) {
      try {
        await updateClassworkCompletion(id, nextCompleted);
      } catch (e) {
        console.warn('Could not update classwork completion in Supabase:', e);
      }
    }
  };

  const handleSaveClasswork = async (entry: ClassworkEntry) => {
    if (isFrozenPeriod(entry.block || currentBlock, entry.week || currentWeek)) {
      showToast('🔒 Block 1 و Block 2 مجمدان على وضعهما الحالي ولا يمكن التعديل عليهما.');
      return;
    }
    try {
      await removeDeletedPlannerItemId(entry.id);
    } catch {}
    setClassworkList((prev) => {
      const idx = prev.findIndex((c) => c.id === entry.id);
      let next: ClassworkEntry[];
      if (idx >= 0) {
        next = [...prev];
        next[idx] = entry;
      } else {
        next = [entry, ...prev];
      }
      if (userProfile?.mode === 'student' && userProfile.studentName) {
        const completedCwIds = next.filter((c) => c.completed).map((c) => c.id);
        const completedHwIds = homeworkList.filter((h) => h.completed).map((h) => h.id);
        saveStudentProgress(userProfile.studentName, completedCwIds, completedHwIds, currentClass);
      }
      return next;
    });

    try {
      await upsertClasswork(entry);
    } catch (e) {
      console.error('Error saving classwork:', e);
    }
    showToast('تم حفظ الحصة بنجاح!');
  };

  // Homework handlers with Supabase CRUD
  const handleToggleHomework = async (id: string) => {
    const currentItem = homeworkList.find((h) => h.id === id);
    const nextCompleted = currentItem ? !currentItem.completed : true;

    // 1. Synchronous state update for immediate UI feedback
    setHomeworkList((prev) =>
      prev.map((h) => (h.id === id ? { ...h, completed: nextCompleted } : h))
    );

    // 2. Persist progress in student or guest storage
    if (userProfile?.mode === 'student' && userProfile.studentName) {
      const currentProgress = getStudentProgress(userProfile.studentName);
      const hwSet = new Set(currentProgress.completedHomeworkIds);
      if (nextCompleted) {
        hwSet.add(id);
      } else {
        hwSet.delete(id);
      }
      const newHwIds = Array.from(hwSet);
      const cwIds = classworkList.filter((c) => c.completed).map((c) => c.id);
      saveStudentProgress(userProfile.studentName, cwIds, newHwIds, currentClass);
    } else {
      const guestProgress = getGuestProgress();
      const hwSet = new Set(guestProgress.completedHomeworkIds);
      if (nextCompleted) {
        hwSet.add(id);
      } else {
        hwSet.delete(id);
      }
      saveGuestProgress(
        classworkList.filter((c) => c.completed).map((c) => c.id),
        Array.from(hwSet)
      );
    }

    try {
      await updateHomeworkCompletion(id, nextCompleted);
    } catch (e) {
      console.warn('Could not update homework completion:', e);
    }
  };

  const handleAddHomework = async (entry: HomeworkEntry) => {
    if (isFrozenPeriod(entry.block || currentBlock, entry.week || currentWeek)) {
      showToast('🔒 Block 1 و Block 2 مجمدان على وضعهما الحالي ولا يمكن التعديل عليهما.');
      return;
    }
    try {
      await removeDeletedPlannerItemId(entry.id);
    } catch {}
    setHomeworkList((prev) => {
      const idx = prev.findIndex((h) => h.id === entry.id);
      let next: HomeworkEntry[];
      if (idx >= 0) {
        next = [...prev];
        next[idx] = { ...prev[idx], ...entry };
      } else {
        next = [entry, ...prev];
      }
      if (userProfile?.mode === 'student' && userProfile.studentName) {
        const completedCwIds = classworkList.filter((c) => c.completed).map((c) => c.id);
        const completedHwIds = next.filter((h) => h.completed).map((h) => h.id);
        saveStudentProgress(userProfile.studentName, completedCwIds, completedHwIds, currentClass);
      }
      return next;
    });

    try {
      await upsertHomework(entry);
    } catch (e) {
      console.error('Error adding homework:', e);
    }
    showToast('تم حفظ الواجب المنزلي بنجاح!');
  };

  const handleDeleteHomework = async (id: string) => {
    const originalItem = homeworkList.find((h) => h.id === id);
    if (!originalItem) return;
    if (isFrozenPeriod(originalItem.block || currentBlock, originalItem.week || currentWeek)) {
      showToast('🔒 Block 1 و Block 2 مجمدان على وضعهما الحالي ولا يمكن الحذف منهما.');
      return;
    }

    setHomeworkList((prev) => {
      const next = prev.filter((h) => h.id !== id);
      if (userProfile?.mode === 'student' && userProfile.studentName) {
        const currentProgress = getStudentProgress(userProfile.studentName);
        const hwSet = new Set(currentProgress.completedHomeworkIds);
        hwSet.delete(id);
        const cwIds = classworkList.filter((c) => c.completed).map((c) => c.id);
        saveStudentProgress(userProfile.studentName, cwIds, Array.from(hwSet), currentClass);
      } else {
        const guestProgress = getGuestProgress();
        const hwSet = new Set(guestProgress.completedHomeworkIds);
        hwSet.delete(id);
        saveGuestProgress(guestProgress.completedClassworkIds, Array.from(hwSet));
      }
      return next;
    });

    try {
      await deleteHomework(id);
      await fetch('/api/planner-data/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, type: 'homework' }),
      });
      invalidatePlannerDataCache();
    } catch (e) {
      console.error('Error deleting homework:', e);
    }

    setUndoAction(() => async () => {
      setHomeworkList((prev) => {
        if (prev.some((h) => h.id === id)) return prev;
        return [...prev, originalItem];
      });
      try {
        await upsertHomework(originalItem);
        await fetch('/api/planner-data/restore', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, type: 'homework' }),
        });
        invalidatePlannerDataCache();
      } catch (e) {
        console.error('Error restoring homework:', e);
      }
    });

    showToast('تم حذف الواجب بنجاح.');
  };

  const handleApplyWeeklyPlan = async (
    newClasswork: ClassworkEntry[],
    newHomework: HomeworkEntry[],
    mode: 'merge' | 'replace' = 'replace'
  ) => {
    const mutableCw = newClasswork.filter((c) => !isFrozenPeriod(c.block, c.week));
    const mutableHw = newHomework.filter((h) => !isFrozenPeriod(h.block, h.week));
    if (mutableCw.length === 0 && mutableHw.length === 0) {
      showToast('🔒 Block 1 و Block 2 مجمدان على وضعهما الحالي ولا يمكن التعديل عليهما.');
      return;
    }
    if (mode === 'replace') {
      const cwKeys = new Set(mutableCw.map((c) => `${c.block || 1}-${c.week || 1}-${c.class_id || c.classId}-${c.subject}`));
      const hwKeys = new Set(mutableHw.map((h) => `${h.block || 1}-${h.week || 1}-${h.class_id || h.classId}-${h.subject}`));

      setClassworkList((prev) => [
        ...mutableCw,
        ...prev.filter((c) => isFrozenPeriod(c.block, c.week) || !cwKeys.has(`${c.block || 1}-${c.week || 1}-${c.class_id || c.classId}-${c.subject}`)),
      ]);
      setHomeworkList((prev) => [
        ...mutableHw,
        ...prev.filter((h) => isFrozenPeriod(h.block, h.week) || !hwKeys.has(`${h.block || 1}-${h.week || 1}-${h.class_id || h.classId}-${h.subject}`)),
      ]);
    } else {
      setClassworkList((prev) => [...mutableCw, ...prev]);
      setHomeworkList((prev) => [...mutableHw, ...prev]);
    }

    if (isSupabaseConfigured) {
      try {
        await Promise.all([
          bulkInsertClasswork(mutableCw, mode),
          bulkInsertHomework(mutableHw, mode),
        ]);
      } catch (e) {
        console.error('Error saving weekly plan to Supabase:', e);
      }
    }
    showToast(
      mode === 'replace'
        ? 'تم استبدال الخطة السابقة بالخطة الجديدة وتحديث البيانات بنجاح!'
        : 'تم استيراد الخطة الأسبوعية ودمجها بنجاح!'
    );
  };

  // Reset to sample plan (safe guard: never overwrite frozen Block 1 & Block 2)
  const handleResetToDefaults = async () => {
    showToast('🔒 Block 1 و Block 2 مجمدان على وضعهما الحالي للحفاظ على كافة البيانات بدون أي تغيير.');
  };

  const handleDeleteClasswork = async (id: string) => {
    const originalItem = classworkList.find((c) => c.id === id);
    if (!originalItem) return;
    if (isFrozenPeriod(originalItem.block || currentBlock, originalItem.week || currentWeek)) {
      showToast('🔒 Block 1 و Block 2 مجمدان على وضعهما الحالي ولا يمكن الحذف منهما.');
      return;
    }

    setClassworkList((prev) => prev.filter((c) => c.id !== id));
    try {
      await deleteClasswork(id);
      await fetch('/api/planner-data/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, type: 'classwork' }),
      });
      invalidatePlannerDataCache();
    } catch (e) {
      console.error('Error deleting classwork:', e);
    }

    setUndoAction(() => async () => {
      setClassworkList((prev) => {
        if (prev.some((c) => c.id === id)) return prev;
        return [...prev, originalItem];
      });
      try {
        await upsertClasswork(originalItem);
        await fetch('/api/planner-data/restore', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, type: 'classwork' }),
        });
        invalidatePlannerDataCache();
      } catch (e) {
        console.error('Error restoring classwork:', e);
      }
    });

    showToast('تم حذف الحصة بنجاح.');
  };

  const handleSaveInteractiveItem = async (type: 'classwork' | 'homework' | 'tomorrow', data: any) => {
    const targetBlock = Number(data.block || currentBlock);
    const targetWeek = Number(data.week || currentWeek);
    if (isFrozenPeriod(targetBlock, targetWeek)) {
      showToast('🔒 Block 1 و Block 2 مجمدان على وضعهما الحالي ولا يمكن التعديل عليهما.');
      setIsEditorModalOpen(false);
      return;
    }

    if (data.classId && (data.classId as any) !== 'ALL') {
      setCurrentClass(data.classId as ClassId);
    }
    if (data.block) {
      setCurrentBlock(Number(data.block));
    }
    if (data.week) {
      setCurrentWeek(Number(data.week));
    }

    if (type === 'classwork') {
      setActiveTab('classwork');
      await handleSaveClasswork(data);
    } else if (type === 'homework') {
      setActiveTab('homework');
      await handleAddHomework(data);
    } else if (type === 'tomorrow') {
      setActiveTab('tomorrow');

      const block = data.block || currentBlock;
      const week = data.week || currentWeek;

      const classesToAdd: ClassId[] =
        (data.classId as any) === 'ALL'
          ? ['G2A', 'G2B', 'G2C']
          : [data.classId || currentClass];

      const entriesToSave: TomorrowSpecialNote[] = classesToAdd.map((cls) => ({
        ...data,
        id:
          (data.classId as any) === 'ALL'
            ? `${data.id || `tomorrow-note-${Date.now()}`}-${cls}`
            : data.id || `tomorrow-note-${Date.now()}`,
        classId: cls,
        isCustom: true,
      }));

      await saveTomorrowNotes(block, week, entriesToSave, 'merge');

      // Ensure newly saved notes are un-deleted if they were previously in deletedTomorrowNoteIds
      for (const entry of entriesToSave) {
        await removeDeletedTomorrowNoteId(entry.id);
      }

      notifyTomorrowNotesListeners();
      showToast('تم حفظ التنبيه بنجاح!');
    }
    setIsEditorModalOpen(false);
  };

  const handleDeleteInteractiveItem = async (type: 'classwork' | 'homework' | 'tomorrow', id: string) => {
    if (type === 'classwork') {
      await handleDeleteClasswork(id);
    } else if (type === 'homework') {
      await handleDeleteHomework(id);
    } else if (type === 'tomorrow') {
      if (isFrozenPeriod(currentBlock, currentWeek)) {
        showToast('🔒 Block 1 و Block 2 مجمدان على وضعهما الحالي ولا يمكن الحذف منهما.');
        return;
      }
      try {
        await saveDeletedTomorrowNoteId(id);

        let linkedHwId: string | null = null;
        if (id.startsWith('linked-hw-due-')) {
          linkedHwId = id.replace('linked-hw-due-', '');
        } else if (id.startsWith('linked-hw-')) {
          linkedHwId = id.replace('linked-hw-', '');
        }
        if (linkedHwId) {
          await saveDeletedTomorrowNoteId(linkedHwId);
        }

        // Only delete from tomorrowNotes persistence, never delete the underlying homework or classwork
        await fetch('/api/planner-data/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, ids: linkedHwId ? [id, linkedHwId] : [id], type: 'tomorrowNotes' }),
        }).catch(() => {});
        invalidatePlannerDataCache();

        setUndoAction(() => async () => {
          try {
            await removeDeletedTomorrowNoteId(id);
            if (linkedHwId) {
              await removeDeletedTomorrowNoteId(linkedHwId);
            }
            await fetch('/api/planner-data/restore', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id, ids: linkedHwId ? [id, linkedHwId] : [id], type: 'tomorrowNotes' }),
            });
            invalidatePlannerDataCache();
          } catch (e) {
            console.error('Error restoring tomorrow note:', e);
          }
          notifyTomorrowNotesListeners();
        });

      } catch (e) {
        console.error('Error deleting tomorrow note:', e);
      }

      notifyTomorrowNotesListeners();
      showToast('تم حذف التنبيه بنجاح.');
    }
  };

  const handleOpenAddModal = (type: 'classwork' | 'homework' | 'tomorrow', prefilledData?: any) => {
    setEditorItemType(type);
    setEditorModalMode('add');
    setSelectedEditorItem(prefilledData || null);
    setIsEditorModalOpen(true);
  };

  const handleOpenEditModal = (type: 'classwork' | 'homework' | 'tomorrow', item: any) => {
    setEditorItemType(type);
    setEditorModalMode('edit');
    setSelectedEditorItem(item);
    setIsEditorModalOpen(true);
  };

  const handlePrint = () => {
    window.print();
  };

  // Calculate pending homework count for current class
  const pendingHomeworkCount = homeworkList.filter(
    (h) => (h.class_id === currentClass || h.classId === currentClass) && !h.completed
  ).length;

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {!isOnline && (
        <div className="bg-rose-600 text-white px-4 py-2.5 text-center text-xs font-black shadow-lg flex items-center justify-center gap-2 animate-pulse" dir="rtl">
          <span>⚠️ تنبيه: لا يوجد اتصال بالإنترنت أو الاتصال ضعيف جداً. يُرجى التحقق من اتصالك بالشبكة لعرض البيانات الحية.</span>
        </div>
      )}
      {/* Interactive Navigation Bar */}
      <Navbar
        currentClass={currentClass}
        onSelectClass={(c) => {
          setCurrentClass(c);
          appStorage.setItem(STORAGE_KEYS.CLASS, c);
          if (isSupabaseConfigured) {
            savePlannerSetting('current_class', c).catch(() => {});
          }
        }}
        currentBlock={currentBlock}
        onSelectBlock={(b) => {
          setCurrentBlock(b);
          appStorage.setItem('nile_planner_block', String(b));
          if (isSupabaseConfigured) {
            savePlannerSetting('g2_current_block', String(b)).catch(() => {});
            savePlannerSetting('current_block', String(b)).catch(() => {});
          }
          const nextWeek = b === 2 ? 7 : 1;
          setCurrentWeek(nextWeek);
          appStorage.setItem(STORAGE_KEYS.WEEK, String(nextWeek));
          if (isSupabaseConfigured) {
            savePlannerSetting('g2_current_week', String(nextWeek)).catch(() => {});
            savePlannerSetting('current_week', String(nextWeek)).catch(() => {});
          }
          showToast(`Switched to Block ${b} (Week ${nextWeek})`);
        }}
        currentWeek={currentWeek}
        onSelectWeek={(w) => {
          setCurrentWeek(w);
          appStorage.setItem(STORAGE_KEYS.WEEK, String(w));
          if (isSupabaseConfigured) {
            savePlannerSetting('g2_current_week', String(w)).catch(() => {});
            savePlannerSetting('current_week', String(w)).catch(() => {});
          }
          showToast(`Switched to Week ${w}`);
        }}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        selectedDay={selectedDay}
        onSelectDay={(d) => {
          setSelectedDay(d);
          if (isSupabaseConfigured) {
            savePlannerSetting('g2_selected_day', d).catch(() => {});
            savePlannerSetting('selected_day', d).catch(() => {});
          }
        }}
        onPrint={handlePrint}
        pendingHomeworkCount={pendingHomeworkCount}
        userProfile={userProfile}
        onOpenProfileModal={() => setIsAuthModalOpen(true)}
        onOpenAdminAuth={() => setIsAdminAuthOpen(true)}
        onOpenMaterials={() => setIsMaterialsModalOpen(true)}
        onPrefetchMaterials={prefetchMaterialsExperience}
        onOpenSupabaseConfig={() => setIsSupabaseConfigOpen(true)}
        supabaseStatus={supabaseStatus}
        onRefreshData={handleManualForceRefresh}
        isRefreshing={isRefreshingData}
        isLiveConnected={isLiveConnected}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 print:p-0">
        {/* Toast Notification */}
        {toastMsg && (
          <div className="mb-4 p-3.5 bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-md flex items-center justify-between gap-3 animate-fade-in print:hidden">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-200" />
              <span>{toastMsg}</span>
            </div>
            <div className="flex items-center gap-4">
              {undoAction && (
                <button
                  onClick={async () => {
                    const action = undoAction;
                    setUndoAction(null);
                    await action();
                    showToast('تم التراجع بنجاح! ↩️');
                  }}
                  className="px-3 py-1 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-extrabold flex items-center gap-1 border border-emerald-600 transition-all cursor-pointer"
                >
                  <span>↩️</span>
                  <span>تراجع (Undo)</span>
                </button>
              )}
              <button
                onClick={() => {
                  setToastMsg(null);
                  setUndoAction(null);
                }}
                className="text-emerald-200 hover:text-white text-xs font-bold"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Dynamic View rendering based on activeTab */}
        <div className="print:hidden">
          {activeTab === 'classwork' && (
            <ClassworkView
              currentClass={currentClass}
              selectedDay={selectedDay}
              classworkList={classworkList}
              currentBlock={currentBlock}
              currentWeek={currentWeek}
              onToggleClasswork={handleToggleClasswork}
              onSaveClasswork={handleSaveClasswork}
              isAdminEditMode={isAdminEditMode}
              onAddClasswork={(prefilledData) => handleOpenAddModal('classwork', prefilledData)}
              onEditClasswork={(entry) => handleOpenEditModal('classwork', entry)}
              onDeleteClasswork={(id) => handleDeleteInteractiveItem('classwork', id)}
            />
          )}

          {activeTab === 'homework' && (
            <HomeworkView
              currentClass={currentClass}
              selectedDay={selectedDay}
              homeworkList={homeworkList}
              classworkList={classworkList}
              currentBlock={currentBlock}
              currentWeek={currentWeek}
              onToggleHomework={handleToggleHomework}
              isAdminEditMode={isAdminEditMode}
              onAddHomework={() => handleOpenAddModal('homework')}
              onEditHomework={(entry) => handleOpenEditModal('homework', entry)}
              onDeleteHomework={(id) => handleDeleteInteractiveItem('homework', id)}
            />
          )}

          {activeTab === 'tomorrow' && (
            <TomorrowView
              currentClass={currentClass}
              selectedDay={selectedDay}
              currentBlock={currentBlock}
              currentWeek={currentWeek}
              homeworkList={homeworkList}
              classworkList={classworkList}
              isAdminEditMode={isAdminEditMode}
              onAddTomorrowNote={(prefilled) => handleOpenAddModal('tomorrow', prefilled || { targetDay: NEXT_SCHOOL_DAY[selectedDay] || 'Sunday' })}
              onEditTomorrowNote={(entry) => handleOpenEditModal('tomorrow', entry)}
              onDeleteTomorrowNote={(id) => handleDeleteInteractiveItem('tomorrow', id)}
            />
          )}

          {activeTab === 'timetable' && (
            <TimetableGrid
              currentClass={currentClass}
              selectedDay={selectedDay}
              onSelectDay={(d) => {
                setSelectedDay(d);
                if (isSupabaseConfigured) {
                  savePlannerSetting('selected_day', d).catch(() => {});
                }
                setActiveTab('classwork');
              }}
            />
          )}

          {activeTab === 'onlinetest' && (
            <OnlineTestView currentClass={currentClass} />
          )}
        </div>

        {/* Clean Print Layout for parents and students */}
        <PrintSheet
          currentClass={currentClass}
          selectedDay={selectedDay}
          classworkList={classworkList}
          homeworkList={homeworkList}
        />
      </main>

      {/* Bottom Footer with quick stats and reset */}
      <footer className="bg-white border-t border-slate-200 py-4 px-4 sm:px-6 lg:px-8 text-xs text-slate-500 print:hidden mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">{SCHOOL_NAME}</span>
            <span>•</span>
            <span>{SCHOOL_BRANCH} Branch</span>
            <span>•</span>
            <span>Classes: G2A, G2B, G2C</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Supabase connection indicator */}
            {supabaseStatus === 'connected' && (
              <button
                type="button"
                onClick={() => setIsSupabaseConfigOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
                title="قاعدة بيانات Supabase السحابية متصلة - انقر لتعديل الإعدادات"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <Database className="w-3.5 h-3.5 text-emerald-600" />
                <span>Supabase متصل</span>
              </button>
            )}
            {supabaseStatus === 'connecting' && (
              <button
                type="button"
                onClick={() => setIsSupabaseConfigOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
              >
                <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-600" />
                <span>جاري الاتصال بـ Supabase...</span>
              </button>
            )}
            {supabaseStatus === 'unconfigured' && (
              <button
                type="button"
                onClick={() => setIsSupabaseConfigOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-colors cursor-pointer shadow-2xs"
                title="انقر لإدخال وحفظ رابط ومفتاح Supabase بسهولة"
              >
                <Database className="w-3.5 h-3.5 text-slate-600" />
                <span>إعداد وحفظ Supabase</span>
              </button>
            )}
            {supabaseStatus === 'error' && (
              <button
                type="button"
                onClick={() => setIsSupabaseConfigOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                title="انقر لتصحيح إعدادات ومفاتيح الربط"
              >
                <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                <span>خطأ في اتصال Supabase (تعديل)</span>
              </button>
            )}


            <button
              onClick={handleResetToDefaults}
              className="text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Defaults
            </button>
          </div>
        </div>
      </footer>

      {/* Lazy Loaded Modals with Suspense for Instant Initial Page Render */}
      <React.Suspense fallback={null}>
        {isPlanModalOpen && (
          <WeeklyPlanModal
            isOpen={isPlanModalOpen}
            onClose={() => setIsPlanModalOpen(false)}
            currentClass={currentClass}
            currentBlock={currentBlock}
            currentWeek={currentWeek}
            onApplyPlan={handleApplyWeeklyPlan}
          />
        )}

        {isAuthModalOpen && (
          <StudentAuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            currentProfile={userProfile}
            currentClass={currentClass}
            onSelectProfile={handleSelectProfile}
          />
        )}

        {isAdminAuthOpen && (
          <AdminAuthModal
            isOpen={isAdminAuthOpen}
            onClose={() => setIsAdminAuthOpen(false)}
            onSuccess={() => {
              setIsAdminAuthOpen(false);
              setIsAdminDashboardOpen(true);
            }}
          />
        )}

        {isAdminDashboardOpen && (
          <AdminDashboardModal
            isOpen={isAdminDashboardOpen}
            onClose={() => setIsAdminDashboardOpen(false)}
            isAdminEditMode={isAdminEditMode}
            onToggleAdminEditMode={setIsAdminEditMode}
            currentBlock={currentBlock}
            currentWeek={currentWeek}
            currentClass={currentClass}
            onPlanUpdated={async (updatedBlock?: number, updatedWeek?: number) => {
              try {
                if (updatedBlock) {
                  setCurrentBlock(updatedBlock);
                  appStorage.setItem('nile_planner_block', String(updatedBlock));
                }
                if (updatedWeek) {
                  setCurrentWeek(updatedWeek);
                  appStorage.setItem(STORAGE_KEYS.WEEK, String(updatedWeek));
                }
                const [cwData, hwData] = await Promise.all([
                  fetchAllClasswork(),
                  fetchAllHomework(),
                ]);
                if (cwData && cwData.length > 0) {
                  setClassworkList(cwData);
                }
                if (hwData && hwData.length > 0) {
                  setHomeworkList(hwData);
                }
                notifyTomorrowNotesListeners();
                setToastMsg('تم تحديث الخطة الأسبوعية والحصص والواجبات بنجاح!');
                setTimeout(() => setToastMsg(null), 4000);
              } catch (err) {
                console.error('Failed to reload after plan update:', err);
              }
            }}
          />
        )}

        {isEditorModalOpen && (
          <InteractiveEditorModal
            isOpen={isEditorModalOpen}
            onClose={() => setIsEditorModalOpen(false)}
            mode={editorModalMode}
            itemType={editorItemType}
            initialData={selectedEditorItem}
            currentClass={currentClass}
            currentBlock={currentBlock}
            currentWeek={currentWeek}
            selectedDay={selectedDay}
            onSave={handleSaveInteractiveItem}
          />
        )}

        {isMaterialsModalOpen && (
          <MaterialsModal
            isOpen={isMaterialsModalOpen}
            onClose={() => setIsMaterialsModalOpen(false)}
            currentClass={currentClass}
            currentBlock={currentBlock}
            currentWeek={currentWeek}
          />
        )}

        <PdfViewerModal />

        {isSupabaseConfigOpen && (
          <SupabaseConfigModal
            isOpen={isSupabaseConfigOpen}
            onClose={() => setIsSupabaseConfigOpen(false)}
            onSaved={async () => {
              setSupabaseStatus('connecting');
              try {
                const [cwData, hwData] = await Promise.all([
                  fetchAllClasswork(),
                  fetchAllHomework(),
                ]);
                if (cwData && cwData.length > 0) setClassworkList(cwData);
                if (hwData && hwData.length > 0) setHomeworkList(hwData);
                setSupabaseStatus('connected');
                showToast('تم حفظ إعدادات Supabase وتحديث البيانات بنجاح!');
              } catch {
                setSupabaseStatus('error');
              }
            }}
          />
        )}
      </React.Suspense>
      {isAdminEditMode && (
        <div className="fixed bottom-6 right-6 z-50 print:hidden">
          <button
            onClick={() => {
              setIsAdminEditMode(false);
              showToast('تم الخروج من وضع التعديل المباشر والعودة كزائر 📋');
            }}
            className="bg-rose-600 hover:bg-rose-700 active:scale-95 text-white px-5 py-3 rounded-full font-black text-xs sm:text-sm shadow-xl flex items-center gap-2 border border-rose-500 transition-all cursor-pointer animate-bounce hover:animate-none"
            title="الخروج من التفعيل المباشر والعودة لوضع الزائر"
          >
            <Shield className="w-4 h-4 text-white animate-pulse" />
            <span>الخروج من وضع التعديل المباشر ❌</span>
          </button>
        </div>
      )}
    </div>
  );
}
