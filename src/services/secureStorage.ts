import * as SecureStore from 'expo-secure-store';

const KEYS = {
  authToken: 'securepay.auth.token',
  userProfile: 'securepay.auth.profile',
} as const;

export async function saveAuthToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(KEYS.authToken, token, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function getAuthToken(): Promise<string | null> {
  return SecureStore.getItemAsync(KEYS.authToken);
}

export async function saveUserProfile(profile: string): Promise<void> {
  await SecureStore.setItemAsync(KEYS.userProfile, profile, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function getUserProfile(): Promise<string | null> {
  return SecureStore.getItemAsync(KEYS.userProfile);
}

export async function clearSecureSession(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(KEYS.authToken),
    SecureStore.deleteItemAsync(KEYS.userProfile),
  ]);
}

// D1 persists a display preference only. Fictional accounts and drafts stay in memory.
const MINI_TEST_LANGUAGE_KEY = 'securepay.mini.d1.language';

export function getMiniTestLanguage(): Promise<string | null> {
  return SecureStore.getItemAsync(MINI_TEST_LANGUAGE_KEY);
}

export function saveMiniTestLanguage(language: string): Promise<void> {
  return SecureStore.setItemAsync(MINI_TEST_LANGUAGE_KEY, language, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}
