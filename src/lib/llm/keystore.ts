import * as Keychain from 'react-native-keychain';

const SERVICE_PREFIX = 'openmeetscribe_provider_';

export async function storeApiKey(providerId: string, apiKey: string): Promise<void> {
  await Keychain.setGenericPassword(providerId, apiKey, {
    service: `${SERVICE_PREFIX}${providerId}`,
  });
}

export async function getApiKey(providerId: string): Promise<string | null> {
  const result = await Keychain.getGenericPassword({
    service: `${SERVICE_PREFIX}${providerId}`,
  });
  if (result) {
    return result.password;
  }
  return null;
}

export async function deleteApiKey(providerId: string): Promise<void> {
  await Keychain.resetGenericPassword({
    service: `${SERVICE_PREFIX}${providerId}`,
  });
}
