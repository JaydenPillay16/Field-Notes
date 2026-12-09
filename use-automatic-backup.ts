import { useEffect, useRef, useState } from "react";
import { CloudError, fingerprint, writeBackup, type Backup } from "./cloud-backup";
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

export function useAutomaticBackup(state: State, ready: boolean, canRun: boolean) {
  const [preference, setPreference] = useState<Preference | null>(null);
  const [issue, setIssue] = useState<Issue | null>(null);
  const [writing, setWriting] = useState(false);
  const current = useRef<Preference | null>(null);
  const activeWrite = useRef(false);
  const latest = useRef(state);
  const checked = useRef<{ preference: Preference; state: State } | null>(null);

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

  useEffect(() => {
    if (!ready || !canRun || !preference || writing || (issue && issue !== "offline") ||
        (checked.current?.preference === preference && checked.current.state === state)) return;
    const base = preference;
    const { account, revision, digest } = base;

    async function save() {
      if (current.current !== base || activeWrite.current) return;
      activeWrite.current = true;
      setWriting(true);
      try {
        const snapshot = latest.current;
        const nextDigest = await fingerprint(JSON.stringify(snapshot));
        if (current.current !== base) return;
        if (nextDigest === digest) {
          checked.current = { preference: base, state: snapshot };
          if (issue) setIssue(null);
          return;
        }
        const backup = await writeBackup(account, snapshot, revision);
        if (current.current === base) {
          const next = { account, revision: backup.revision, digest: nextDigest };
          remember(next);
          checked.current = { preference: next, state: snapshot };
        }
      } catch (error) {
        if (current.current !== base) return;
        const status = error instanceof CloudError ? error.status : 0;
        setIssue(status === 409 ? "conflict" : status === 401 || status === 403 ? "session" :
          status === 400 || status === 404 ? "device" : "offline");
      } finally {
        activeWrite.current = false;
        setWriting(false);
      }
    }

    const timer = window.setTimeout(save, issue === "offline" ? 20000 : 850);
    window.addEventListener("online", save);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("online", save);
    };
  }, [ready, canRun, preference, state, writing, issue]);

  return { account: preference?.account, issue, writing, align, disable, observeAccount };
}

export type AutomaticBackup = ReturnType<typeof useAutomaticBackup>;
