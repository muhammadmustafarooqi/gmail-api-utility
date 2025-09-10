import { google } from 'googleapis';
import 'dotenv/config';

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI, GOOGLE_REFRESH_TOKEN } = process.env;

if (!GOOGLE_REFRESH_TOKEN) {
  throw new Error('Missing GOOGLE_REFRESH_TOKEN in .env');
}

// 1. Create OAuth2 client
const oauth2Client = new google.auth.OAuth2(
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_REDIRECT_URI
);

// 2. Seed it with the refresh token we already have
oauth2Client.setCredentials({ refresh_token: GOOGLE_REFRESH_TOKEN });

// 3. Export the refresh helper
export async function refreshIfNeeded() {
  try {
    const { token } = await oauth2Client.getAccessToken();
    if (!token) throw new Error('No access token returned');
    console.log('[AUTH] Got access token:', token.slice(-10), '...');
    return token;
  } catch (err) {
    if (err.code === 401) {
      console.warn('[AUTH] 401 – tokens not valid yet (expected with dummy .env)');
      return 'DUMMY_TOKEN';
    }
    throw err; // re-throw anything else
  }
}
// 4. Export the client so gmail layer can reuse it
export { oauth2Client };