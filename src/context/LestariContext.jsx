import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_CHECKUPS,
  INITIAL_CHILDREN,
  INITIAL_MPASI_INGREDIENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SCHEDULE,
  INITIAL_USERS,
  INITIAL_WA_CONFIG,
  INITIAL_WA_MESSAGES,
  formatIndonesianNumber,
  getToddlerInactivityInfo,
  simulateAnthropometryIndices,
} from '../data/mockData';
import {
  isSupabaseConfigured,
  registerUserInSupabase,
  signInWithSupabase,
  signOutFromSupabase,
  signUpWithSupabase,
  updateSupabasePassword,
} from '../lib/supabase';
import {
  CLIENT_ID,
  createRealtimeSyncManager,
  fetchCloudStateSnapshot,
  saveCloudStateSnapshot,
} from '../lib/realtimeSync';
import {
  INITIAL_GOOGLE_SHEETS_CONFIG,
  isValidAppsScriptUrl,
  pushDataToGoogleSheets,
} from '../lib/googleSheetsSync';

const STORAGE_KEY = 'lestari_app_state_v2';
const ADMIN_UNLOCK_KEY = 'lestari_admin_unlocked';
const THEME_STORAGE_KEY = 'lestari_theme_v1';

const LestariContext = createContext(null);

function getNowLabel() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `11 Des 2026, ${hh}:${mm}`;
}

