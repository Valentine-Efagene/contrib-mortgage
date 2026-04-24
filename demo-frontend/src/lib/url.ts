/**
 * Safely join a base URL with a path, preserving the base URL's path prefix.
 *
 * Unlike `new URL(path, base)`, this does NOT strip the base's pathname.
 * Works correctly for both:
 *   - AWS:        joinUrl('https://abc.execute-api.us-east-1.amazonaws.com', '/gate-plans')
 *   - LocalStack: joinUrl('http://localhost:4566/restapis/xyz/localstack/_user_request_', '/gate-plans')
 *
 * Handles edge cases: trailing slashes on base, missing leading slash on path.
 */
export function joinUrl(base: string, path: string): string {
    const cleanBase = base.replace(/\/+$/, '');
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${cleanBase}${cleanPath}`;
}
