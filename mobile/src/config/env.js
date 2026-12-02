import { Platform } from 'react-native';

const defaultHost = Platform.OS === 'android' ? 'http://10.0.2.2:3001' : 'http://localhost:3001';

export const ENV = {
  APP_NAME: 'AGUA BATATILLA',
  CITY_LABEL: 'Acandí, Chocó',
  API_BASE_URL: process.env.EXPO_PUBLIC_API_URL || `${defaultHost}/api/v1`,
  REQUEST_TIMEOUT_MS: 4500,
  SCHEMA_VERSION: 1
};
