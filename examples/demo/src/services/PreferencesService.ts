const CONSENT_REQUIRED_KEY = 'onesignal.demo.consentRequired';
const CONSENT_GIVEN_KEY = 'onesignal.demo.consentGiven';
const IAM_PAUSED_KEY = 'onesignal.demo.iamPaused';
const LANGUAGE_KEY = 'onesignal.demo.language';

function readBoolean(key: string, fallback: boolean): boolean {
  const value = localStorage.getItem(key);
  if (value === null) return fallback;
  return value === 'true';
}

class PreferencesService {
  private static instance: PreferencesService;

  static getInstance(): PreferencesService {
    if (!PreferencesService.instance) {
      PreferencesService.instance = new PreferencesService();
    }
    return PreferencesService.instance;
  }

  getConsentRequired(): boolean {
    return readBoolean(CONSENT_REQUIRED_KEY, false);
  }

  setConsentRequired(value: boolean): void {
    localStorage.setItem(CONSENT_REQUIRED_KEY, String(value));
  }

  getConsentGiven(): boolean {
    return readBoolean(CONSENT_GIVEN_KEY, false);
  }

  setConsentGiven(value: boolean): void {
    localStorage.setItem(CONSENT_GIVEN_KEY, String(value));
  }

  getIamPaused(): boolean {
    return readBoolean(IAM_PAUSED_KEY, false);
  }

  setIamPaused(value: boolean): void {
    localStorage.setItem(IAM_PAUSED_KEY, String(value));
  }

  getLanguage(): string {
    return localStorage.getItem(LANGUAGE_KEY) ?? '';
  }

  setLanguage(value: string): void {
    localStorage.setItem(LANGUAGE_KEY, value);
  }
}

export default PreferencesService;
