import { Request } from 'express';

/**
 * Transform headers for forwarding to Medusa
 * Removes hop-by-hop headers and adds forwarding headers
 */
export function transformRequestHeaders(
    headers: Request['headers'],
    clientIp: string,
): Record<string, string> {
    const hopByHopHeaders = [
        'connection',
        'keep-alive',
        'proxy-authenticate',
        'proxy-authorization',
        'te',
        'trailer',
        'transfer-encoding',
        'upgrade',
        'host',
    ];

    const transformed: Record<string, string> = {};

    for (const [key, value] of Object.entries(headers)) {
        if (hopByHopHeaders.includes(key.toLowerCase())) {
            continue;
        }

        if (typeof value === 'string') {
            transformed[key] = value;
        } else if (Array.isArray(value)) {
            transformed[key] = value.join(', ');
        }
    }

    // Add forwarding headers
    const existingForwardedFor = headers['x-forwarded-for'];
    if (existingForwardedFor) {
        transformed['x-forwarded-for'] = `${existingForwardedFor}, ${clientIp}`;
    } else {
        transformed['x-forwarded-for'] = clientIp;
    }

    transformed['x-forwarded-host'] = headers.host || '';
    transformed['x-forwarded-proto'] = 'https';

    return transformed;
}

/**
 * Transform response headers from Medusa
 * Removes hop-by-hop headers
 */
export function transformResponseHeaders(headers: Record<string, string>): Record<string, string> {
    const hopByHopHeaders = [
        'connection',
        'keep-alive',
        'proxy-authenticate',
        'proxy-authorization',
        'te',
        'trailer',
        'transfer-encoding',
        'upgrade',
    ];

    const transformed: Record<string, string> = {};

    for (const [key, value] of Object.entries(headers)) {
        if (!hopByHopHeaders.includes(key.toLowerCase())) {
            transformed[key] = value;
        }
    }

    return transformed;
}

/**
 * Get client IP from request
 */
export function getClientIp(request: Request): string {
    const forwarded = request.headers['x-forwarded-for'];
    if (forwarded) {
        const ips = Array.isArray(forwarded) ? forwarded[0] : forwarded.split(',')[0];
        return ips.trim();
    }

    return request.ip || request.socket?.remoteAddress || 'unknown';
}

/**
 * Build full proxy URL
 */
function appendParams(url: URL, key: string, value: any) {
    if (value === undefined || value === null) return;

    if (Array.isArray(value)) {
        value.forEach((v) => url.searchParams.append(`${key}[]`, String(v)));
        return;
    }

    if (typeof value === 'object') {
        for (const [k, v] of Object.entries(value)) {
            appendParams(url, `${key}[${k}]`, v);
        }
        return;
    }

    url.searchParams.append(key, String(value));
}

export function buildProxyUrl(baseUrl: string, path: string, query?: Record<string, any>): string {
    const url = new URL(path, baseUrl);

    if (query) {
        for (const [key, value] of Object.entries(query)) {
            appendParams(url, key, value);
        }
    }

    return url.toString();
}
