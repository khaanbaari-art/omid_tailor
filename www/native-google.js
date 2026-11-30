
import { SocialLogin } from '@capgo/capacitor-social-login';

let initialized = false;

async function initializeGoogle() {
  if (initialized) return;

  await SocialLogin.initialize({
    google: {
      webClientId: window.OMID_GOOGLE_CLIENT_ID ||
        '266706780512-fqbk00trrqmv030nreafhn28fm10a8vg.apps.googleusercontent.com',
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
      scopes: [
        'https://www.googleapis.com/auth/drive.file'
      ],
      filterByAuthorizedAccounts: false,
      forceRefreshToken: true
    }
  });

  const token = response.result?.accessToken?.token;

  if (!token) {
    throw new Error('توکن دسترسی Google Drive دریافت نشد.');
  }

  return token;
};
