import { useEffect, useRef, useState } from "react";
import { CloudError, fingerprint, readBackup, writeBackup, type Backup } from "./cloud-backup";
import type { State } from "./state";

const preferenceKey = "fieldnotes.cloud-backup.v1";
type Preference = { account: string; revision: number; digest: string };
type Issue = "offline" | "conflict" | "session" | "device";

function savedPreference(): Preference | null {
  try {
    const data = JSON.parse(localStorage.getItem(preferenceKey) || "null");
    if (data && typeof data.account === "string" && Number.isSafeInteger(data.revision) &&
        data.revision > 0 && typeof data.digest === "string" && /^[a-f0-9]{64}$/.test(data.digest)) return data;
  } catch {}
  return null;
}

export function useAutomaticBackup(state: State, ready: boolean, canRun: boolean, onDesk: boolean, restore: (state: State) => void) {
  const [preference, setPreference] = useState<Preference | null>(null);
  const [issue, setIssue] = useState<Issue | null>(null);
  const [writing, setWriting] = useState(false);
  const current = useRef<Preference | null>(null);
  const activeWrite = useRef<Promise<boolean> | null>(null);
  const latest = useRef(state);
  const checked = useRef<{ preference: Preference; state: State } | null>(null);
  const lastWrite = useRef<Preference | null>(null);

  useEffect(() => { latest.current = state; }, [state]);
  useEffect(() => {
    const stored = savedPreference();
    current.current = stored;
    setPreference(stored);
    const changed = (event: StorageEvent) => {
      if ((event.key === preferenceKey || event.key === null) && current.current) {
        current.current = null;
        setIssue("device");
      }
    };
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, []);

  function remember(next: Preference) {
    localStorage.setItem(preferenceKey, JSON.stringify(next));
    current.current = next;
    setPreference(next);
    setIssue(null);
  }

  async function align(account: string, backup: Backup) {
    const digest = await fingerprint(JSON.stringify(backup.snapshot));
    remember({ account, revision: backup.revision, digest });
  }

  function disable(account: string) {
    if ((current.current?.account ?? preference?.account) !== account) return;
    try {
      if (savedPreference()?.account === account) localStorage.removeItem(preferenceKey);
    } catch {}
    current.current = null;
    setPreference(null);
    setIssue(null);
  }

  function observeAccount(account: string) {
    const previous = current.current?.account ?? preference?.account;
    if (previous && previous !== account) disable(previous);
    else if (issue === "session") setIssue(null);
  }

  // Navigation and sign-out share the same writer as the debounced study loop.
  async function flush(): Promise<boolean> {
    if (activeWrite.current && !await activeWrite.current) return false;
    const base = current.current;
    if (!base) return !preference;
    if (issue && issue !== "offline") return false;
    if (activeWrite.current) return activeWrite.current;
    const snapshot = latest.current;
    if (checked.current?.preference === base && checked.current.state === snapshot) return true;
    const { account, revision, digest } = base;
    setWriting(true);
    const task = (async () => {
      try {
        const nextDigest = await fingerprint(JSON.stringify(snapshot));
        if (current.current !== base) return false;
        if (nextDigest === digest) {
          checked.current = { preference: base, state: snapshot };
          setIssue(null);
          return true;
        }
        const backup = await writeBackup(account, snapshot, revision);
        if (current.current !== base) return false;
        const next = { account, revision: backup.revision, digest: nextDigest };
        remember(next);
        lastWrite.current = next;
        checked.current = { preference: next, state: snapshot };
        return true;
      } catch (error) {
        if (current.current !== base) return false;
        const status = error instanceof CloudError ? error.status : 0;
        setIssue(status === 409 ? "conflict" : status === 401 || status === 403 ? "session" :
          status === 400 || status === 404 ? "device" : "offline");
        return false;
      } finally {
        activeWrite.current = null;
        setWriting(false);
      }
    })();
    activeWrite.current = task;
    return task;
  }

  // Only pull into an unchanged desk. Never interrupt an active quiz or discard local work.
  useEffect(() => {
    if (!ready || !onDesk || !preference || issue) return;
    let cancelled = false;
    const refresh = async () => {
      const snapshot = latest.current;
      const stale = () => cancelled || current.current !== preference || latest.current !== snapshot || activeWrite.current;
      try {
        if (stale() || await fingerprint(JSON.stringify(snapshot)) !== preference.digest || stale()) return;
        const copy = await readBackup(preference.account);
        if (!copy || copy.revision <= preference.revision || stale()) return;
        const digest = await fingerprint(JSON.stringify(copy.snapshot));
        if (stale()) return;
        remember({account: preference.account, revision: copy.revision, digest});
        restore(copy.snapshot);
      } catch (error) {
        if (!stale() && error instanceof CloudError && [401,403].includes(error.status)) setIssue("session");
      }
    };
    if (lastWrite.current !== preference) void refresh();
    lastWrite.current = null;
    window.addEventListener("focus", refresh);
    return () => { cancelled = true; window.removeEventListener("focus", refresh); };
  }, [ready, onDesk, preference, issue]);

  useEffect(() => {
    if (!ready || !canRun || !preference || writing || (issue && issue !== "offline") ||
        (checked.current?.preference === preference && checked.current.state === state)) return;
    const save = () => { void flush(); };
    const timer = window.setTimeout(save, issue === "offline" ? 20000 : 850);
    window.addEventListener("online", save);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("online", save);
    };
  }, [ready, canRun, preference, state, writing, issue]);

  return { account: preference?.account, issue, writing, flush, align, disable, observeAccount };
}

export type AutomaticBackup = ReturnType<typeof useAutomaticBackup>;
