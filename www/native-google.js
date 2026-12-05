import { App } from '@capacitor/app';
window.KhayyaryApp = App;

import { SocialLogin } from '@capgo/capacitor-social-login';

let initialized = false;

async function initializeGoogle() {
  if (initialized) return;

  const webClientId = String(
    window.OMID_GOOGLE_CLIENT_ID ||
    '266706780512-fqbk00trrqmv030nreafhn28fm10a8vg.apps.googleusercontent.com'
  ).trim();

  if (!webClientId.endsWith('.apps.googleusercontent.com')) {
    throw new Error('شناسه وب گوگل ناقص است؛ باید با .apps.googleusercontent.com تمام شود.');
  }

  await SocialLogin.initialize({
    google: {
      webClientId,
      mode: 'online'
    }
  });

  initialized = true;
}

window.omidNativeGoogleLogin = async function () {
  await initializeGoogle();

  const response = await SocialLogin.login({
    provider: 'google',
    options: {
      scopes: ['https://www.googleapis.com/auth/drive.file'],
      filterByAuthorizedAccounts: false
    }
  });

  const token = response?.result?.accessToken?.token || response?.result?.accessToken || response?.accessToken?.token || response?.accessToken;

  if (typeof token !== 'string' || !token.trim()) {
    console.error('Google login response did not contain an access token:', response);
    throw new Error('توکن دسترسی Google Drive دریافت نشد. دسترسی Google Drive را تأیید کن و دوباره وصل شو.');
  }

  return token.trim();
};
