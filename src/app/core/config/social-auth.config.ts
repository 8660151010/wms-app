export const socialAuthProviders = {
  google: {
    clientId: 'YOUR_GOOGLE_CLIENT_ID',
    authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    scope: 'openid email profile'
  },
  facebook: {
    clientId: 'YOUR_FACEBOOK_APP_ID',
    authorizationUrl: 'https://www.facebook.com/v23.0/dialog/oauth',
    scope: 'email,public_profile'
  },
  instagram: {
    clientId: 'YOUR_INSTAGRAM_APP_ID',
    authorizationUrl: 'https://www.instagram.com/oauth/authorize',
    scope: 'instagram_business_basic'
  },
  outlook: {
    clientId: 'YOUR_MICROSOFT_CLIENT_ID',
    authorizationUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    scope: 'openid profile email User.Read'
  }
} as const;

export type SocialAuthProvider = keyof typeof socialAuthProviders;

export function isSocialAuthProvider(
  provider: string
): provider is SocialAuthProvider {
  return Object.prototype.hasOwnProperty.call(socialAuthProviders, provider);
}
