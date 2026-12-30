import type { ApiResponse } from "@/lib/types";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: unknown,
  ) {
    super(message);
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type"))
    headers.set("Content-Type", "application/json");
  const response = await fetch(`/api/vaultpay${path}`, {
    ...options,
    headers,
    credentials: "include",
    cache: "no-store",
  });
  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : null;
  if (!response.ok)
    throw new ApiError(
      body?.message || "The request could not be completed",
      response.status,
      body?.data,
    );
  return body as ApiResponse<T>;
}

export const jsonBody = (value: unknown) => JSON.stringify(value);

export type SignupCode = { email: string; otp: string };

// Keep the signup code in memory while navigating to verification.
let signupCode: SignupCode | null = null;

export function setSignupCode(code: SignupCode | null) {
  signupCode = code;
}

export function getSignupCode(email: string) {
  return signupCode?.email === email ? signupCode.otp : "";
}

export const idempotencyKey = () =>
  globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
export const money = (value: number | string = 0, currency = "NGN") =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(Number(value));
export const dateTime = (value: string) =>
  new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
export const accountMask = (value: string) =>
  value ? `${value.slice(0, 3)}•••${value.slice(-4)}` : "—";