function getTimeHHMM() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function normalizeWaNumber(raw) {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

export function formatWaDisplay(normalized) {
  if (!normalized) return '';
  if (normalized.startsWith('62') && normalized.length >= 11) {
    const body = normalized.slice(2);
    return `+62 ${body.slice(0, 3)}-${body.slice(3, 7)}-${body.slice(7)}`;
  }
  return `+${normalized}`;
}

export function buildWaMeUrl(phone, text) {
  const norm = normalizeWaNumber(phone);
  if (!norm) return '';
  return `https://wa.me/${norm}?text=${encodeURIComponent(text || '')}`;
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function LestariProvider({ children: reactChildren }) {
  const saved = useMemo(() => loadSavedState(), []);

  const [currentUser, setCurrentUser] = useState(saved?.currentUser ?? null);
  const [theme, setTheme] = useState(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      return ['light', 'dark', 'night'].includes(savedTheme) ? savedTheme : 'light';
    } catch {
      return 'light';
    }
  });

  // Terapkan atribut data-theme & class 'dark' pada <html> setiap tema berubah
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (theme === 'dark' || theme === 'night') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Abaikan jika storage tidak tersedia
    }
  }, [theme]);
  const [adminUnlocked, setAdminUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(ADMIN_UNLOCK_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [users, setUsers] = useState(saved?.users ?? INITIAL_USERS);
  const [toddlers, setToddlers] = useState(() => {
    const list = saved?.toddlers ?? INITIAL_CHILDREN;
    // Lengkapi field baru (Lingkar Kepala, Lingkar Perut, Vaksin) pada data lama yang tersimpan di localStorage
    return list.map((item) => {
      const seed = INITIAL_CHILDREN.find((s) => s.id === item.id);
      if (!seed) {
        return {
          ...item,
          lastHeadCircCm: item.lastHeadCircCm ?? null,
          lastWaistCircCm: item.lastWaistCircCm ?? null,
          vaccineStatus: item.vaccineStatus || 'Belum',
          vaccineNotes: item.vaccineNotes || '',
        };
      }
      return {
        ...item,
        lastHeadCircCm: item.lastHeadCircCm ?? seed.lastHeadCircCm ?? null,
        lastWaistCircCm: item.lastWaistCircCm ?? seed.lastWaistCircCm ?? null,
        vaccineStatus: item.vaccineStatus ?? seed.vaccineStatus ?? 'Belum',
        vaccineNotes:
          item.vaccineNotes !== undefined && item.vaccineNotes !== ''
            ? item.vaccineNotes
            : seed.vaccineNotes || '',
      };
    });
  });
  const [checkups, setCheckups] = useState(() => {
    const list = saved?.checkups ?? INITIAL_CHECKUPS;
    return list.map((chk) => {
      const seed = INITIAL_CHECKUPS.find((s) => s.id === chk.id);
      if (!seed) return chk;
      return {
        ...chk,
        headCircCm: chk.headCircCm ?? seed.headCircCm ?? null,
        waistCircCm: chk.waistCircCm ?? seed.waistCircCm ?? null,
        vaccineStatus: chk.vaccineStatus ?? seed.vaccineStatus ?? 'Belum',
        vaccineNotes:
          chk.vaccineNotes !== undefined && chk.vaccineNotes !== ''
            ? chk.vaccineNotes
            : seed.vaccineNotes || '',
      };
    });
  });
  const [schedule, setSchedule] = useState(saved?.schedule ?? INITIAL_SCHEDULE);
  const [mpasiIngredients, setMpasiIngredients] = useState(
    saved?.mpasiIngredients ?? INITIAL_MPASI_INGREDIENTS
  );
  const [waConfig, setWaConfig] = useState(saved?.waConfig ?? INITIAL_WA_CONFIG);
  const [googleSheetsConfig, setGoogleSheetsConfig] = useState(() => {
    const savedCfg = saved?.googleSheetsConfig;
    return {
      ...INITIAL_GOOGLE_SHEETS_CONFIG,
      ...(savedCfg || {}),
      spreadsheetUrl: savedCfg?.spreadsheetUrl || INITIAL_GOOGLE_SHEETS_CONFIG.spreadsheetUrl,
    };
  });
  const [waMessages, setWaMessages] = useState(() => {
    const list = saved?.waMessages ?? INITIAL_WA_MESSAGES;
    // Migrasi ringan bagi pesan lama yang belum punya properti channel
    return list.map((m) => ({
      ...m,
      channel:
        m.channel ||
        (m.type === 'Jadwal Umum' || String(m.recipient || '').toLowerCase().includes('grup')
          ? 'group'
          : 'private'),
    }));
  });
  const [waSentCount, setWaSentCount] = useState(saved?.waSentCount ?? 0);
  const [activityLogs, setActivityLogs] = useState(saved?.activityLogs ?? INITIAL_ACTIVITY_LOGS);
  const [notifications, setNotifications] = useState(saved?.notifications ?? INITIAL_NOTIFICATIONS);

  // State Real-Time Sync antar-tab & antar-device (Supabase Realtime)
  const [realtimeStatus, setRealtimeStatus] = useState(
    isSupabaseConfigured ? 'connecting' : 'local_live'
  );
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [lastSyncToast, setLastSyncToast] = useState('');

  const syncManagerRef = useRef(null);
  const isApplyingRemoteRef = useRef(false);
  const hasHydratedRef = useRef(false);
  const hasLoadedCloudRef = useRef(!isSupabaseConfigured);
  const lastCloudVersionRef = useRef(saved?._updatedAt || 0);
  const hasSheetsHydratedRef = useRef(false);
  const sheetsAutoSyncTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  const triggerSyncToast = (msg) => {
    setLastSyncToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setLastSyncToast(''), 3800);
  };

  // Terapkan pembaruan data dari perangkat / tab lain tanpa mengganggu sesi login user saat ini
  const applyRemoteSharedState = (incoming, meta = {}) => {
    if (!incoming || typeof incoming !== 'object') return false;
    if (incoming._senderId && incoming._senderId === CLIENT_ID) return false;

    const incomingVersion =
      Number(incoming._updatedAt) ||
      (incoming._cloudUpdatedAt ? new Date(incoming._cloudUpdatedAt).getTime() : 0);

    // Abaikan paket lama/duplikat jika sudah memiliki versi yang sama atau lebih baru
    if (!meta.force && incomingVersion && incomingVersion <= lastCloudVersionRef.current) {
      return false;
    }

    if (incomingVersion) {
      lastCloudVersionRef.current = incomingVersion;
    }

    isApplyingRemoteRef.current = true;

    if (Array.isArray(incoming.users)) setUsers(incoming.users);
    if (Array.isArray(incoming.toddlers)) setToddlers(incoming.toddlers);
    if (Array.isArray(incoming.checkups)) setCheckups(incoming.checkups);
    if (incoming.schedule) setSchedule(incoming.schedule);
    if (Array.isArray(incoming.mpasiIngredients)) setMpasiIngredients(incoming.mpasiIngredients);
    if (incoming.waConfig) setWaConfig(incoming.waConfig);
    if (incoming.googleSheetsConfig) setGoogleSheetsConfig(incoming.googleSheetsConfig);
    if (Array.isArray(incoming.waMessages)) setWaMessages(incoming.waMessages);
    if (typeof incoming.waSentCount === 'number') setWaSentCount(incoming.waSentCount);
    if (Array.isArray(incoming.activityLogs)) setActivityLogs(incoming.activityLogs);
    if (Array.isArray(incoming.notifications)) setNotifications(incoming.notifications);

    // Langsung simpan ke localStorage perangkat ini agar tetap tersimpan meski refresh/offline
    try {
      const existing = loadSavedState() || {};
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...existing,
          users: Array.isArray(incoming.users) ? incoming.users : existing.users,
          toddlers: Array.isArray(incoming.toddlers) ? incoming.toddlers : existing.toddlers,
          checkups: Array.isArray(incoming.checkups) ? incoming.checkups : existing.checkups,
          schedule: incoming.schedule || existing.schedule,
          mpasiIngredients: Array.isArray(incoming.mpasiIngredients)
            ? incoming.mpasiIngredients
            : existing.mpasiIngredients,
          waConfig: incoming.waConfig || existing.waConfig,
          googleSheetsConfig: incoming.googleSheetsConfig || existing.googleSheetsConfig,
          waMessages: Array.isArray(incoming.waMessages) ? incoming.waMessages : existing.waMessages,
          waSentCount:
            typeof incoming.waSentCount === 'number' ? incoming.waSentCount : existing.waSentCount,
          activityLogs: Array.isArray(incoming.activityLogs)
            ? incoming.activityLogs
            : existing.activityLogs,
          notifications: Array.isArray(incoming.notifications)
            ? incoming.notifications
            : existing.notifications,
          _lastSenderId: incoming._senderId || 'remote',
          _updatedAt: incomingVersion || Date.now(),
        })
      );
    } catch {
      // Abaikan jika storage penuh
    }

    const timeLabel = getTimeHHMM();
    setLastSyncedAt(timeLabel);
    if (!meta.silent) {
      triggerSyncToast(
        `${meta.summary || 'Data diperbarui otomatis dari perangkat lain'} · ${timeLabel} WIB`
      );
    }
    return true;
  };

  // Inisialisasi Realtime Sync (BroadcastChannel lokal + Supabase Realtime + Auto-Resync HP)
  useEffect(() => {
    let active = true;

    const pullLatestFromCloud = async (summaryLabel = 'Data terbaru dimuat dari Supabase Cloud', options = {}) => {
      if (!isSupabaseConfigured || !active) return;
      const cloudPayload = await fetchCloudStateSnapshot();
      hasLoadedCloudRef.current = true;
      if (active && cloudPayload) {
        applyRemoteSharedState(cloudPayload, {
          summary: cloudPayload._summary || summaryLabel,
          silent: Boolean(options.silent),
          force: Boolean(options.force),
        });
      }
    };

    // 1. Muat snapshot cloud terbaru saat membuka aplikasi
    if (isSupabaseConfigured) {
      pullLatestFromCloud('Data terbaru dimuat dari Supabase Cloud', { force: true });
    }

    // 2. Jalankan Realtime Broadcast + Postgres Changes
    const manager = createRealtimeSyncManager({
      onRemoteState: (payload, meta) => {
        if (!active) return;
        hasLoadedCloudRef.current = true;
        applyRemoteSharedState(payload, meta);
      },
      onDatabaseChange: async (table) => {
        if (!active) return;
        await pullLatestFromCloud(`Perubahan database (${table}) tersinkronisasi`);
      },
      onStatusChange: (status) => {
        if (active) setRealtimeStatus(status);
      },
    });

    syncManagerRef.current = manager;

    // 3. Auto-resync saat HP/browser kembali aktif, fokus, online, + cek berkala tiap 10 detik (anti-tumpang-tindih)
    let isPulling = false;
    const safePull = async (label) => {
      if (isPulling || !active) return;
      isPulling = true;
      try {
        await pullLatestFromCloud(label);
      } finally {
        isPulling = false;
      }
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        safePull('Data tersinkronisasi otomatis dari perangkat lain');
      }
    };
    const handleOnline = () => {
      safePull('Koneksi pulih — data tersinkronisasi');
    };

    let pollTimer = null;
    if (isSupabaseConfigured && typeof window !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityOrFocus);
      window.addEventListener('focus', handleVisibilityOrFocus);
      window.addEventListener('online', handleOnline);
      pollTimer = setInterval(() => {
        if (document.visibilityState === 'visible') {
          safePull('Data baru tersinkronisasi dari perangkat lain');
        }
      }, 10000);
    }

    return () => {
      active = false;
      manager.destroy();
      if (pollTimer) clearInterval(pollTimer);
      if (typeof window !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
        window.removeEventListener('focus', handleVisibilityOrFocus);
        window.removeEventListener('online', handleOnline);
      }
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Simpan sesi login lokal (currentUser khusus perangkat ini)
  useEffect(() => {
    try {
      const existing = loadSavedState() || {};
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...existing,
          currentUser,
        })
      );
    } catch {
      // Abaikan jika storage penuh
    }
  }, [currentUser]);

  // Simpan & siarkan perubahan data bersama ke tab lain dan perangkat lain secara real-time
  useEffect(() => {
    const nowStamp = Date.now();
    const sharedPayload = {
      users,
      toddlers,
      checkups,
      schedule,
      mpasiIngredients,
      waConfig,
      googleSheetsConfig,
      waMessages,
      waSentCount,
      activityLogs,
      notifications,
      _senderId: CLIENT_ID,
      _updatedAt: nowStamp,
    };

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...sharedPayload,
          currentUser,
          _lastSenderId: CLIENT_ID,
        })
      );
    } catch {
      // Abaikan jika storage penuh
    }

    // Lewati siaran pada render pertama (mount) atau ketika sedang menerapkan data dari remote
    if (!hasHydratedRef.current) {
      hasHydratedRef.current = true;
      return;
    }

    if (isApplyingRemoteRef.current) {
      isApplyingRemoteRef.current = false;
      return;
    }

    // Jangan menimpa cloud dengan state kosong sebelum snapshot awal cloud selesai dimuat
    if (isSupabaseConfigured && !hasLoadedCloudRef.current) {
      return;
    }

    lastCloudVersionRef.current = nowStamp;
    const latestActivity = activityLogs?.[0]?.activity || 'Pembaruan data LESTARI';
    syncManagerRef.current?.publishState(sharedPayload, latestActivity);
    setLastSyncedAt(getTimeHHMM());

    if (isSupabaseConfigured) {
      saveCloudStateSnapshot(sharedPayload, latestActivity);
    }
  }, [
    users,
    toddlers,
    checkups,
    schedule,
    mpasiIngredients,
    waConfig,
    googleSheetsConfig,
    waMessages,
    waSentCount,
    activityLogs,
    notifications,
  ]);

  const syncToGoogleSheetsNow = async (overrideWebhookUrl) => {
    const targetUrl =
      overrideWebhookUrl !== undefined ? overrideWebhookUrl : googleSheetsConfig.webhookUrl;

    if (!isValidAppsScriptUrl(targetUrl)) {
      const errMsg =
        'Tempel URL Web App Google Apps Script (/exec) yang valid terlebih dahulu untuk sinkronisasi otomatis.';
      setGoogleSheetsConfig((prev) => ({
        ...prev,
        lastSyncStatus: 'error',
        lastSyncMessage: errMsg,
      }));
      return { ok: false, error: errMsg };
    }

    setGoogleSheetsConfig((prev) => ({
      ...prev,
      lastSyncStatus: 'syncing',
      lastSyncMessage: 'Mengirim Data Balita & Riwayat Pemeriksaan ke Google Sheets...',
    }));

    const res = await pushDataToGoogleSheets({
      webhookUrl: targetUrl,
      toddlers,
      checkups,
    });

    const timeLabel = `${getTimeHHMM()} WIB`;
    if (res.ok) {
      const okMsg = `${res.toddlersCount} data balita & ${res.checkupsCount} riwayat pemeriksaan tersinkron rapi ke Google Sheets (${timeLabel}).`;
      setGoogleSheetsConfig((prev) => ({
        ...prev,
        lastSyncAt: timeLabel,
        lastSyncStatus: 'synced',
        lastSyncMessage: okMsg,
      }));
      triggerSyncToast(`Google Sheets otomatis diperbarui · ${timeLabel}`);
      appendLog('Sinkronisasi Google Sheets', okMsg);
      return { ok: true, message: okMsg };
    }

    setGoogleSheetsConfig((prev) => ({
      ...prev,
      lastSyncStatus: 'error',
      lastSyncMessage: res.error,
    }));
    return res;
  };

  const updateGoogleSheetsConfig = (updates) => {
    setGoogleSheetsConfig((prev) => ({ ...prev, ...updates }));
    appendLog('Konfigurasi Google Sheets', 'Memperbarui URL & pengaturan sinkronisasi otomatis Google Sheets');
  };

  // Otomatis sinkronkan ke Google Sheets setiap kali data balita atau pemeriksaan berubah
  useEffect(() => {
    if (!hasSheetsHydratedRef.current) {
      hasSheetsHydratedRef.current = true;
      return;
    }
    if (isApplyingRemoteRef.current) return;
    if (!googleSheetsConfig.autoSyncEnabled || !isValidAppsScriptUrl(googleSheetsConfig.webhookUrl)) {
      return;
    }

    if (sheetsAutoSyncTimerRef.current) {
      clearTimeout(sheetsAutoSyncTimerRef.current);
    }

    sheetsAutoSyncTimerRef.current = setTimeout(() => {
      syncToGoogleSheetsNow(googleSheetsConfig.webhookUrl);
    }, 900);

    return () => {
      if (sheetsAutoSyncTimerRef.current) {
        clearTimeout(sheetsAutoSyncTimerRef.current);
      }
    };
  }, [toddlers, checkups]);

  const appendLog = (activity, description, actorName) => {
    const entry = {
      id: `log-${Date.now()}`,
      time: getNowLabel(),
      user: actorName || currentUser?.name || 'Sistem LESTARI',
      activity,
      description,
    };
    setActivityLogs((prev) => [entry, ...prev]);
  };

  const login = async ({ email, password, roleTab }) => {
    const normalizedEmail = (email || '').trim().toLowerCase();
    let activeUsers = users;
    let matchedLocal = activeUsers.find((u) => u.email.toLowerCase() === normalizedEmail);

    // 1. Jika Supabase dikonfigurasi, coba autentikasi Supabase Auth terlebih dahulu
    if (isSupabaseConfigured) {
      const { user, error } = await signInWithSupabase(normalizedEmail, password);

      if (!error && user) {
        if (matchedLocal && matchedLocal.status !== 'Aktif') {
          signOutFromSupabase().catch(() => {});
          return { ok: false, error: 'Akun ini sedang dinonaktifkan oleh Bidan / Administrator.' };
        }
        const matchedProfile = matchedLocal || {
          id: user.id,
          name: user.user_metadata?.full_name || normalizedEmail.split('@')[0],
          email: user.email,
          role: roleTab === 'petugas' ? 'bidan' : roleTab,
          roleGroup: roleTab,
          roleLabel:
            roleTab === 'admin' ? 'Administrator' : roleTab === 'ibu' ? 'Ibu Balita' : 'Bidan',
          status: 'Aktif',
          childId: roleTab === 'ibu' ? toddlers[0]?.id : undefined,
        };
        setCurrentUser(matchedProfile);
        appendLog('Login Supabase', `Masuk sebagai ${matchedProfile.roleLabel}`, matchedProfile.name);

        // Tarik snapshot cloud terbaru secara non-blocking di latar belakang agar login terasa instan
        fetchCloudStateSnapshot()
          .then((cloudSnap) => {
            if (cloudSnap) {
              applyRemoteSharedState(cloudSnap, {
                summary: 'Data terbaru dimuat dari Supabase Cloud',
                silent: true,
              });
            }
          })
          .catch(() => {});

        return { ok: true, user: matchedProfile };
      }

      // Jika belum ada di memori lokal device ini, coba tarik snapshot cloud maksimal 2,5 detik
      if (!matchedLocal) {
        try {
          const freshCloud = await Promise.race([
            fetchCloudStateSnapshot(),
            new Promise((resolve) => setTimeout(() => resolve(null), 2500)),
          ]);
          if (freshCloud) {
            applyRemoteSharedState(freshCloud, {
              summary: 'Sinkronisasi akun dari Supabase Cloud',
              silent: true,
            });
            if (Array.isArray(freshCloud.users)) {
              activeUsers = freshCloud.users;
              matchedLocal = activeUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
            }
          }
        } catch {
          // lanjutkan tanpa memblokir login
        }
      }

      // Jika akun terdaftar di direktori pengguna LESTARI (dibuat Admin/Bidan di device lain)
      if (matchedLocal) {
        if (roleTab && matchedLocal.roleGroup !== roleTab) {
          const roleName =
            matchedLocal.roleGroup === 'petugas'
              ? 'Bidan / Kader'
              : matchedLocal.roleGroup === 'ibu'
              ? 'Ibu Balita'
              : 'Administrator';
          return {
            ok: false,
            error: `Akun ini terdaftar sebagai ${roleName}. Silakan masuk melalui tab peran yang sesuai.`,
          };
        }
        if (matchedLocal.status !== 'Aktif') {
          return { ok: false, error: 'Akun ini sedang dinonaktifkan oleh Bidan / Administrator.' };
        }
        const expectedPassword = matchedLocal.password || 'lestari2026';
        if (password === expectedPassword) {
          // Coba sinkronisasi otomatis ke Supabase Auth di latar belakang (non-blocking)
          signUpWithSupabase(normalizedEmail, password, {
            full_name: matchedLocal.name,
            role: matchedLocal.role,
          }).catch(() => {});

          setCurrentUser(matchedLocal);
          appendLog(
            'Login Sistem',
            `Masuk ke panel ${matchedLocal.roleLabel} (${matchedLocal.email})`,
            matchedLocal.name
          );
          return { ok: true, user: matchedLocal };
        }
        return {
          ok: false,
          error: 'Kata sandi salah. Periksa kembali atau minta Reset Sandi kepada Bidan / Administrator.',
        };
      }

      const rawMsg = String(error?.message || '');
      if (rawMsg.toLowerCase().includes('email not confirmed')) {
        return {
          ok: false,
          error:
            'Email belum dikonfirmasi di Supabase. Buka Supabase → Authentication → Users lalu aktifkan / centang Auto Confirm User.',
        };
      }
      return {
        ok: false,
        error:
          'Email atau kata sandi salah. Pastikan akun sudah dibuat di Supabase Authentication (centang Auto Confirm User) atau dibuat melalui menu Kelola Pengguna & sinkronisasi cloud aktif.',
      };
    }

    // 2. Mode Simulasi lokal (saat Supabase belum diisi di .env)
    if (!matchedLocal) {
      return {
        ok: false,
        error: 'Email atau username belum terdaftar. Minta Bidan / Administrator membuatkan akun terlebih dahulu.',
      };
    }

    if (roleTab && matchedLocal.roleGroup !== roleTab) {
      const roleName =
        matchedLocal.roleGroup === 'petugas'
          ? 'Bidan / Kader'
          : matchedLocal.roleGroup === 'ibu'
          ? 'Ibu Balita'
          : 'Administrator';
      return {
        ok: false,
        error: `Akun ini terdaftar sebagai ${roleName}. Silakan masuk melalui tab peran yang sesuai.`,
      };
    }

    if (matchedLocal.status !== 'Aktif') {
      return { ok: false, error: 'Akun ini sedang dinonaktifkan oleh Bidan / Administrator.' };
    }

    const expectedPassword = matchedLocal.password || 'lestari2026';
    if (password !== expectedPassword) {
      return {
        ok: false,
        error: 'Kata sandi salah. Periksa kembali atau minta Reset Sandi kepada Bidan / Administrator.',
      };
    }

    setCurrentUser(matchedLocal);
    appendLog('Login Sistem', `Masuk ke panel ${matchedLocal.roleLabel} (${matchedLocal.email})`, matchedLocal.name);
    return { ok: true, user: matchedLocal };
  };

  const unlockAdminAccess = () => {
    setAdminUnlocked(true);
    try {
      sessionStorage.setItem(ADMIN_UNLOCK_KEY, 'true');
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
  };

  const lockAdminAccess = () => {
    setAdminUnlocked(false);
    try {
      sessionStorage.removeItem(ADMIN_UNLOCK_KEY);
    } catch {
      // Abaikan
    }
  };

  const logout = async () => {
    if (isSupabaseConfigured) {
      await signOutFromSupabase();
    }
    if (currentUser) {
      appendLog('Keluar Sistem', `Logout dari panel ${currentUser.roleLabel}`, currentUser.name);
    }
    setCurrentUser(null);
    lockAdminAccess();
  };

  const addToddler = (payload) => {
    const maxNum = toddlers.reduce((max, item) => {
      const match = String(item.id || '').match(/(\d+)$/);
      return match ? Math.max(max, parseInt(match[1], 10)) : max;
    }, 0);
    const nextNum = maxNum + 1;
    const newId = `LST-${String(nextNum).padStart(4, '0')}`;
    const initials = payload.name
      .split(' ')
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const birth = payload.birthDate ? new Date(payload.birthDate) : new Date();
    const months = Math.max(
      0,
      Math.round((Date.now() - birth.getTime()) / (1000 * 60 * 60 * 24 * 30.4))
    );

    const formattedDate = birth.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const newChild = {
      id: newId,
      name: payload.name,
      initials,
      nik: payload.nik || '-',
      birthDate: payload.birthDate || '2025-05-01',
      birthDateLabel: formattedDate,
      ageMonths: months,
      gender: payload.gender || 'Perempuan',
      motherName: payload.motherName,
      motherWa: payload.motherWa || '+62 812-0000-0000',
      address: payload.address || 'Desa Ngadijayan, Kec. Kartasura',
      kmsToken: payload.kmsToken || `KMS-NGD-${String(nextNum).padStart(3, '0')}`,
      nfcUid: payload.nfcUid || '',
      kmsActive: true,
      photo: null,
      status: 'Normal',
      birthWeightKg: 3.1,
      birthLengthCm: 49.0,
      lastWeightKg: null,
      lastHeightCm: null,
      lastHeadCircCm: null,
      lastWaistCircCm: null,
      vaccineStatus: payload.vaccineStatus || 'Belum',
      vaccineNotes: payload.vaccineNotes || '',
      prevWeightKg: null,
      prevHeightCm: null,
      lastMeasuredDate: 'Belum diperiksa',
      lastValidatedBy: '-',
      history: [],
      notes: [],
    };

    setToddlers((prev) => [newChild, ...prev]);
    appendLog('Tambah Data Balita', `Mendaftarkan ${newChild.name} (${newChild.id}) dengan token ${newChild.kmsToken}`);
    return newChild;
  };

  const updateToddler = (id, updates) => {
    setToddlers((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
    appendLog('Edit Data Balita', `Memperbarui profil balita ${id}`);
  };

  const toggleToddlerActive = (childId) => {
    const target = toddlers.find((c) => c.id === childId);
    if (!target) return { ok: false, error: 'Data balita tidak ditemukan.' };
    const currentlyActive = target.isActive !== false && target.kmsActive !== false;
    const nextActive = !currentlyActive;

    setToddlers((prev) =>
      prev.map((c) =>
        c.id === childId
          ? { ...c, isActive: nextActive, kmsActive: nextActive }
          : c
      )
    );
    appendLog(
      nextActive ? 'Aktifkan Anggota Balita' : 'Nonaktifkan Anggota Balita',
      `${target.name} (${target.id}) diubah menjadi ${nextActive ? 'Aktif' : 'Tidak Aktif'}`
    );
    return { ok: true, isActive: nextActive };
  };

  const deleteInactiveToddler = (childId, reason = '') => {
    const target = toddlers.find((c) => c.id === childId);
    if (!target) return { ok: false, error: 'Data balita tidak ditemukan.' };

    const inactivity = getToddlerInactivityInfo(target);
    if (!inactivity.canDelete) {
      return {
        ok: false,
        error:
          'Balita ini masih berstatus Aktif. Tandai "Nonaktifkan" terlebih dahulu jika sudah pindah domisili atau tidak aktif lama.',
      };
    }

    setToddlers((prev) => prev.filter((c) => c.id !== childId));
    setCheckups((prev) => prev.filter((chk) => chk.childId !== childId));
    appendLog(
      'Hapus Anggota Balita Tidak Aktif',
      `Menghapus ${target.name} (${target.id}) — Alasan: ${reason.trim() || inactivity.reason || 'Sudah tidak aktif lama'}`
    );
    return { ok: true, deletedName: target.name };
  };

  const addOfficerNote = (childId, noteText) => {
    if (!noteText.trim()) return;
    const noteObj = {
      id: `note-${Date.now()}`,
      text: noteText.trim(),
      author: currentUser?.name || 'Bidan Rina Kusuma',
      date: '11 Desember 2026',
    };
    setToddlers((prev) =>
      prev.map((c) => (c.id === childId ? { ...c, notes: [noteObj, ...c.notes] } : c))
    );
    appendLog('Catatan Petugas', `Menambahkan catatan pemantauan untuk ${childId}`);
  };

  const submitMeasurement = ({
    childId,
    weightKg,
    heightCm,
    headCircCm = null,
    waistCircCm = null,
    vaccineStatus,
    vaccineNotes = '',
    source = 'IoT Posyandu',
    isPreScreening = false,
    autoValidate = false,
    note = '',
  }) => {
    const child = toddlers.find((c) => c.id === childId);
    if (!child) return null;

    const zScore = simulateAnthropometryIndices(weightKg, heightCm, child.ageMonths);
    const status = autoValidate
      ? 'Sudah Divalidasi'
      : isPreScreening
      ? 'Perlu Validasi Posyandu'
      : 'Menunggu Validasi';

    const resolvedVaccineStatus = vaccineStatus || child.vaccineStatus || 'Belum';

    const newCheckup = {
      id: `CHK-${Date.now()}`,
      childId: child.id,
      childName: child.name,
      motherName: child.motherName,
      motherWa: child.motherWa,
      date: '11 Desember 2026',
      weightKg,
      heightCm,
      headCircCm,
      waistCircCm,
      vaccineStatus: resolvedVaccineStatus,
      vaccineNotes: vaccineNotes || child.vaccineNotes || '',
      source,
      isPreScreening,
      status,
      zScore,
      examiner: currentUser?.name || (isPreScreening ? `Ibu ${child.motherName} (Mandiri)` : 'Bidan Rina Kusuma'),
      note: note || (isPreScreening ? 'Hasil Pre-Screening Mandiri — Perlu Validasi Posyandu.' : ''),
    };

    setCheckups((prev) => [newCheckup, ...prev]);

    if (autoValidate) {
      applyValidatedMeasurementToChild(newCheckup, note || 'Hasil tervalidasi oleh petugas Posyandu.');
    } else {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          tone: isPreScreening ? 'info' : 'warning',
          icon: isPreScreening ? 'camera' : 'alert-triangle',
          title: isPreScreening ? 'Web-CV Pre-Screening Baru' : 'Pemeriksaan Baru Menunggu Validasi',
          desc: `${child.name} (${child.id}): ${weightKg ? `${formatIndonesianNumber(weightKg)} kg / ` : ''}${formatIndonesianNumber(heightCm)} cm (${source}).`,
        },
        ...prev,
      ]);
      appendLog(
        isPreScreening ? 'Web-CV Pre-Screening' : 'Simpan Pengukuran',
        `${child.name} (${child.id}) via ${source} — status ${status}`
      );
    }

    return newCheckup;
  };

  const applyValidatedMeasurementToChild = (checkup, officerNote) => {
    const overallStatus =
      checkup.zScore.bbU.tone === 'danger' || checkup.zScore.tbU.tone === 'danger'
        ? 'Perlu Tindak Lanjut'
        : checkup.zScore.bbU.tone === 'warning' || checkup.zScore.tbU.tone === 'warning'
        ? 'Perlu Pemantauan'
        : 'Normal';

    setToddlers((prev) =>
      prev.map((c) => {
        if (c.id !== checkup.childId) return c;
        const updatedWeight = checkup.weightKg ?? c.lastWeightKg;
        const updatedHeight = checkup.heightCm ?? c.lastHeightCm;
        const updatedHeadCirc = checkup.headCircCm ?? c.lastHeadCircCm;
        const updatedWaistCirc = checkup.waistCircCm ?? c.lastWaistCircCm;
        const updatedVaccineStatus = checkup.vaccineStatus || c.vaccineStatus || 'Belum';
        const updatedVaccineNotes =
          checkup.vaccineNotes !== undefined && checkup.vaccineNotes !== ''
            ? checkup.vaccineNotes
            : c.vaccineNotes || '';

        const newHistoryEntry = {
          month: 'Des',
          date: checkup.date,
          weight: updatedWeight,
          height: updatedHeight,
          headCirc: updatedHeadCirc,
          waistCirc: updatedWaistCirc,
          vaccineStatus: updatedVaccineStatus,
          examiner: currentUser?.name || 'Bidan Rina Kusuma',
          status: overallStatus,
        };
        const updatedNotes = officerNote
          ? [
              {
                id: `note-${Date.now()}`,
                text: officerNote,
                author: currentUser?.name || 'Bidan Rina Kusuma',
                date: checkup.date,
              },
              ...c.notes,
            ]
          : c.notes;

        return {
          ...c,
          status: overallStatus,
          prevWeightKg: c.lastWeightKg,
          prevHeightCm: c.lastHeightCm,
          lastWeightKg: updatedWeight,
          lastHeightCm: updatedHeight,
          lastHeadCircCm: updatedHeadCirc,
          lastWaistCircCm: updatedWaistCirc,
          vaccineStatus: updatedVaccineStatus,
          vaccineNotes: updatedVaccineNotes,
          lastMeasuredDate: checkup.date,
          lastValidatedBy: currentUser?.name || 'Bidan Rina Kusuma',
          history: [...c.history.filter((h) => h.month !== 'Des'), newHistoryEntry],
          notes: updatedNotes,
        };
      })
    );

    // Tambahkan pesan WhatsApp pribadi simulasi (hanya WA pribadi terverifikasi, bukan grup)
    const waEntry = {
      id: `wa-${Date.now()}`,
      channel: 'private',
      childId: checkup.childId,
      sender: 'bot',
      time: getTimeHHMM(),
      recipient: `Ibu ${checkup.motherName}`,
      phone: checkup.motherWa,
      type: 'Detail Anak · WA Pribadi',
      status: 'Terkirim ke WA Pribadi',
      intro: "Assalamu'alaikum, Ibu. Hasil pemeriksaan pertumbuhan anak Ibu telah divalidasi oleh Posyandu Lestari.",
      details: [
        `Nama Anak: ${checkup.childName}`,
        `Tanggal Pemeriksaan: ${checkup.date}`,
        `Berat Badan: ${checkup.weightKg ? `${formatIndonesianNumber(checkup.weightKg)} kg` : 'Sesuai pemeriksaan terakhir'}`,
        `Tinggi Badan: ${formatIndonesianNumber(checkup.heightCm)} cm`,
        ...(checkup.headCircCm ? [`Lingkar Kepala: ${formatIndonesianNumber(checkup.headCircCm)} cm`] : []),
        ...(checkup.waistCircCm ? [`Lingkar Perut: ${formatIndonesianNumber(checkup.waistCircCm)} cm`] : []),
        `Status Vaksinasi: ${checkup.vaccineStatus === 'Sudah' ? 'Sudah Vaksin' : 'Belum Vaksin'}`,
      ],
      outro:
        officerNote ||
        'Silakan buka dashboard LESTARI untuk melihat riwayat pertumbuhan dan catatan petugas.',
    };

    setWaMessages((prev) => [...prev, waEntry]);
    setWaSentCount((prev) => prev + 1);
    appendLog(
      'Validasi Pemeriksaan',
      `Validasi data ${checkup.childId} (${checkup.childName}) & kirim notifikasi WhatsApp pribadi (Simulasi)`
    );
  };

  const validateCheckup = (checkupId, officerNote = '') => {
    const target = checkups.find((c) => c.id === checkupId);
    if (!target) return;
    const updated = { ...target, status: 'Sudah Divalidasi', note: officerNote || target.note };
    setCheckups((prev) => prev.map((c) => (c.id === checkupId ? updated : c)));
    applyValidatedMeasurementToChild(updated, officerNote);
  };

  const updateCheckupAction = (checkupId, newStatus, details = {}) => {
    const target = checkups.find((c) => c.id === checkupId);
    if (!target) return;
    const child = toddlers.find((c) => c.id === target.childId);
    const weightKg = details.weightKg !== undefined ? details.weightKg : target.weightKg;
    const heightCm = details.heightCm !== undefined ? details.heightCm : target.heightCm;
    const zScore =
      details.weightKg !== undefined || details.heightCm !== undefined
        ? simulateAnthropometryIndices(weightKg, heightCm, child?.ageMonths || 18)
        : target.zScore;

    setCheckups((prev) =>
      prev.map((c) =>
        c.id === checkupId
          ? {
              ...c,
              status: newStatus,
              weightKg,
              heightCm,
              headCircCm: details.headCircCm !== undefined ? details.headCircCm : c.headCircCm,
              waistCircCm: details.waistCircCm !== undefined ? details.waistCircCm : c.waistCircCm,
              vaccineStatus: details.vaccineStatus !== undefined ? details.vaccineStatus : c.vaccineStatus,
              vaccineNotes: details.vaccineNotes !== undefined ? details.vaccineNotes : c.vaccineNotes,
              zScore,
              note: details.reason ? `${details.reason}` : c.note,
            }
          : c
      )
    );
    appendLog(
      `Tindakan Validasi: ${newStatus}`,
      `${target.childId} (${target.childName})${details.reason ? ` — Alasan: ${details.reason}` : ''}`
    );
  };

  const verifyMotherWhatsApp = (rawPhone) => {
    const normalized = normalizeWaNumber(rawPhone);
    if (!normalized || normalized.length < 10) {
      return {
        validFormat: false,
        normalized: '',
        formatted: '',
        isRegistered: false,
        matchedChild: null,
        motherName: '',
        error: 'Masukkan nomor WhatsApp aktif minimal 10 digit (contoh: 081329014410 atau +62 813-2901-4410).',
      };
    }

    const formatted = formatWaDisplay(normalized);
    // Cocokkan nomor WA ke data orang tua balita terdaftar
    const matchedByWa = toddlers.find((t) => normalizeWaNumber(t.motherWa) === normalized);

    if (matchedByWa) {
      return {
        validFormat: true,
        normalized,
        formatted,
        isRegistered: true,
        matchedChild: matchedByWa,
        motherName: `Ibu ${matchedByWa.motherName}`,
        error: '',
      };
    }

    return {
      validFormat: true,
      normalized,
      formatted,
      isRegistered: false,
      matchedChild: null,
      motherName: 'Orang Tua / Pengunjung',
      error: '',
    };
  };

  const sendMotherChatMessage = (textOrPayload, optionalPhone = '') => {
    const rawText = typeof textOrPayload === 'string' ? textOrPayload : textOrPayload?.text || '';
    const rawPhone =
      typeof textOrPayload === 'string'
        ? optionalPhone
        : textOrPayload?.phoneWa || optionalPhone || '';
    const trimmed = rawText.trim();
    if (!trimmed) return { ok: false, error: 'Pesan tidak boleh kosong.' };

    const verification = verifyMotherWhatsApp(rawPhone);
    if (!verification.validFormat) {
      return { ok: false, error: verification.error };
    }

    const nowTime = getTimeHHMM();
    const lower = trimmed.toLowerCase();

    const isPrivateChildIntent =
      lower.includes('hasil') ||
      lower.includes('detail') ||
      lower.includes('anak') ||
      lower.includes('berat') ||
      lower.includes('tinggi') ||
      lower.includes('lingkar') ||
      lower.includes('kepala') ||
      lower.includes('perut') ||
      lower.includes('vaksin') ||
      lower.includes('imunisasi') ||
      lower.includes('status') ||
      lower.includes('riwayat');

    const isPublicInfoIntent =
      !isPrivateChildIntent &&
      (lower.includes('jadwal') ||
        lower.includes('kapan') ||
        lower.includes('lokasi') ||
        lower.includes('mpasi') ||
        lower.includes('makan') ||
        lower.includes('edukasi') ||
        lower.includes('tips') ||
        lower.includes('info') ||
        lower.includes('pengumuman') ||
        lower.includes('posyandu') ||
        lower.includes('grup'));

    const isContactOfficerIntent =
      lower.includes('petugas') || lower.includes('bidan') || lower.includes('kader');

    const userMsg = {
      id: `wa-u-${Date.now()}`,
      channel: 'private',
      sender: 'user',
      time: nowTime,
      recipient: 'LESTARI Bot',
      senderName: verification.motherName,
      phone: verification.formatted,
      type: 'Pertanyaan Ibu',
      status: 'Diterima',
      text: trimmed,
    };

    // 1) INFO PUBLIK -> OTOMATIS MASUK KE GRUP WA POSYANDU
    if (isPublicInfoIntent) {
      let publicAnnouncement = `Info Publik Posyandu Lestari: Pelayanan Posyandu Desa Ngadijayan dilaksanakan pada ${schedule.dateLabel} pukul ${schedule.timeRange} di ${schedule.location}.`;
      let publicTopic = 'Info Publik · Umum';

      if (lower.includes('jadwal') || lower.includes('kapan') || lower.includes('lokasi')) {
        publicTopic = 'Info Publik · Jadwal';
        publicAnnouncement = `Jadwal Posyandu Lestari Berikutnya: ${schedule.dateLabel} pukul ${schedule.timeRange} di ${schedule.location}. Mohon membawa Kartu KMS Pintar saat datang.`;
      } else if (lower.includes('mpasi') || lower.includes('makan') || lower.includes('edukasi') || lower.includes('tips')) {
        publicTopic = 'Info Publik · Edukasi MPASI';
        publicAnnouncement =
          'Info Edukasi Gizi & MPASI Posyandu Lestari: Manfaatkan bahan lokal Pasar Kartasura (telur, ikan lele, tempe, hati ayam, bayam) untuk porsi MPASI kaya protein hewani. Hitung anggaran harian di menu Kalkulator MPASI LESTARI.';
      }

      const groupMsg = {
        id: `wa-grp-${Date.now() + 1}`,
        channel: 'group',
        sender: 'bot',
        time: nowTime,
        recipient: waConfig.groupName,
        phone: 'Grup WA Publik',
        type: publicTopic,
        status: 'Otomatis ke Grup WA',
        text: publicAnnouncement,
      };

      const privateNotice = {
        id: `wa-b-${Date.now() + 2}`,
        channel: 'private',
        sender: 'bot',
        time: nowTime,
        recipient: verification.motherName,
        phone: verification.formatted,
        type: 'Rute Otomatis · Info Publik',
        status: 'Diteruskan ke Grup WA',
        text: `Karena pertanyaan ini termasuk informasi publik, jawaban resmi telah otomatis dikirimkan ke "${waConfig.groupName}" agar dapat dibaca seluruh warga Posyandu.`,
      };

      setWaMessages((prev) => [...prev, userMsg, privateNotice, groupMsg]);
      setWaSentCount((prev) => prev + 1);
      appendLog(
        'Chatbot WA · Auto Grup Publik',
        `Info publik otomatis dikirim ke ${waConfig.groupName} (dipicu dari ${verification.formatted})`
      );
      return {
        ok: true,
        routedTo: 'group',
        message: `Info publik otomatis dikirim ke ${waConfig.groupName}.`,
      };
    }

    // 2) DETAIL ANAK -> WAJIB WA PRIBADI TERVERIFIKASI (TIDAK PERNAH MASUK GRUP)
    if (isPrivateChildIntent) {
      if (!verification.isRegistered || !verification.matchedChild) {
        const denyMsg = {
          id: `wa-b-${Date.now() + 1}`,
          channel: 'private',
          sender: 'bot',
          time: nowTime,
          recipient: verification.formatted,
          phone: verification.formatted,
          type: 'Verifikasi Privasi WA',
          status: 'Perlu Verifikasi',
          text: `Maaf, nomor WhatsApp ${verification.formatted} belum terdaftar pada data orang tua Posyandu Lestari. Demi privasi, detail pemeriksaan anak hanya dikirim ke nomor WA pribadi orang tua yang terdaftar di Bidan/Kader. Untuk jadwal & info umum, silakan lihat tab Grup WA Publik.`,
        };
        setWaMessages((prev) => [...prev, userMsg, denyMsg]);
        return {
          ok: true,
          routedTo: 'private',
          isRegistered: false,
          message: 'Nomor WA belum terdaftar untuk akses detail anak pribadi.',
        };
      }

      const child = verification.matchedChild;
      const privateChildMsg = {
        id: `wa-b-${Date.now() + 1}`,
        channel: 'private',
        childId: child.id,
        sender: 'bot',
        time: nowTime,
        recipient: `Ibu ${child.motherName}`,
        phone: verification.formatted,
        type: 'Detail Anak · WA Pribadi',
        status: 'Terkirim ke WA Pribadi',
        intro: `Halo Ibu ${child.motherName}, berikut detail pertumbuhan tervalidasi anak Ibu (dikirim khusus ke WA pribadi ${verification.formatted}):`,
        details: [
          `Nama Anak: ${child.name} (${child.id})`,
          `Tanggal Pemeriksaan: ${child.lastMeasuredDate}`,
          `Berat Badan: ${child.lastWeightKg ? `${formatIndonesianNumber(child.lastWeightKg)} kg` : 'Belum diukur'}`,
          `Tinggi Badan: ${child.lastHeightCm ? `${formatIndonesianNumber(child.lastHeightCm)} cm` : 'Belum diukur'}`,
          `Lingkar Kepala: ${child.lastHeadCircCm ? `${formatIndonesianNumber(child.lastHeadCircCm)} cm` : 'Belum diukur'}`,
          `Lingkar Perut: ${child.lastWaistCircCm ? `${formatIndonesianNumber(child.lastWaistCircCm)} cm` : 'Belum diukur'}`,
          `Status Vaksinasi: ${child.vaccineStatus === 'Sudah' ? 'Sudah Vaksin' : 'Belum Vaksin'}${child.vaccineNotes ? ` (${child.vaccineNotes})` : ''}`,
          `Status Pemantauan: ${child.status}`,
        ],
        outro:
          child.notes?.[0]?.text ||
          'Data kesehatan pribadi ini hanya dikirim ke WA pribadi Ibu dan tidak pernah dibagikan ke grup.',
      };

      setWaMessages((prev) => [...prev, userMsg, privateChildMsg]);
      setWaSentCount((prev) => prev + 1);
      appendLog(
        'Chatbot WA · Detail Anak Pribadi',
        `Detail ${child.name} (${child.id}) dikirim khusus ke WA pribadi ${verification.formatted}`
      );
      return {
        ok: true,
        routedTo: 'private',
        isRegistered: true,
        message: `Detail anak ${child.name} dikirim khusus ke WA Pribadi (${verification.formatted}).`,
      };
    }

    // 3) HUBUNGI PETUGAS / DEFAULT -> WA PRIBADI
    const botReplyText = isContactOfficerIntent
      ? `Permintaan konsultasi pribadi dari ${verification.formatted} telah diteruskan ke Bidan Rina Kusuma (Posyandu Lestari Ngadijayan). Untuk konsultasi langsung, hubungi ${waConfig.botPhone}.`
      : `Halo! Nomor WA Anda (${verification.formatted}) aktif. Ketik "hasil anak" untuk detail pertumbuhan via WA Pribadi, atau ketik "jadwal" / "edukasi MPASI" agar info publik otomatis dikirim ke Grup WA Posyandu.`;

    const botMsg = {
      id: `wa-b-${Date.now() + 1}`,
      channel: 'private',
      sender: 'bot',
      time: nowTime,
      recipient: verification.motherName,
      phone: verification.formatted,
      type: 'Balasan Bot · WA Pribadi',
      status: 'Terkirim ke WA Pribadi',
      text: botReplyText,
    };

    setWaMessages((prev) => [...prev, userMsg, botMsg]);
    return {
      ok: true,
      routedTo: 'private',
      message: `Balasan dikirim ke WA Pribadi (${verification.formatted}).`,
    };
  };

  const broadcastWhatsAppSimulation = (type, customText) => {
    const isPersonal = type === 'personal';
    const msg = {
      id: `wa-bc-${Date.now()}`,
      channel: isPersonal ? 'private' : 'group',
      sender: 'bot',
      time: getTimeHHMM(),
      recipient: isPersonal ? '24 Orang Tua Belum Hadir (WA Pribadi)' : waConfig.groupName,
      phone: isPersonal ? 'WA Pribadi Terverifikasi (24 nomor)' : 'Grup WA Publik',
      type: isPersonal ? 'Pengingat Pribadi' : 'Info Publik · Grup WA',
      status: isPersonal ? 'Terkirim ke WA Pribadi' : 'Otomatis ke Grup WA',
      text:
        customText ||
        (isPersonal
          ? `Pengingat pribadi: Mohon kehadiran Ibu & buah hati pada Posyandu tanggal ${schedule.dateLabel} pukul ${schedule.shortTime}.`
          : `Pengumuman Jadwal Posyandu Lestari: ${schedule.dateLabel}, ${schedule.timeRange} di ${schedule.location}.`),
    };
    setWaMessages((prev) => [...prev, msg]);
    setWaSentCount((prev) => prev + (isPersonal ? 24 : 1));
    appendLog(
      isPersonal ? 'Kirim Pengingat WA Pribadi' : 'Kirim Info Publik ke Grup WA',
      `${msg.recipient} (Mode Simulasi)`
    );
  };

  const updateWaConfig = (updates) => {
    setWaConfig((prev) => ({ ...prev, ...updates }));
    appendLog('Konfigurasi WhatsApp', 'Memperbarui pengaturan nomor WA Bot & Grup WA Publik');
  };

  const addUser = (payload) => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      return { ok: false, error: 'Email tersebut sudah terdaftar di sistem LESTARI.' };
    }

    const initialPassword = (payload.password || '').trim();
    if (initialPassword.length < 6) {
      return { ok: false, error: 'Kata sandi awal minimal 6 karakter.' };
    }

    const roleGroup = payload.role === 'admin' ? 'admin' : payload.role === 'ibu' ? 'ibu' : 'petugas';
    const roleLabel =
      payload.role === 'admin'
        ? 'Administrator'
        : payload.role === 'bidan'
        ? 'Bidan'
        : payload.role === 'kader'
        ? 'Kader'
        : 'Ibu Balita';

    const newUser = {
      id: `usr-${Date.now()}`,
      name: payload.name.trim(),
      email: normalizedEmail,
      password: initialPassword,
      role: payload.role,
      roleGroup,
      roleLabel,
      status: 'Aktif',
      posyandu: 'Posyandu Lestari',
      childId: payload.role === 'ibu' ? payload.childId || 'LST-0001' : undefined,
      avatar: null,
    };
    setUsers((prev) => [newUser, ...prev]);
    // Daftarkan juga ke Supabase Auth di latar belakang (client terpisah) agar langsung bisa login di HP/device lain
    if (isSupabaseConfigured) {
      registerUserInSupabase(normalizedEmail, initialPassword, {
        full_name: newUser.name,
        role: newUser.role,
      }).catch(() => {});
    }
    appendLog('Buat Akun & Sandi Awal', `Menambahkan akun ${newUser.name} (${newUser.roleLabel})`);
    return { ok: true, user: newUser };
  };

  const resetUserPassword = (userId, newPassword) => {
    const trimmed = (newPassword || '').trim();
    if (trimmed.length < 6) {
      return { ok: false, error: 'Kata sandi baru minimal 6 karakter.' };
    }
    const target = users.find((u) => u.id === userId);
    if (!target) return { ok: false, error: 'Pengguna tidak ditemukan.' };

    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, password: trimmed } : u))
    );
    if (currentUser?.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, password: trimmed } : prev));
    }
    appendLog('Reset Kata Sandi', `Administrator mengatur ulang sandi akun ${target.email}`);
    return { ok: true, user: { ...target, password: trimmed } };
  };

  const changeOwnPassword = async (oldPassword, newPassword) => {
    if (!currentUser) {
      return { ok: false, error: 'Anda belum login.' };
    }
    const trimmedNew = (newPassword || '').trim();
    if (trimmedNew.length < 6) {
      return { ok: false, error: 'Kata sandi baru minimal 6 karakter.' };
    }

    if (isSupabaseConfigured) {
      const { error } = await updateSupabasePassword(trimmedNew);
      if (error) return { ok: false, error: error.message };
    } else {
      const storedUser = users.find((u) => u.id === currentUser.id);
      const currentPass = storedUser?.password || currentUser.password || 'lestari2026';
      if (oldPassword !== currentPass) {
        return { ok: false, error: 'Kata sandi lama tidak sesuai.' };
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === currentUser.id ? { ...u, password: trimmedNew } : u))
      );
      setCurrentUser((prev) => (prev ? { ...prev, password: trimmedNew } : prev));
    }

    appendLog('Ubah Kata Sandi', `${currentUser.name} memperbarui kata sandi akun sendiri`);
    return { ok: true };
  };

  const toggleUserStatus = (userId) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return { ok: false, error: 'Pengguna tidak ditemukan.' };
    if (currentUser?.id === userId) {
      return { ok: false, error: 'Tidak dapat menonaktifkan akun yang sedang dipakai login.' };
    }
    if (target.role === 'admin' && currentUser?.roleGroup !== 'admin') {
      return { ok: false, error: 'Akun Administrator tidak dapat diubah oleh Petugas.' };
    }
    const next = target.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: next } : u))
    );
    appendLog('Ubah Status Akun', `${target.name} diubah menjadi ${next}`);
    return { ok: true, status: next };
  };

  const deleteInactiveUser = (userId, reason = '') => {
    const target = users.find((u) => u.id === userId);
    if (!target) return { ok: false, error: 'Pengguna tidak ditemukan.' };
    if (currentUser?.id === userId) {
      return { ok: false, error: 'Tidak dapat menghapus akun Anda sendiri yang sedang login.' };
    }
    if (target.role === 'admin') {
      return { ok: false, error: 'Akun Administrator utama tidak dapat dihapus demi keamanan sistem.' };
    }
    if (target.status === 'Aktif') {
      return {
        ok: false,
        error: 'Pengguna masih berstatus Aktif. Klik "Nonaktifkan" terlebih dahulu sebelum menghapus.',
      };
    }

    setUsers((prev) => prev.filter((u) => u.id !== userId));
    appendLog(
      'Hapus Pengguna Tidak Aktif',
      `Menghapus akun ${target.name} (${target.email}) — Alasan: ${reason.trim() || 'Akun tidak aktif'}`
    );
    return { ok: true, deletedName: target.name };
  };

  const updateKmsCard = (childId, { kmsToken, kmsActive, nfcUid }) => {
    setToddlers((prev) =>
      prev.map((c) =>
        c.id === childId
          ? {
              ...c,
              kmsToken: kmsToken ?? c.kmsToken,
              kmsActive: kmsActive ?? c.kmsActive,
              nfcUid: nfcUid !== undefined ? nfcUid : c.nfcUid,
            }
          : c
      )
    );
    appendLog(
      kmsActive === false ? 'Nonaktifkan Kartu KMS' : 'Aktivasi Kartu KMS',
      `Balita ${childId} — Token ${kmsToken || 'diperbarui'}${nfcUid ? ` (UID: ${nfcUid})` : ''}`
    );
  };

  const updateMpasiPrice = (ingredientId, newPrice) => {
    setMpasiIngredients((prev) =>
      prev.map((item) => (item.id === ingredientId ? { ...item, price: Number(newPrice) || 0 } : item))
    );
    appendLog('Update Harga MPASI', `Pembaruan harga pasar lokal Kartasura`);
  };

  const updateScheduleInfo = (nextSchedule) => {
    setSchedule((prev) => ({ ...prev, ...nextSchedule }));
    if (waConfig.autoRoutePublicToGroup) {
      const groupNotice = {
        id: `wa-sched-${Date.now()}`,
        channel: 'group',
        sender: 'bot',
        time: getTimeHHMM(),
        recipient: waConfig.groupName,
        phone: 'Grup WA Publik',
        type: 'Info Publik · Jadwal Terbaru',
        status: 'Otomatis ke Grup WA',
        text: `Pembaruan Jadwal Posyandu Lestari: ${nextSchedule.dateLabel} pukul ${nextSchedule.timeRange} di ${nextSchedule.location}. Mohon kehadiran Ibu & balita tepat waktu.`,
      };
      setWaMessages((prev) => [...prev, groupNotice]);
      setWaSentCount((prev) => prev + 1);
    }
    appendLog('Perbarui Jadwal Posyandu', `Jadwal diperbarui ke ${nextSchedule.dateLabel} & otomatis masuk Grup WA`);
  };

  const pendingValidationsCount = checkups.filter(
    (c) => c.status === 'Menunggu Validasi' || c.status === 'Perlu Validasi Posyandu'
  ).length;

  const value = {
    isSupabaseConfigured,
    theme,
    setTheme,
    realtimeStatus,
    lastSyncedAt,
    lastSyncToast,
    currentUser,
    adminUnlocked,
    unlockAdminAccess,
    lockAdminAccess,
    users,
    toddlers,
    checkups,
    schedule,
    mpasiIngredients,
    waConfig,
    googleSheetsConfig,
    waMessages,
    waSentCount,
    activityLogs,
    notifications,
    pendingValidationsCount,
    login,
    logout,
    addToddler,
    updateToddler,
    toggleToddlerActive,
    deleteInactiveToddler,
    addOfficerNote,
    submitMeasurement,
    validateCheckup,
    updateCheckupAction,
    verifyMotherWhatsApp,
    sendMotherChatMessage,
    broadcastWhatsAppSimulation,
    updateWaConfig,
    updateGoogleSheetsConfig,
    syncToGoogleSheetsNow,
    addUser,
    resetUserPassword,
    changeOwnPassword,
    toggleUserStatus,
    deleteInactiveUser,
    updateKmsCard,
    updateMpasiPrice,
    updateScheduleInfo,
    appendLog,
  };

  return <LestariContext.Provider value={value}>{reactChildren}</LestariContext.Provider>;
}

export function useLestari() {
  const ctx = useContext(LestariContext);
  if (!ctx) throw new Error('useLestari harus digunakan di dalam LestariProvider');
  return ctx;
}

