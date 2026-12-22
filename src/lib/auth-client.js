import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// baseURL is intentionally left out: the browser calls the Next.js
// app on the same origin (/api/auth/*), so cookies work automatically.
export const authClient = createAuthClient({
  plugins: [jwtClient()],
});

// Export the methods so pages can simply write signIn.email(...)
export const { signIn, signUp, signOut, useSession } = authClient;
