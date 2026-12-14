import { useEffect, useRef, useState, type FormEvent } from "react";
import { fresh, type State } from "./state";
import { destination, followStudyLink, type StudyLocation } from "./study-navigation";
import { callApi, CloudError, readBackup, writeBackup, type Backup, type CloudAccount } from "./cloud-backup";
import { cloudSetupNeeded } from "./cloud-endpoints.js";
import ProgressSummary from "./ProgressSummary";
import type { AutomaticBackup } from "./use-automatic-backup";

type Mode = "sign-in" | "sign-up";
// Postgres JSONB can return object keys in a different order.
function comparable(state: State) {
  return JSON.stringify(state, (_, value) =>
    value && typeof value === "object" && !Array.isArray(value)
      ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]))
      : value);
}
type Props = {
  state: State;
  mode: Mode;
  navigate: (location: StudyLocation) => void;
  restore: (state: State) => void;
  automatic: AutomaticBackup;
  onSession: (account: CloudAccount | null) => void;
  onSignOut: () => void;
  entry: boolean;
};

const savedAtFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export default function Account({ state, mode, navigate, restore, automatic, onSession, onSignOut, entry }: Props) {
  const [username, setUsername] = useState("");
  const [signedIn, setSignedIn] = useState<CloudAccount | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [available, setAvailable] = useState(false);
  const [backup, setBackup] = useState<Backup | null | undefined>(undefined);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<Error>();
  const [confirm, setConfirm] = useState<"save" | "restore" | null>(null);
  const usernameInput = useRef<HTMLInputElement>(null);
  const cloudPanel = useRef<HTMLElement>(null);
  const mounted = useRef(false);
  const autoOn = Boolean(signedIn && automatic.account === signedIn.id);
  const optionsBusy = busy || automatic.writing;
  const localOnly = error instanceof CloudError && error.code === cloudSetupNeeded;

  async function getBackup(account: string) {
    setBackup(undefined);
    const result = await readBackup(account);
    if (mounted.current) setBackup(result);
    return result;
  }

  async function updateSession(afterLogin = false) {
    const result = await callApi<{ username: string | null; id: string | null }>("/api/account/session");
    if (!mounted.current) return;
    if (result.username !== null && (typeof result.username !== "string" || typeof result.id !== "string")) {
      throw new Error("Cloud backup is unavailable right now.");
    }
    setAvailable(true);
    const current = result.username && result.id ? { id: result.id, username: result.username } : null;
    setSignedIn(current);
    onSession(current);
    if (current && entry && !afterLogin) {
      navigate({ page: "Study desk" });
      return;
    }
    if (!current && afterLogin) throw new Error("Sign-in failed. Please allow cookies and try again.");
    if (result.username && result.id) {
      automatic.observeAccount(result.id);
      if (!afterLogin && automatic.account === result.id) await automatic.flush();
      const saved = await getBackup(result.id);
      if (afterLogin && mounted.current) {
        if (!saved) {
          const initial = await writeBackup(result.id, state, 0);
          setBackup(initial);
          await automatic.align(result.id, initial);
          setStatus("Signed in. Automatic backup is on.");
        } else if (comparable(state) === comparable(saved.snapshot)) {
          await automatic.align(result.id, { ...saved, snapshot: state });
          setStatus("Signed in. Automatic backup is on.");
        } else if (comparable(state) === comparable(fresh())) {
          restore(saved.snapshot);
          await automatic.align(result.id, saved);
          setStatus("Progress restored. Automatic backup is on.");
        } else {
          setStatus("Signed in. Compare your copies before turning on automatic backup.");
          return;
        }
        if (mounted.current) navigate({ page: "Study desk" });
      }
    }
  }

  useEffect(() => {
    mounted.current = true;
    updateSession()
      .catch((problem: unknown) => { if (mounted.current) setError(problem instanceof Error ? problem : new Error("Try again shortly.")); })
      .finally(() => { if (mounted.current) setLoading(false); });
    return () => { mounted.current = false; };
  }, []);

  async function action(run: () => Promise<void>) {
    if (optionsBusy) return;
    setBusy(true);
    setError(undefined);
    setStatus("");
    try {
      await run();
    } catch (error) {
      setError(error instanceof Error ? error : new Error("Try again shortly."));
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void action(async () => {
      await callApi("/api/auth/" + mode + "/email", "POST", { username: username.trim(), password });
      setPassword("");
      await updateSession(true);
    });
  }

  function save() {
    void action(async () => {
      if (!signedIn) return;
      setConfirm(null);
      const result = await writeBackup(signedIn.id, state, backup?.revision ?? 0);
      setBackup(result);
      if (autoOn) await automatic.align(signedIn.id, result);
      setStatus("Progress saved.");
    });
  }

  function enableAutomaticBackup() {
    void action(async () => {
      if (!signedIn || backup === undefined) return;
      if (backup && comparable(backup.snapshot) !== comparable(state)) {
        setStatus("Choose Save this device or Restore cloud backup to match the two copies first.");
        return;
      }
      const base = backup ?? await writeBackup(signedIn.id, state, 0);
      setBackup(base);
      await automatic.align(signedIn.id, { ...base, snapshot: state });
      setStatus("Automatic backup is on for this device.");
    });
  }

  return (
    <section className="account-card" aria-label={signedIn ? "Saved progress" : "Account access"} tabIndex={-1} ref={cloudPanel}>
      {loading && <p role="status">Checking your account…</p>}
      {!loading && !available && !localOnly && (
        <button type="button" disabled={busy} onClick={() => void action(async () => {
          await updateSession();
          requestAnimationFrame(() => (usernameInput.current ?? cloudPanel.current)?.focus());
        })}>Retry cloud connection</button>
      )}
      {!loading && !localOnly && available && !signedIn && (
        <>
          <div className="account-modes" aria-label="Account options">
            {(["sign-in", "sign-up"] as const).map((entry) => {
              const route: StudyLocation = { page: "Account", mode: entry };
              return (
                <a
                  key={entry}
                  href={destination(route)}
                  aria-current={mode === entry ? "page" : undefined}
                  onClick={(event) => followStudyLink(event, () => navigate(route))}
                >
                  {entry === "sign-in" ? "Sign in" : "Create account"}
                </a>
              );
            })}
          </div>
          <p>{mode === "sign-up" ? "Choose a username and a password with at least 12 characters. Save it somewhere safe. There’s no email recovery." : "Pick up where you left off on any device."}</p>
          <form className="account-form" onSubmit={submit}>
            <label>Username
              <input ref={usernameInput} autoComplete="username" required minLength={3} maxLength={32} pattern="[a-zA-Z0-9_]{3,32}" title="3–32 letters, numbers or underscores" value={username} onChange={event => setUsername(event.target.value)} />
            </label>
            <label>Password
              <input type="password" required minLength={12} maxLength={128} autoComplete={mode === "sign-up" ? "new-password" : "current-password"} value={password} onChange={event => setPassword(event.target.value)} />
            </label>
            <p>Use a private browser profile on shared computers.</p>
            <button className="primary" disabled={busy}>{busy ? "Please wait…" : mode === "sign-up" ? "Create account" : "Sign in"}</button>
          </form>
        </>
      )}
      {!loading && !localOnly && signedIn && (
        <>
          <div className="account-identity">
            <p>Signed in as <strong>{signedIn.username}</strong></p>
            <button type="button" disabled={optionsBusy} onClick={onSignOut}>Sign out</button>
          </div>
          <section className="account-automatic" aria-labelledby="automatic-title">
            <div>
              <h2 id="automatic-title">Automatic backup</h2>
              <p>{!autoOn ? "Save your study progress as you go on this device."
                : automatic.issue === "conflict" ? "Paused. Compare your progress with the newer cloud copy, then choose which to keep."
                  : automatic.issue === "session" || automatic.issue === "device" ? "Paused. Save or restore a copy to resume automatic backup."
                    : automatic.issue === "offline" ? "Waiting for a connection. Keep studying and we’ll retry."
                      : "On for this device. Changes are saved as you study while signed in."}</p>
            </div>
            <button type="button" disabled={optionsBusy || (!autoOn && backup === undefined)} onClick={() => {
              if (!autoOn) enableAutomaticBackup();
              else void action(async () => {
                automatic.disable(signedIn.id);
                setStatus("Automatic backup is off for this device.");
              });
            }}>{autoOn ? "Turn off automatic backup" : "Turn on automatic backup"}</button>
          </section>
          <div className="backup-comparison">
            <section><h2>This device</h2><ProgressSummary state={state} /></section>
            <section>
              <h2>Cloud backup</h2>
              {backup ? (
                <><ProgressSummary state={backup.snapshot} /><p>Saved <time dateTime={backup.savedAt}>{savedAtFormat.format(new Date(backup.savedAt))}</time></p></>
              ) : <p>{backup === null ? "No backup yet." : "Could not load backup."}</p>}
            </section>
          </div>
          <div className="account-actions">
            <button className="primary" type="button" disabled={optionsBusy || backup === undefined} onClick={() => backup ? setConfirm("save") : save()}>Save this device</button>
            <button type="button" disabled={optionsBusy || !backup} onClick={() => setConfirm("restore")}>Restore cloud backup</button>
            <button type="button" disabled={optionsBusy} onClick={() => void action(async () => { setConfirm(null); await getBackup(signedIn.id); })}>Refresh backup</button>
          </div>
          {confirm && (
            <div className="account-confirm">
              <p>{confirm === "save" ? "Replace the cloud backup with the progress on this device?" : "Replace progress on this device with the cloud backup?"}</p>
              <div className="account-actions">
                <button className="primary" type="button" disabled={optionsBusy} onClick={() => {
                  if (confirm === "save") save();
                  else if (backup) void action(async () => {
                    const current = await readBackup(signedIn.id);
                    if (!current || current.revision !== backup.revision) {
                      setBackup(current);
                      setConfirm(null);
                      throw new Error("The cloud copy changed. Compare the updated progress before restoring.");
                    }
                    restore(backup.snapshot);
                    if (autoOn) await automatic.align(signedIn.id, backup);
                    setConfirm(null);
                    setStatus("Cloud progress restored on this device.");
                  });
                }}>{confirm === "save" ? "Replace cloud backup" : "Restore to this device"}</button>
                <button type="button" onClick={() => setConfirm(null)}>Cancel</button>
              </div>
            </div>
          )}
        </>
      )}
      {localOnly ? (
        <>
          <h2>Cloud backup</h2>
          <p role="status">{error.message} File backup is ready to use.</p>
        </>
      ) : error && <p className="account-error" role="alert">{error.message}</p>}
      {status && <p role="status">{status}</p>}
    </section>
  );
}
