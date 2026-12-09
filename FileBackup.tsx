import { useLayoutEffect, useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import ProgressSummary from "./ProgressSummary";
import { valid, type State } from "./state";

export default function FileBackup({ state, restore }: { state: State; restore: (next: State) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const chooser = useRef<HTMLButtonElement>(null);
  const preview = useRef<HTMLHeadingElement>(null);
  const selection = useRef(0);
  const [candidate, setCandidate] = useState<{ name: string; state: State } | null>(null);
  const [invalid, setInvalid] = useState(false);

  useLayoutEffect(() => {
    if (candidate) preview.current?.focus();
  }, [candidate]);

  function download() {
    const fileUrl = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = "fieldnotes-progress.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(fileUrl), 500);
  }

  async function inspect(file: File) {
    const read = ++selection.current;
    setCandidate(null);
    setInvalid(false);
    try {
      const imported: unknown = JSON.parse(await file.text());
      if (read !== selection.current) return;
      if (valid(imported)) setCandidate({ name: file.name, state: imported });
      else setInvalid(true);
    } catch {
      if (read === selection.current) setInvalid(true);
    }
  }

  return (
    <section className="account-card account-file" aria-labelledby="file-backup-title">
      <h2 id="file-backup-title">File backup</h2>
      <p>Save a copy of your progress or bring it to another device.</p>
      <div className="account-actions">
        <button className="primary" type="button" onClick={download}><Download size={18} aria-hidden="true" /> Export backup</button>
        <button type="button" ref={chooser} onClick={() => input.current?.click()}><Upload size={18} aria-hidden="true" /> Choose backup file</button>
      </div>
      <input hidden type="file" ref={input} accept=".json,application/json" onChange={(event) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (file) void inspect(file);
      }} />
      {invalid && <p className="account-error" role="alert">This backup is invalid. Choose a Fieldnotes progress JSON file.</p>}
      {candidate && (
        <section className="file-backup-preview" aria-labelledby="file-preview-title">
          <h3 id="file-preview-title" tabIndex={-1} ref={preview}>Preview backup</h3>
          <p className="file-backup-name">{candidate.name}</p>
          <div className="backup-comparison">
            <section><h4>This device</h4><ProgressSummary state={state} /></section>
            <section><h4>Selected backup</h4><ProgressSummary state={candidate.state} /></section>
          </div>
          <p>Restoring will replace the study progress on this device.</p>
          <div className="account-actions">
            <button type="button" className="primary" onClick={() => restore(candidate.state)}>Restore to this device</button>
            <button type="button" onClick={() => {
              setCandidate(null);
              chooser.current?.focus();
            }}>Cancel</button>
          </div>
        </section>
      )}
    </section>
  );
}
