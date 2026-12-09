// @ts-check

export const sendCodePath = "/api/auth/email-otp/send-verification-otp";
export const verifyCodePath = "/api/auth/sign-in/email-otp";
export const signOutPath = "/api/auth/sign-out";
export const sessionPath = "/api/account/session";
export const progressPath = "/api/progress";
export const cloudSetupNeeded = "cloud_not_configured";

const authPaths = new Set([sendCodePath, verifyCodePath, signOutPath]);

/** @param {string} path @param {string} method */
export function cloudAction(path, method) {
  if (method === "POST" && authPaths.has(path)) return "auth";
  if (method === "GET" && path === sessionPath) return "session";
  if ((method === "GET" || method === "PUT") && path === progressPath) return "progress";
  return null;
}

export const proxySecretHeader = "x-fieldnotes-proxy-secret";
export const proxyIpHeader = "x-fieldnotes-client-ip";
/** @param {string | undefined | null} value @returns {value is string} */
export const validProxySecret = (value) =>
  typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
