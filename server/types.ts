import 'express-session';

declare module 'express-session' {
  interface SessionData {
    googleTokens?: {
      access_token?: string | null;
      refresh_token?: string | null;
      scope?: string;
      token_type?: string;
      expiry_date?: number | null;
    } | null;
    oauthState?: string | null; // CSRF protection for OAuth flow
  }
}
