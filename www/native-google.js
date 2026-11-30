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

  const token = response?.result?.accessToken?.token ||\n    response?.result?.accessToken ||\n    response?.accessToken?.token ||\n    response?.accessToken;

  if (!token) {
    throw new Error('توکن دسترسی Google Drive دریافت نشد. دوباره حساب گوگل را انتخاب کن.');
  }

  return token;
};
