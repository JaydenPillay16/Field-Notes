export const sendCodePath = "/api/auth/email-otp/send-verification-otp";
export const verifyCodePath = "/api/auth/sign-in/email-otp";
export const signOutPath = "/api/auth/sign-out";
export const sessionPath = "/api/account/session";
export const progressPath = "/api/progress";

const authPaths = new Set([sendCodePath, verifyCodePath, signOutPath]);

export function cloudAction(path: string, method: string) {
  if (method === "POST" && authPaths.has(path)) return "auth";
  if (method === "GET" && path === sessionPath) return "session";
  if ((method === "GET" || method === "PUT") && path === progressPath) return "progress";
  return null;
}

export const proxySecretHeader = "x-fieldnotes-proxy-secret";
export const proxyIpHeader = "x-fieldnotes-client-ip";
export const validProxySecret = (value: string | undefined | null): value is string =>
  typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
