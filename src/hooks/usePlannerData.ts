import { useCallback, useEffect, useRef, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { getCurrentCycleKey } from '../lib/cycle';
import {
  applyThemeCssVariables,
  DEFAULT_THEME,
  deriveSurfaceFromBackground,
  isValidHexColor,
} from '../lib/theme';
import { ItemKind, ItemScope, ThemeConfig, UserProfile, WeeklyItem } from '../types';

export interface CreateItemInput {
  title: string;
  kind: ItemKind;
  scope: ItemScope;
  isRecurring: boolean;
  targetCount: number;
}

export interface UpdateItemInput {
  title?: string;
  kind?: ItemKind;
  scope?: ItemScope;
  isRecurring?: boolean;
  targetCount?: number;
  currentCount?: number;
  completed?: boolean;
}

function sanitizeTheme(theme?: Partial<ThemeConfig> | null): ThemeConfig {
  const bg = theme?.backgroundColor && isValidHexColor(theme.backgroundColor)
    ? theme.backgroundColor.toUpperCase()
    : DEFAULT_THEME.backgroundColor;
  const surface = theme?.surfaceColor && isValidHexColor(theme.surfaceColor)
    ? theme.surfaceColor.toUpperCase()
    : deriveSurfaceFromBackground(bg);
  const text = theme?.textColor && isValidHexColor(theme.textColor)
    ? theme.textColor.toUpperCase()
    : DEFAULT_THEME.textColor;
  const accent = theme?.accentColor && isValidHexColor(theme.accentColor)
    ? theme.accentColor.toUpperCase()
    : DEFAULT_THEME.accentColor;
  const presetId =
    theme?.presetId && /^[a-zA-Z0-9_-]{1,40}$/.test(theme.presetId)
      ? theme.presetId
      : DEFAULT_THEME.presetId;

  return {
    presetId,
    backgroundColor: bg,
    surfaceColor: surface,
    textColor: text,
    accentColor: accent,
  };
}

export function usePlannerData() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [items, setItems] = useState<WeeklyItem[]>([]);
  const [itemsLoaded, setItemsLoaded] = useState(false);
  const [rolloverNotice, setRolloverNotice] = useState<string | null>(null);
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  const lastRolledCycleRef = useRef<string | null>(null);
  const themeSaveTimerRef = useRef<number | null>(null);

  if (asyncError) {
    throw asyncError;
  }

  // Apply default theme immediately on boot, then keep in sync with profile.theme
  useEffect(() => {
    applyThemeCssVariables(profile?.theme ?? DEFAULT_THEME);
  }, [profile?.theme]);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setProfile(null);
        setProfileLoaded(false);
        setItems([]);
        setItemsLoaded(false);
        lastRolledCycleRef.current = null;
      }
    });
    return unsubscribe;
  }, []);

  // Ensure profile exists and subscribe to live updates
  useEffect(() => {
    const uid = user?.uid;
    if (!authReady || !uid) return;

    let cancelled = false;
    const profilePath = `users/${uid}`;
    const profileRef = doc(db, 'users', uid);

    async function ensureProfileExists() {
      try {
        const snap = await getDoc(profileRef);
        if (!snap.exists() && !cancelled) {
          const initialCycleKey = getCurrentCycleKey(0);
          await setDoc(profileRef, {
            uid,
            resetDayOfWeek: 0,
            lastResetCycleKey: initialCycleKey,
            theme: DEFAULT_THEME,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        if (!cancelled) {
          try {
            handleFirestoreError(error, OperationType.WRITE, profilePath);
          } catch (structuredErr) {
            setAsyncError(structuredErr as Error);
          }
        }
      }
    }

    void ensureProfileExists();

    const unsubscribe = onSnapshot(
      profileRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const raw = snapshot.data() as Partial<UserProfile>;
          setProfile({
            uid: raw.uid ?? uid,
            resetDayOfWeek:
              typeof raw.resetDayOfWeek === 'number' ? raw.resetDayOfWeek : 0,
            lastResetCycleKey:
              typeof raw.lastResetCycleKey === 'string'
                ? raw.lastResetCycleKey
                : getCurrentCycleKey(0),
            theme: sanitizeTheme(raw.theme),
            createdAt: raw.createdAt,
            updatedAt: raw.updatedAt,
          });
          setProfileLoaded(true);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, profilePath);
        } catch (structuredErr) {
          setAsyncError(structuredErr as Error);
        }
      },
    );

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [authReady, user?.uid]);

  // Subscribe to user's weekly items
  useEffect(() => {
    const uid = user?.uid;
    if (!authReady || !uid) return;

    const itemsPath = `users/${uid}/items`;
    const itemsQuery = query(
      collection(db, 'users', uid, 'items'),
      where('ownerId', '==', uid),
      limit(100),
    );

    const unsubscribe = onSnapshot(
      itemsQuery,
      (snapshot) => {
        const list: WeeklyItem[] = snapshot.docs.map((d) => {
          const data = d.data() as Omit<WeeklyItem, 'id'>;
          return {
            id: d.id,
            ownerId: data.ownerId,
            title: data.title,
            kind: data.kind === 'goal' ? 'goal' : 'task',
            scope: data.scope === 'next_week' ? 'next_week' : 'this_week',
            isRecurring: Boolean(data.isRecurring),
            completed: Boolean(data.completed),
            currentCount: typeof data.currentCount === 'number' ? data.currentCount : 0,
            targetCount: typeof data.targetCount === 'number' ? data.targetCount : 1,
            sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });
        list.sort((a, b) => a.sortOrder - b.sortOrder);
        setItems(list);
        setItemsLoaded(true);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, itemsPath);
        } catch (structuredErr) {
          setAsyncError(structuredErr as Error);
        }
      },
    );

    return unsubscribe;
  }, [authReady, user?.uid]);

  const executeRolloverBatch = useCallback(
    async (
      uid: string,
      targetCycleKey: string,
      currentItems: WeeklyItem[],
      isManual = false,
    ) => {
      const batch = writeBatch(db);
      let renewedCount = 0;
      let promotedCount = 0;

      for (const item of currentItems) {
        const itemRef = doc(db, 'users', uid, 'items', item.id);
        if (item.isRecurring) {
          batch.update(itemRef, {
            scope: 'this_week',
            completed: false,
            currentCount: 0,
            updatedAt: serverTimestamp(),
          });
          renewedCount += 1;
        } else if (item.scope === 'next_week') {
          batch.update(itemRef, {
            scope: 'this_week',
            completed: false,
            currentCount: 0,
            updatedAt: serverTimestamp(),
          });
          promotedCount += 1;
        } else if (item.scope === 'this_week' && item.completed) {
          batch.delete(itemRef);
        }
      }

      const profileRef = doc(db, 'users', uid);
      batch.update(profileRef, {
        lastResetCycleKey: targetCycleKey,
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
        if (isManual || renewedCount > 0 || promotedCount > 0) {
          const parts: string[] = [];
          if (renewedCount > 0) {
            parts.push(`${renewedCount} recorrente${renewedCount > 1 ? 's' : ''} renovada${renewedCount > 1 ? 's' : ''}`);
          }
          if (promotedCount > 0) {
            parts.push(`${promotedCount} da próxima semana ativada${promotedCount > 1 ? 's' : ''}`);
          }
          setRolloverNotice(
            parts.length > 0
              ? `Nova semana iniciada: ${parts.join(' e ')}.`
              : 'Nova semana iniciada.',
          );
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${uid}/items`);
      }
    },
    [],
  );

  // Automatic Weekly Renewal Detector
  useEffect(() => {
    if (!user?.uid || !profileLoaded || !itemsLoaded || !profile) return;

    const currentCycleKey = getCurrentCycleKey(profile.resetDayOfWeek);
    if (
      currentCycleKey > profile.lastResetCycleKey &&
      lastRolledCycleRef.current !== currentCycleKey
    ) {
      lastRolledCycleRef.current = currentCycleKey;
      void executeRolloverBatch(user.uid, currentCycleKey, items, false).catch((err) => {
        setAsyncError(err as Error);
      });
    }
  }, [user?.uid, profileLoaded, itemsLoaded, profile, items, executeRolloverBatch]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Erro ao entrar.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Não foi possível concluir o login com Google. Tente novamente.');
      }
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    try {
      await signOut(auth);
    } catch {
      setAuthError('Não foi possível sair no momento.');
    }
  }, []);

  const toggleTask = useCallback(
    async (item: WeeklyItem) => {
      const uid = user?.uid;
      if (!uid) return;
      const nextCompleted = !item.completed;
      const nextCount = item.kind === 'task' ? (nextCompleted ? 1 : 0) : nextCompleted ? item.targetCount : 0;
      const path = `users/${uid}/items/${item.id}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'items', item.id), {
          completed: nextCompleted,
          currentCount: nextCount,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user?.uid],
  );

  const stepGoal = useCallback(
    async (item: WeeklyItem, delta: number) => {
      const uid = user?.uid;
      if (!uid) return;
      const nextCount = Math.max(0, Math.min(item.targetCount, item.currentCount + delta));
      const nextCompleted = nextCount >= item.targetCount;
      const path = `users/${uid}/items/${item.id}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'items', item.id), {
          currentCount: nextCount,
          completed: nextCompleted,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user?.uid],
  );

  const createItem = useCallback(
    async (input: CreateItemInput) => {
      const uid = user?.uid;
      if (!uid) return;
      const cleanTitle = input.title.trim().slice(0, 160);
      if (!cleanTitle) return;

      const safeTarget =
        input.kind === 'goal'
          ? Math.max(1, Math.min(1000, Math.floor(input.targetCount || 1)))
          : 1;

      const path = `users/${uid}/items`;
      try {
        await addDoc(collection(db, 'users', uid, 'items'), {
          ownerId: uid,
          title: cleanTitle,
          kind: input.kind,
          scope: input.scope,
          isRecurring: input.isRecurring,
          completed: false,
          currentCount: 0,
          targetCount: safeTarget,
          sortOrder: Date.now(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [user?.uid],
  );

  const updateItemDetails = useCallback(
    async (item: WeeklyItem, updates: UpdateItemInput) => {
      const uid = user?.uid;
      if (!uid) return;
      const nextKind = updates.kind ?? item.kind;
      const rawTarget = updates.targetCount ?? item.targetCount;
      const nextTarget =
        nextKind === 'goal'
          ? Math.max(1, Math.min(1000, Math.floor(rawTarget || 1)))
          : 1;
      const rawCurrent = updates.currentCount ?? item.currentCount;
      const nextCurrent =
        nextKind === 'goal'
          ? Math.max(0, Math.min(nextTarget, Math.floor(rawCurrent)))
          : updates.completed !== undefined
          ? updates.completed
            ? 1
            : 0
          : item.completed
          ? 1
          : 0;
      const nextCompleted =
        updates.completed !== undefined
          ? updates.completed
          : nextKind === 'goal'
          ? nextCurrent >= nextTarget
          : item.completed;

      const cleanTitle =
        updates.title !== undefined
          ? updates.title.trim().slice(0, 160) || item.title
          : item.title;

      const path = `users/${uid}/items/${item.id}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'items', item.id), {
          title: cleanTitle,
          kind: nextKind,
          scope: updates.scope ?? item.scope,
          isRecurring: updates.isRecurring ?? item.isRecurring,
          targetCount: nextTarget,
          currentCount: nextCurrent,
          completed: nextCompleted,
          sortOrder: item.sortOrder,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user?.uid],
  );

  const deleteItem = useCallback(
    async (itemId: string) => {
      const uid = user?.uid;
      if (!uid) return;
      const path = `users/${uid}/items/${itemId}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'items', itemId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [user?.uid],
  );

  const updateResetDay = useCallback(
    async (dayOfWeek: number) => {
      const uid = user?.uid;
      if (!uid) return;
      const safeDay = Math.max(0, Math.min(6, Math.floor(dayOfWeek)));
      const path = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          resetDayOfWeek: safeDay,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user?.uid],
  );

  const updateTheme = useCallback(
    (nextTheme: ThemeConfig, immediate = false) => {
      const sanitized = sanitizeTheme(nextTheme);
      // Immediate optimistic local update so sliders/pickers feel instant
      setProfile((prev) => (prev ? { ...prev, theme: sanitized } : prev));
      applyThemeCssVariables(sanitized);

      const uid = user?.uid;
      if (!uid) return;

      if (themeSaveTimerRef.current !== null) {
        window.clearTimeout(themeSaveTimerRef.current);
      }

      const persistTheme = async () => {
        const path = `users/${uid}`;
        try {
          await updateDoc(doc(db, 'users', uid), {
            theme: sanitized,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      };

      if (immediate) {
        void persistTheme().catch((err) => setAsyncError(err as Error));
      } else {
        themeSaveTimerRef.current = window.setTimeout(() => {
          void persistTheme().catch((err) => setAsyncError(err as Error));
        }, 1000);
      }
    },
    [user?.uid],
  );

  const triggerManualRollover = useCallback(async () => {
    const uid = user?.uid;
    if (!uid || !profile) return;
    const currentCycleKey = getCurrentCycleKey(profile.resetDayOfWeek);
    lastRolledCycleRef.current = currentCycleKey;
    await executeRolloverBatch(uid, currentCycleKey, items, true);
  }, [user?.uid, profile, items, executeRolloverBatch]);

  const dismissRolloverNotice = useCallback(() => {
    setRolloverNotice(null);
  }, []);

  return {
    authReady,
    user,
    authError,
    authLoading,
    profile,
    profileLoaded,
    items,
    itemsLoaded,
    rolloverNotice,
    dismissRolloverNotice,
    signInWithGoogle,
    signOutUser,
    toggleTask,
    stepGoal,
    createItem,
    updateItemDetails,
    deleteItem,
    updateResetDay,
    updateTheme,
    triggerManualRollover,
  };
}
