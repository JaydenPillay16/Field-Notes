import { useEffect, useRef, useState, type FormEvent } from "react";
import type { State } from "./state";
import { destination, followStudyLink, type StudyLocation } from "./study-navigation";
import { callApi, readBackup, writeBackup, type Backup, type CloudAccount } from "./cloud-backup";
import type { AutomaticBackup } from "./use-automatic-backup";

type Mode = "sign-in" | "sign-up";
type Props = {
  state: State;
  mode: Mode;
  navigate: (location: StudyLocation) => void;
  restore: (state: State) => void;
  automatic: AutomaticBackup;
};

const examDateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: "UTC" });
const savedAtFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

function ProgressSummary({ state }: { state: State }) {
  const checked = Object.values(state.checks).filter((value) => value === 0).length;
  const rounds = state.runs.filter((run) => run.done).length;
  return (
    <>
      <p>{checked} {checked === 1 ? "lesson" : "lessons"} checked · {rounds} completed {rounds === 1 ? "round" : "rounds"}</p>
      {state.review?.queue.length ? <p>{state.review.queue.length} flashcards left in review</p> : null}
      {state.examDate && <p>Exam date <time dateTime={state.examDate}>{examDateFormat.format(new Date(state.examDate + "T00:00:00Z"))}</time></p>}
    </>
  );
}

export default function Account({ state, mode, navigate, restore, automatic }: Props) {
  const [email, setEmail] = useState("");
  const [signedIn, setSignedIn] = useState<CloudAccount | null>(null);
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [available, setAvailable] = useState(false);
  const [backup, setBackup] = useState<Backup | null | undefined>(undefined);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState<"save" | "restore" | null>(null);
  const codeInput = useRef<HTMLInputElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const mounted = useRef(false);
  const autoOn = Boolean(signedIn && automatic.account === signedIn.id);
  const optionsBusy = busy || automatic.writing;

  async function getBackup() {
    const result = await readBackup();
    if (mounted.current) setBackup(result);
  }

  async function updateSession() {
    const result = await callApi<{ email: string | null; id: string | null }>("/api/account/session");
    if (!mounted.current) return;
    if (result.email !== null && (typeof result.email !== "string" || typeof result.id !== "string")) {
      throw new Error("Cloud backup is unavailable right now.");
    }
    setAvailable(true);
    setSignedIn(result.email && result.id ? { id: result.id, email: result.email } : null);
    if (result.email && result.id) {
      automatic.observeAccount(result.id);
      await getBackup();
    }
  }

  useEffect(() => {
    mounted.current = true;
    updateSession()
      .catch((error: Error) => { if (mounted.current) setError(error.message); })
      .finally(() => { if (mounted.current) setLoading(false); });
    return () => { mounted.current = false; };
  }, []);

  async function action(run: () => Promise<void>) {
    if (optionsBusy) return;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      await run();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Try again shortly.");
    } finally {
      setBusy(false);
    }
  }

  const sendCode = () => action(async () => {
    await callApi("/api/auth/email-otp/send-verification-otp", "POST", { email: email.trim(), type: "sign-in" });
    setCode("");
    setSent(true);
    setStatus("Code sent. It expires in five minutes.");
    requestAnimationFrame(() => codeInput.current?.focus());
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sent) {
      void sendCode();
      return;
    }
    void action(async () => {
      await callApi("/api/auth/sign-in/email-otp", "POST", { email: email.trim(), otp: code });
      setSent(false);
      setCode("");
      await updateSession();
      setStatus("Signed in.");
    });
  }

  function save() {
    void action(async () => {
      if (!signedIn) return;
      setConfirm(null);
      const result = await writeBackup(signedIn.id, state, backup?.revision ?? 0);
      setBackup(result);
      if (autoOn) await automatic.align(signedIn.id, result);
      setStatus("Progress saved to Cloudflare.");
    });
  }

  function enableAutomaticBackup() {
    void action(async () => {
      if (!signedIn || backup === undefined) return;
      if (backup && JSON.stringify(backup.snapshot) !== JSON.stringify(state)) {
        setStatus("Choose Save this device or Restore cloud backup to match the two copies first.");
        return;
      }
      const base = backup ?? await writeBackup(signedIn.id, state, 0);
      setBackup(base);
      await automatic.align(signedIn.id, base);
      setStatus("Automatic backup is on for this device.");
    });
  }

  return (
    <section className="account-card" aria-label="Cloud backup">
      {loading && <p role="status">Checking your account…</p>}
      {!loading && !available && window.location.protocol !== "file:" && (
        <button type="button" disabled={busy} onClick={() => void action(updateSession)}>Retry cloud connection</button>
      )}
      {!loading && available && !signedIn && (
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
          <p>{sent ? `Enter the code sent to ${email.trim()}.` : "Use a one-time email code to save or restore your study progress."}</p>
          <form className="account-form" onSubmit={submit}>
            {sent ? (
              <label>
                Six-digit code
                <input ref={codeInput} type="text" inputMode="numeric" autoComplete="one-time-code" required maxLength={6} pattern="[0-9]{6}" value={code} onChange={(event) => setCode(event.target.value.replace(/[^0-9]/g, ""))} />
              </label>
            ) : (
              <label>
                Email address
                <input ref={emailInput} type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
              </label>
            )}
            <button className="primary" disabled={busy}>{busy ? "Please wait…" : !sent ? "Send email code" : mode === "sign-up" ? "Create account" : "Sign in"}</button>
            {sent && (
              <div className="account-actions">
                <button type="button" disabled={busy} onClick={() => void sendCode()}>Send a new code</button>
                <button type="button" disabled={busy} onClick={() => {
                  setSent(false);
                  setCode("");
                  setStatus("");
                  setError("");
                  requestAnimationFrame(() => emailInput.current?.focus());
                }}>Change email</button>
              </div>
            )}
          </form>
        </>
      )}
      {!loading && signedIn && (
        <>
          <div className="account-identity">
            <p>Signed in as <strong>{signedIn.email}</strong></p>
            <button type="button" disabled={optionsBusy} onClick={() => void action(async () => {
              await callApi("/api/auth/sign-out", "POST");
              automatic.disable(signedIn.id);
              setSignedIn(null);
              setBackup(undefined);
              setConfirm(null);
              setStatus("Signed out. Your progress on this device is still available.");
            })}>Sign out</button>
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
            <button type="button" disabled={optionsBusy} onClick={() => void action(async () => { setConfirm(null); await getBackup(); })}>Refresh backup</button>
          </div>
          {confirm && (
            <div className="account-confirm">
              <p>{confirm === "save" ? "Replace the cloud backup with the progress on this device?" : "Replace progress on this device with the cloud backup?"}</p>
              <div className="account-actions">
                <button className="primary" type="button" disabled={optionsBusy} onClick={() => {
                  if (confirm === "save") save();
                  else if (backup) void action(async () => {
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
      {error && <p className="account-error" role="alert">{error}</p>}
      {status && <p role="status">{status}</p>}
    </section>
  );
}
