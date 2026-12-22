import { authClient } from "./auth-client";

// Asks Better Auth for a fresh, short-lived JWT signed by the JWT plugin.
// The token is kept ONLY in memory for the current API request.
// We do NOT put it in localStorage, so JavaScript injected into the page
// cannot read a long-lived credential.
export const getTokenFromClient = async () => {
  try {
    const { data } = await authClient.token();
    return data?.token || null;
  } catch {
    return null;
  }
};
