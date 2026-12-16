import { NextResponse } from "next/server";
import { ZodError } from "zod";

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string>;
}

export function ok<T>(data: T, message = "Request successful", status = 200) {
  return NextResponse.json<ApiSuccessResponse<T>>(
    { success: true, message, data },
    { status }
  );
}

export function created<T>(data: T, message = "Resource created successfully") {
  return ok(data, message, 201);
}

export function fail(
  message: string,
  status = 400,
  errors?: Record<string, string>
) {
  return NextResponse.json<ApiErrorResponse>(
    {
      success: false,
      message,
      ...(errors ? { errors } : {}),
    },
    { status }
  );
}

export function formatZodErrors(error: ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] ? String(issue.path[0]) : "form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

export function handleApiError(error: unknown, fallbackMessage: string) {
  if (error instanceof ZodError) {
    return fail("Validation failed. Please check the submitted fields.", 400, formatZodErrors(error));
  }

  if (error instanceof SyntaxError) {
    return fail("Invalid JSON request body.", 400);
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  ) {
    return fail("A record with that unique value already exists.", 409);
  }

  // Never leak stack traces, database URIs, or internal error details to clients
  return fail(fallbackMessage, 500);
}
