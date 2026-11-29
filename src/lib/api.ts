import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export function apiOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

export function apiError(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return apiError(error.issues[0]?.message ?? 'Invalid input', 422, {
      fields: Object.fromEntries(error.issues.map((i) => [i.path.join('.'), i.message])),
    });
  }
  console.error('[velmax:api]', error);
  return apiError('Something went wrong. Please try again.', 500);
}

export function parseJson<T>(value: unknown, fallback: T): T {
  if (value && typeof value === 'object') return value as T;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return fallback;
}
