import { google } from 'googleapis';
import type { Request } from 'express';
import crypto from 'crypto';

// OAuth2 configuration
const SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.modify'
];

function getOAuth2Client() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  
  // Determine redirect URI based on environment
  let redirectUri: string;
  
  if (process.env.REPLIT_DEPLOYMENT === '1') {
    // Production deployment - use REPLIT_DOMAINS
    const domains = process.env.REPLIT_DOMAINS;
    if (domains) {
      // Use the first domain from the comma-separated list
      const primaryDomain = domains.split(',')[0].trim();
      redirectUri = `https://${primaryDomain}/oauth2callback`;
    } else {
      throw new Error('REPLIT_DOMAINS not set in production deployment');
    }
  } else if (process.env.REPLIT_DEV_DOMAIN) {
    // Development workspace
    redirectUri = `https://${process.env.REPLIT_DEV_DOMAIN}/oauth2callback`;
  } else {
    // Local development
    redirectUri = 'http://localhost:5000/oauth2callback';
  }

  if (!clientId || !clientSecret) {
    throw new Error('GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET environment variables must be set');
  }

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

// Generate OAuth authorization URL with CSRF protection
export function getAuthUrl(req: Request): string {
  const oauth2Client = getOAuth2Client();
  
  // Generate cryptographically secure random state for CSRF protection
  const state = crypto.randomBytes(32).toString('hex');
  req.session.oauthState = state;
  
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent', // Force consent screen to ensure refresh token
    state, // CSRF protection
  });
}

// Exchange authorization code for tokens
export async function getTokensFromCode(code: string) {
  const oauth2Client = getOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

// Get Gmail client from session tokens
export async function getGmailClient(req: Request) {
  const tokens = req.session?.googleTokens;
  
  if (!tokens || !tokens.access_token) {
    throw new Error('Not authenticated. Please authenticate first.');
  }

  const oauth2Client = getOAuth2Client();
  oauth2Client.setCredentials(tokens);

  // Check if token is expired and refresh if needed
  if (tokens.expiry_date && tokens.expiry_date < Date.now()) {
    try {
      const { credentials } = await oauth2Client.refreshAccessToken();
      // Store refreshed tokens in session
      // IMPORTANT: Preserve existing refresh_token if Google doesn't return a new one
      req.session.googleTokens = {
        access_token: credentials.access_token || null,
        refresh_token: credentials.refresh_token || tokens.refresh_token || null,
        scope: credentials.scope,
        token_type: credentials.token_type || undefined,
        expiry_date: credentials.expiry_date || null,
      };
    } catch (error) {
      console.error('Error refreshing token:', error);
      throw new Error('Token refresh failed. Please re-authenticate.');
    }
  }

  return google.gmail({ version: 'v1', auth: oauth2Client });
}

// Check if user is authenticated
export function isAuthenticated(req: Request): boolean {
  return !!(req.session?.googleTokens?.access_token);
}

// Get user ID from session (returns email or "anonymous" for demo mode)
export async function getUserId(req: Request): Promise<string> {
  if (!isAuthenticated(req)) {
    return "anonymous";
  }

  try {
    const gmail = await getGmailClient(req);
    const profile = await gmail.users.getProfile({ userId: 'me' });
    return profile.data.emailAddress || "anonymous";
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return "anonymous";
  }
}

// Clear authentication
export function clearAuth(req: Request): void {
  if (req.session) {
    req.session.googleTokens = null;
  }
}

// Helper function to decode email body
export function decodeEmailBody(data: string): string {
  const buff = Buffer.from(data, 'base64');
  return buff.toString('utf-8');
}

// Helper function to parse email headers
export function getHeader(headers: any[], name: string): string {
  const header = headers.find(h => h.name.toLowerCase() === name.toLowerCase());
  return header?.value || '';
}
