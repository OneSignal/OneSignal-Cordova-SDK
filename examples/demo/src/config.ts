export const DEFAULT_APP_ID = '1154c350-e715-4b71-a58b-1b84b6745baa';

/**
 * Reserved for the identity verification (JWT) UI. The Cordova SDK doesn't expose the JWT APIs
 * yet, so nothing reads it.
 */
export const SHOW_JWT = import.meta.env.VITE_SHOW_JWT?.trim() === 'true';
