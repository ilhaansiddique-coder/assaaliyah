import { NextResponse } from "next/server";

/** Uniform JSON envelope so the Flutter client can parse one shape. */
export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ data }, init);
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/** Require a query param; returns the value or a 400 response. */
export function requireParam(
  params: URLSearchParams,
  name: string,
): string | NextResponse {
  const value = params.get(name);
  if (!value || value.trim() === "") {
    return fail(`Missing required query parameter: ${name}`);
  }
  return value;
}
