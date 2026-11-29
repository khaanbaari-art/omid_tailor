import { SocialLogin } from '@capgo/capacitor-social-login';

window.omidNativeGoogleLogin = async function () {
  try {
    const result = await SocialLogin.login({
      provider: 'google',
      options: {
        scopes: [
          'email',
          'profile',
          'https://www.googleapis.com/auth/drive.file'
        ],
        forceRefreshToken: true
      }
    });

    const token =
      result.result?.accessToken?.token ||
      result.result?.accessToken;

    if (!token) {
      throw new Error('توکن گوگل دریافت نشد.');
    }

    return token;
  } catch (error) {
    console.error('Google Native Login:', error);
    throw error;
  }
};
