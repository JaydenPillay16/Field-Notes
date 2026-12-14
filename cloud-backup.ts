import { valid, type State } from "./state";
import { cloudSetupNeeded } from "./cloud-endpoints.js";

export type Backup = { snapshot: State; revision: number; savedAt: string };
export type CloudAccount = { id: string; username: string };

export class CloudError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message);
  }
}

export async function callApi<T>(path: string, method: "GET" | "POST" | "PUT" = "GET", data?: unknown): Promise<T> {
  if (window.location.protocol === "file:") {
    throw new CloudError("Cloud backup is available on hosted Fieldnotes.", 503, cloudSetupNeeded);
  }
  const response = await fetch(path, {
    method,
    credentials: "same-origin",
    cache: "no-store",
    headers: { Accept: "application/json", ...(data === undefined ? {} : { "Content-Type": "application/json" }) },
    body: data === undefined ? undefined : JSON.stringify(data),
  }).catch(() => {
    throw new Error("Cloud backup could not be reached. Try again shortly.");
  });
  if (!response.headers.get("Content-Type")?.includes("application/json")) {
    throw new CloudError("Cloud backup is unavailable on this copy of Fieldnotes.", response.status, response.status === 404 ? cloudSetupNeeded : undefined);
  }
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 429) throw new CloudError("Too many attempts. Wait a minute and try again.", 429);
    if (path.endsWith("/email-otp") && response.status < 500) throw new CloudError("That code is invalid or expired. Try again or request a new one.", response.status);
    throw new CloudError(result.error ?? "Cloud backup is unavailable right now. Try again shortly.", response.status, result.code);
  }
  return result as T;
}

export async function readBackup(expectedAccount: string) {
  const { account, backup } = await callApi<{ account: string; backup: Backup | null }>("/api/progress");
  if (account !== expectedAccount) throw new CloudError("Your account changed. Reload before continuing.", 403);
  return backup === null ? null : checkedBackup(backup);
}

export async function writeBackup(account: string, snapshot: State, revision: number) {
  const { backup } = await callApi<{ backup: Backup }>("/api/progress", "PUT", { account, snapshot, revision });
  return checkedBackup(backup);
}

function checkedBackup(backup: Backup) {
  if (!backup || !valid(backup.snapshot) || !Number.isSafeInteger(backup.revision) || backup.revision < 1 ||
      typeof backup.savedAt !== "string" || !Number.isFinite(Date.parse(backup.savedAt))) {
    throw new Error("This cloud backup is unavailable.");
  }
  return backup;
}

export async function fingerprint(snapshot: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(snapshot));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
