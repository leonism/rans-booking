import React, { useEffect, useRef, useState } from 'react';
import { Camera, Check, CheckCircle2, Globe, Loader2, Moon, RotateCcw, Save, Sun, UserRound } from 'lucide-react';
import type { AdminSession } from '@/src/types/booking';
import type { AccessApi, UserPreferences } from '@/src/types/rbac';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useTheme, type Theme } from '@/src/components/theme-provider';
import { Button } from '@/src/components/ui/button';
import { CONFIG_COMPACT_INPUT_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { Tabs } from '@/src/components/ui/Tabs';
import { STORAGE_KEYS } from '@/src/utils/appConstants';

type ProfileSubTab = 'profile' | 'preferences' | 'notifications';
type SaveState = 'idle' | 'saving' | 'success' | 'error';

interface ProfileTabProps {
  session: AdminSession | null;
  accessApi?: AccessApi;
  onProfileUpdated?: (user: NonNullable<AdminSession['user']>) => void;
  isDemo?: boolean;
}

const THEME_OPTIONS: Array<{ value: Theme; labelKey: string; icon: React.ComponentType<{ className?: string }> }> = [
  { value: 'light', labelKey: 'admin.profile.light', icon: Sun },
  { value: 'dark', labelKey: 'admin.profile.dark', icon: Moon },
  { value: 'system', labelKey: 'admin.profile.system', icon: Globe },
];

const NOTIF_ITEMS: Array<{ key: keyof NonNullable<UserPreferences['notifications']>; labelKey: string; descKey: string }> = [
  { key: 'emailNewBooking', labelKey: 'admin.profile.notif.newBooking', descKey: 'admin.profile.notif.newBookingDesc' },
  { key: 'emailBookingApproved', labelKey: 'admin.profile.notif.approved', descKey: 'admin.profile.notif.approvedDesc' },
  { key: 'emailBookingCancelled', labelKey: 'admin.profile.notif.cancelled', descKey: 'admin.profile.notif.cancelledDesc' },
  { key: 'emailBookingReminder', labelKey: 'admin.profile.notif.reminder', descKey: 'admin.profile.notif.reminderDesc' },
  { key: 'emailDailyDigest', labelKey: 'admin.profile.notif.digest', descKey: 'admin.profile.notif.digestDesc' },
];

/**
 * Downscale an avatar to a JPEG data URL small enough for a 50k-char Sheets cell.
 * Returns base64 payload without the `data:` prefix.
 */
async function toAvatarBase64(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    for (const size of [320, 256, 192]) {
      const scale = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Avatar compression unavailable.');
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.82, 0.7, 0.6]) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length <= 45000) return dataUrl.split(',')[1];
      }
    }
  } finally {
    bitmap.close();
  }
  throw new Error('Avatar too large.');
}

function defaultPrefs(p?: UserPreferences | null): Required<Pick<UserPreferences, 'language' | 'theme'>> & { notifications: Required<NonNullable<UserPreferences['notifications']>> } {
  const n = p?.notifications || {};
  return {
    language: p?.language === 'en' ? 'en' : 'id',
    theme: p?.theme === 'light' || p?.theme === 'dark' || p?.theme === 'system' ? p.theme : 'system',
    notifications: {
      emailNewBooking: n.emailNewBooking !== false,
      emailBookingApproved: n.emailBookingApproved !== false,
      emailBookingCancelled: n.emailBookingCancelled !== false,
      emailBookingReminder: n.emailBookingReminder !== false,
      emailDailyDigest: n.emailDailyDigest === true,
    },
  };
}

function initials(name?: string, email?: string) {
  const src = (name || '').trim() || (email || '').trim();
  if (!src) return 'A';
  const parts = src.split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || src.slice(0, 2).toUpperCase();
}

function buildBaseline(u?: AdminSession['user']) {
  return {
    displayName: (u?.displayName || '').trim(),
    username: (u?.username || '').trim(),
    prefs: defaultPrefs(u?.preferences),
  };
}

