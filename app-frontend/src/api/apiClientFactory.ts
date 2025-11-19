import { FetchRequestAdapter } from '@microsoft/kiota-http-fetchlibrary';
import { AnonymousAuthenticationProvider } from '@microsoft/kiota-abstractions';
import { createApiClientV1 as createKiotaV1, type ApiClientV1 } from './v1/apiClientV1';
import { createApiClientV2 as createKiotaV2, type ApiClientV2 } from './v2/apiClientV2';

/**
 * Configuration for API clients
 */
interface ApiConfig {
  baseUrl?: string;
}

type ResolvedApiConfig = Required<Pick<ApiConfig, 'baseUrl'>>;

/**
 * Default API configuration
 */
const DEFAULT_CONFIG: ResolvedApiConfig = {
  baseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:5174',
};

/**
 * Creates a configured API client for v1
 */
export function createApiClientV1(config: ApiConfig = {}): ApiClientV1 {
  const mergedConfig: ResolvedApiConfig = { ...DEFAULT_CONFIG, ...config };
  const authProvider = new AnonymousAuthenticationProvider();
  const adapter = new FetchRequestAdapter(authProvider);
  if (mergedConfig.baseUrl) {
    adapter.baseUrl = mergedConfig.baseUrl;
  }

  return createKiotaV1(adapter);
}

/**
 * Creates a configured API client for v2
 */
export function createApiClientV2(config: ApiConfig = {}): ApiClientV2 {
  const mergedConfig: ResolvedApiConfig = { ...DEFAULT_CONFIG, ...config };
  const authProvider = new AnonymousAuthenticationProvider();
  const adapter = new FetchRequestAdapter(authProvider);
  if (mergedConfig.baseUrl) {
    adapter.baseUrl = mergedConfig.baseUrl;
  }

  return createKiotaV2(adapter);
}

/**
 * Singleton instances for global use
 */
export const apiV1 = createApiClientV1();
export const apiV2 = createApiClientV2();
