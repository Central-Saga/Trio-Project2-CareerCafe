export function resolveApiBaseUrl(raw: string | undefined): string;
export function resolveApiOrigin(baseUrl: string): string;
export function parseCookie(cookieString: string, name: string): string;
export function normalizeRole(role: string | undefined): string;
export function getRedirectPath(role: string): string;