export const ProfileTab: React.FC<ProfileTabProps> = ({ session, accessApi, onProfileUpdated, isDemo = false }) => {
  const user = session?.user;
  const { setLanguage, t } = useI18n();
  const { setTheme } = useTheme();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const draftKey = `rans_profile_draft:${user?.id || 'anon'}`;
  const savedKey = `rans_profile_saved:${user?.id || 'anon'}`;
  const avatarCacheKey = `${STORAGE_KEYS.avatar}:${user?.id || 'anon'}`;
  const readJson = (key: string) => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed as any : null;
    } catch { return null; }
  };
  const readAvatarCache = () => {
    try { return localStorage.getItem(avatarCacheKey) || ''; } catch { return ''; }
  };
  const initialDraftRaw = readJson(draftKey);
  const savedHint = readJson(savedKey);
  // Drop stale drafts (e.g. avatar-only saves from older builds) that carry no real edits.
  const initialDraft = (() => {
    if (!initialDraftRaw) return null;
    const b = buildBaseline(user);
    if (!b.username && savedHint?.username) b.username = String(savedHint.username).trim();
    if (!b.displayName && savedHint?.displayName) b.displayName = String(savedHint.displayName).trim();
    const draftDirty = (typeof initialDraftRaw.displayName === 'string' ? initialDraftRaw.displayName : b.displayName).trim() !== b.displayName
      || (typeof initialDraftRaw.username === 'string' ? initialDraftRaw.username : b.username).trim() !== b.username
      || JSON.stringify(defaultPrefs(initialDraftRaw.prefs ?? user?.preferences)) !== JSON.stringify(b.prefs);
    if (!draftDirty) {
      try { localStorage.removeItem(draftKey); } catch { /* ignore */ }
      return null;
    }
    return initialDraftRaw;
  })();

  const [activeSubTab, setActiveSubTab] = useState<ProfileSubTab>(initialDraft?.activeSubTab === 'notifications' ? 'notifications' : 'profile');
  useEffect(() => {
    const handleSubTab = (event: Event) => {
      const detail = (event as CustomEvent<{ section?: string; tab?: string }>).detail;
      if (detail?.section === 'profile' && (detail.tab === 'profile' || detail.tab === 'preferences' || detail.tab === 'notifications')) setActiveSubTab(detail.tab);
    };
    window.addEventListener('rans:admin-subtab', handleSubTab);
    return () => window.removeEventListener('rans:admin-subtab', handleSubTab);
  }, []);
  const [displayName, setDisplayName] = useState(typeof initialDraft?.displayName === 'string' ? initialDraft.displayName : (user?.displayName || savedHint?.displayName || ''));
  const [username, setUsername] = useState(typeof initialDraft?.username === 'string' ? initialDraft.username : (user?.username || savedHint?.username || ''));
  // Avatar uploads persist to the server immediately, so treat the session/cache as
  // source of truth; a saved draft must not resurrect an older avatar.
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || readAvatarCache() || '');
  const [prefs, setPrefs] = useState(() => initialDraft?.prefs ? defaultPrefs(initialDraft.prefs) : defaultPrefs(user?.preferences));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);

  // Baseline is state, not a memo: the server may normalise values on save, and a
  // stale baseline would report phantom unsaved changes.
  const [baseline, setBaseline] = useState(() => {
    const b = buildBaseline(user);
    if (!b.username && savedHint?.username) b.username = String(savedHint.username).trim();
    if (!b.displayName && savedHint?.displayName) b.displayName = String(savedHint.displayName).trim();
    return b;
  });
  const baselineRef = useRef(baseline);
  baselineRef.current = baseline;
  const draftRef = useRef({ displayName, username, avatarUrl, prefs });
  draftRef.current = { displayName, username, avatarUrl, prefs };

  useEffect(() => {
    try {
      if (baseline.username || baseline.displayName) {
        localStorage.setItem(savedKey, JSON.stringify({ username: baseline.username, displayName: baseline.displayName }));
      }
    } catch { /* ignore */ }
  }, [savedKey, baseline.username, baseline.displayName]);

  useEffect(() => {
    try {
      if (avatarUrl) localStorage.setItem(avatarCacheKey, avatarUrl);
    } catch { /* ignore */ }
  }, [avatarCacheKey, avatarUrl]);

  useEffect(() => {
    const next = buildBaseline(user);
    const d = draftRef.current;
    const b = baselineRef.current;
    const isDirty = d.displayName.trim() !== b.displayName
      || d.username.trim() !== b.username
      || JSON.stringify(d.prefs) !== JSON.stringify(b.prefs);
    if (isDirty) {
      const patch: Partial<typeof b> = {};
      if (!d.displayName.trim() && next.displayName) { setDisplayName(user?.displayName || ''); patch.displayName = next.displayName; }
      // Never wipe a username the user typed; only hydrate when draft is empty.
      if (!d.username.trim() && next.username) { setUsername(user?.username || ''); patch.username = next.username; }
      if (!d.avatarUrl && (user?.avatarUrl || '')) setAvatarUrl(user?.avatarUrl || '');
      if (Object.keys(patch).length) setBaseline((prev) => ({ ...prev, ...patch }));
      return;
    }
    const nextBaseline = next.username || !b.username ? next : { ...next, username: b.username };
    const sameAsLocal =
      d.displayName === (user?.displayName || '') &&
      d.username === (nextBaseline.username || '') &&
      (d.avatarUrl || '') === (user?.avatarUrl || '') &&
      JSON.stringify(d.prefs) === JSON.stringify(next.prefs) &&
      JSON.stringify(b) === JSON.stringify(nextBaseline);
    if (sameAsLocal) return;
    setDisplayName(user?.displayName || '');
    // Don't wipe a known username when a partial/stale session payload omits it.
    if (next.username || !b.username) {
      setUsername(user?.username || '');
    }
    // Don't wipe a local avatar when server payload omits/fails to resolve it.
    if ((user?.avatarUrl || '') || !d.avatarUrl) {
      setAvatarUrl(user?.avatarUrl || '');
    }
    setPrefs(next.prefs);
    setBaseline(nextBaseline);
    setSaveState('idle');
    setNotice(null);
  }, [user?.id, user?.username, user?.displayName, user?.avatarUrl, JSON.stringify(user?.preferences || null)]);

  const dirty = displayName.trim() !== baseline.displayName
    || username.trim() !== baseline.username
    || JSON.stringify(prefs) !== JSON.stringify(baseline.prefs);

  useEffect(() => {
    try {
      if (dirty) {
        localStorage.setItem(draftKey, JSON.stringify({ activeSubTab, displayName, username, prefs }));
      } else {
        localStorage.removeItem(draftKey);
      }
    } catch { /* ignore */ }
  }, [dirty, draftKey, activeSubTab, displayName, username, prefs]);

  const reset = () => {
    setDisplayName(baseline.displayName);
    setUsername(baseline.username);
    setPrefs(baseline.prefs);
    setLanguage(baseline.prefs.language);
    setTheme(baseline.prefs.theme);
    setNotice(null);
    setSaveState('idle');
  };
  const onSave = async () => {
    if (!user?.id || !accessApi) return;
    const nextName = displayName.trim();
    const nextUsername = username.trim();
    if (!nextName) { setNotice({ tone: 'error', message: String(t('admin.profile.nameRequired')) }); setActiveSubTab('profile'); return; }
    // Username required once set/known; allow legacy-empty accounts to save prefs.
    if (nextUsername) {
      if (nextUsername.length < 3 || nextUsername.length > 32 || !/^[A-Za-z0-9._-]+$/.test(nextUsername)) {
        setNotice({ tone: 'error', message: String(t('admin.profile.usernameInvalid')) }); setActiveSubTab('profile'); return;
      }
    } else if (baseline.username) {
      setNotice({ tone: 'error', message: String(t('admin.profile.usernameRequired')) }); setActiveSubTab('profile'); return;
    }
    setSaving(true); setSaveState('saving'); setNotice(null);
    try {
      const updated = await accessApi.updateUser(user.id, { displayName: nextName, username: nextUsername, preferences: prefs });
      const savedPrefs = defaultPrefs((updated.preferences as UserPreferences | undefined) ?? prefs);
      const savedUsername = (updated.username || '').trim() || nextUsername;
      const savedDisplayName = (updated.displayName || '').trim() || nextName;
      onProfileUpdated?.({
        id: updated.id, email: updated.email, displayName: savedDisplayName, username: savedUsername,
        roleId: updated.roleId, roleName: updated.roleName || user.roleName || '', status: updated.status,
        permissions: Array.isArray(updated.permissions) ? updated.permissions : (user.permissions || []),
        avatarUrl: updated.avatarUrl ?? avatarUrl,
        preferences: savedPrefs,
      });
      setDisplayName(savedDisplayName);
      setUsername(savedUsername);
      setPrefs(savedPrefs);
      setBaseline({ displayName: savedDisplayName, username: savedUsername, prefs: savedPrefs });
      setLanguage(savedPrefs.language);
      setTheme(savedPrefs.theme);
      setSaveState('success');
      setNotice({ tone: 'success', message: String(t('admin.profile.saved')) });
      window.setTimeout(() => setSaveState('idle'), 1800);
    } catch (error) {
      setSaveState('error');
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : String(t('admin.profile.saveFailed')) });
    } finally {
      setSaving(false);
    }
  };

  const onPickAvatar = async (file: File | null) => {
    if (!file || !user?.id || !accessApi) return;
    if (!/^image\/(png|jpeg|jpg|webp)$/.test(file.type)) { setNotice({ tone: 'error', message: String(t('admin.profile.avatarFormat')) }); return; }
    if (file.size > 1.5 * 1024 * 1024) { setNotice({ tone: 'error', message: String(t('admin.profile.avatarSize')) }); return; }
    setUploading(true); setNotice(null);
    try {
      const dataBase64 = await toAvatarBase64(file);
      const res = await accessApi.uploadAvatar?.(file.name, 'image/jpeg', dataBase64);
      const url = String(res?.url || '');
      if (!url) throw new Error('Avatar URL missing.');
      setAvatarUrl(url);
      if (res?.user) {
        const serverPrefs = res.user.preferences as UserPreferences | undefined;
        const nextPrefs = serverPrefs && Object.keys(serverPrefs).length > 0 ? defaultPrefs(serverPrefs) : prefs;
        onProfileUpdated?.({
          id: res.user.id, email: res.user.email, displayName: res.user.displayName, username: res.user.username,
          roleId: res.user.roleId, roleName: res.user.roleName || user.roleName || '', status: res.user.status,
          permissions: Array.isArray(res.user.permissions) ? res.user.permissions : (user.permissions || []),
          avatarUrl: res.user.avatarUrl || url, preferences: nextPrefs,
        });
      } else {
        onProfileUpdated?.({ ...user, avatarUrl: url } as any);
      }
      setNotice({ tone: 'success', message: String(t('admin.profile.avatarUpdated')) });
    } catch (error) {
      setNotice({ tone: 'error', message: error instanceof Error ? error.message : String(t('admin.profile.avatarFailed')) });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const tabs: Array<{ id: ProfileSubTab; label: string }> = [
    { id: 'profile', label: String(t('admin.profile.title')) },
    { id: 'preferences', label: String(t('admin.profile.prefsTitle')) },
    { id: 'notifications', label: String(t('admin.profile.notifTitle')) },
  ];

  return (
    <div className="space-y-6">
      <section className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:p-6">
        <div className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-start sm:justify-between sm:pb-4">
          <div className="min-w-0 flex-1">
            <div className="hidden md:block">
              <h2 className="flex items-center gap-2 font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
                <UserRound className="h-4 w-4 text-brand-dark" aria-hidden="true" />
                <span>{String(t('admin.profile.title'))}</span>
              </h2>
              <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{String(t('admin.profile.subtitle'))}</p>
            </div>
            {isDemo && <p className="text-xs font-medium text-sky-700 md:mt-1.5">{String(t('admin.common.demoUnavailable'))}</p>}
            {!isDemo && dirty && saveState !== 'success' && <p className="text-xs font-semibold text-red-600 md:mt-1.5 [animation:attention-blink_0.8s_ease-in-out_2]">{String(t('admin.config.unsaved'))}</p>}
          </div>
          <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
            <button
              type="button"
              onClick={reset}
              disabled={isDemo || saving || !dirty}
              title={!dirty ? String(t('admin.config.cancelNothing')) : String(t('admin.profile.cancelHint'))}
              className={[
                'inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5',
                'text-sm font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150',
                'hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary',
                'active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60',
                'sm:min-h-10 sm:w-[11.75rem] sm:flex-none sm:text-[length:var(--text-13)] motion-reduce:transition-none motion-reduce:active:scale-100',
              ].join(' ')}
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{String(t('admin.config.cancel'))}</span>
            </button>
            <button
              type="button"
              onClick={() => void onSave()}
              disabled={isDemo || !accessApi || saving || !dirty}
              aria-busy={saving || undefined}
              className={[
                'inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5',
                'text-sm font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150',
                'focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60',
                'sm:min-h-10 sm:w-[11.75rem] sm:flex-none sm:text-[length:var(--text-13)] motion-reduce:transition-none motion-reduce:active:scale-100',
                saveState === 'success' ? 'bg-emerald-600 hover:bg-emerald-700 focus-visible:outline-emerald-700' : 'bg-brand-primary hover:bg-brand-dark focus-visible:outline-brand-primary',
              ].join(' ')}
            >
              {saving ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" /> : saveState === 'success' ? <Check className="h-4 w-4 shrink-0 animate-pop" aria-hidden="true" /> : <Save className="h-4 w-4 shrink-0" aria-hidden="true" />}
              <span>{saving ? String(t('admin.config.saving')) : saveState === 'success' ? String(t('admin.config.saved')) : String(t('admin.config.save'))}</span>
            </button>
          </div>
        </div>

        {notice ? (
          <div role={notice.tone === 'error' ? 'alert' : 'status'} className={`flex items-start gap-2 rounded-xl p-3 text-sm font-medium ring-1 ${notice.tone === 'error' ? 'bg-red-50 text-red-800 ring-red-200/70' : 'bg-emerald-50 text-emerald-800 ring-emerald-200/70'}`}>
            {notice.tone === 'success' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" /> : null}
            <span>{notice.message}</span>
          </div>
        ) : null}

        <Tabs selectedKey={activeSubTab} onSelectionChange={(key) => setActiveSubTab(key as ProfileSubTab)} followHover>
          <Tabs.ListContainer className="overflow-x-auto scrollbar-none rounded-xl bg-slate-100/80 p-1">
            <Tabs.List aria-label={String(t('admin.profile.title'))} className="flex min-w-max flex-nowrap items-center gap-1" indicatorClassName="rounded-lg bg-white shadow-sm ring-2 ring-brand-primary">
              {tabs.map(tab => {
                const isActive = activeSubTab === tab.id;
                return (
                  <Tabs.Tab key={tab.id} id={tab.id} className={`whitespace-nowrap rounded-lg px-3 py-2.5 text-[length:var(--text-13)] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary ${isActive ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'}`}>
                    {tab.label}
                  </Tabs.Tab>
                );
              })}
            </Tabs.List>
          </Tabs.ListContainer>
        </Tabs>

        {activeSubTab === 'profile' && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="relative">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={String(t('admin.profile.avatarAlt'))} className="h-16 w-16 rounded-full border border-slate-200 object-cover bg-slate-100" />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-slate-200 bg-brand-light/50 text-sm font-bold text-brand-dark">
                    {initials(displayName || user?.displayName, user?.email)}
                  </div>
                )}
              </div>
              <div>
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => void onPickAvatar(e.target.files?.[0] || null)} />
                <Button type="button" variant="secondary" size="sm" disabled={isDemo || !accessApi || uploading} loading={uploading} onClick={() => fileRef.current?.click()}>
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  {String(t('admin.profile.avatarUpload'))}
                </Button>
                <p className="mt-1 text-xs text-slate-500">{String(t('admin.profile.avatarHint'))}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:max-w-xl">
              <label className="block text-sm font-medium text-slate-700">
                {String(t('admin.profile.displayName'))}
                <input value={displayName} onChange={(e) => { setDisplayName(e.target.value); setSaveState('idle'); }} className={`${CONFIG_COMPACT_INPUT_CLASS} mt-1`} autoComplete="name" disabled={isDemo || !accessApi} />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                {String(t('admin.profile.username'))}
                <input value={username} onChange={(e) => { setUsername(e.target.value); setSaveState('idle'); }} className={`${CONFIG_COMPACT_INPUT_CLASS} mt-1`} autoComplete="username" spellCheck={false} disabled={isDemo || !accessApi} />
                <span className="mt-1 block text-xs font-normal text-slate-500">{String(t('admin.profile.usernameHelp'))}</span>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                {String(t('admin.profile.email'))}
                <input value={user?.email || ''} readOnly className={`${CONFIG_COMPACT_INPUT_CLASS} mt-1 bg-slate-50 text-slate-600`} />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                {String(t('admin.profile.role'))}
                <input value={user?.roleName || '-'} readOnly className={`${CONFIG_COMPACT_INPUT_CLASS} mt-1 bg-slate-50 text-slate-600`} />
              </label>
            </div>
          </div>
        )}

        {activeSubTab === 'preferences' && (
          <div className="grid gap-5 sm:max-w-xl">
            <fieldset>
              <legend className="text-sm font-medium text-slate-700">{String(t('admin.profile.language'))}</legend>
              <div className="mt-2 inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                {(['id', 'en'] as const).map((lang) => {
                  const active = prefs.language === lang;
                  return (
                    <button key={lang} type="button" onClick={() => { setPrefs(p => ({ ...p, language: lang })); setSaveState('idle'); }} disabled={isDemo || !accessApi || saving}
                      className={`inline-flex min-w-[72px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${active ? 'bg-white text-brand-dark shadow-sm ring-1 ring-slate-200' : 'text-slate-600 hover:text-slate-900'}`}
                      aria-pressed={active}>
                      {active ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                      {lang === 'id' ? 'Indonesia' : 'English'}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-medium text-slate-700">{String(t('admin.profile.appearance'))}</legend>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:max-w-md">
                {THEME_OPTIONS.map(({ value, labelKey, icon: Icon }) => {
                  const active = prefs.theme === value;
                  return (
                    <button key={value} type="button" onClick={() => { setPrefs(p => ({ ...p, theme: value })); setSaveState('idle'); }} disabled={isDemo || saving}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${active ? 'border-brand-primary/30 bg-brand-light/40 text-brand-dark ring-1 ring-brand-primary/20' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                      aria-pressed={active}>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{String(t(labelKey))}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-slate-500">{String(t('admin.profile.appearanceHint'))}</p>
            </fieldset>
          </div>
        )}

        {activeSubTab === 'notifications' && (
          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-slate-700/80 dark:border-slate-700/80">
            {NOTIF_ITEMS.map((item) => {
              const on = prefs.notifications[item.key] !== false && (item.key !== 'emailDailyDigest' || prefs.notifications[item.key] === true);
              return (
                <label key={item.key} className="flex items-center justify-between gap-4 px-4 py-3">
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-slate-800">{String(t(item.labelKey))}</span>
                    <span className="block text-xs text-slate-500">{String(t(item.descKey))}</span>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    disabled={isDemo || !accessApi || saving}
                    onClick={() => { setPrefs(p => ({ ...p, notifications: { ...p.notifications, [item.key]: !p.notifications[item.key] } })); setSaveState('idle'); }}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-60 ${on ? 'bg-brand-primary' : 'bg-slate-200'}`}
                  >
                    <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition ${on ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </label>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
