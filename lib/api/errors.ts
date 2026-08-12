import "server-only";
import { NextResponse } from "next/server";

/**
 * Wraps a route handler so any thrown error is logged server-side (with
 * full detail) but the client only ever receives a generic message — never
 * a stack trace, query text, or connection string that could leak
 * infrastructure details to a public visitor.
 */
export function withApiErrorHandling(
  handler: (request: Request) => Promise<Response>
) {
  return async (request: Request): Promise<Response> => {
    try {
      return await handler(request);
    } catch (error) {
      console.error("[api] Unhandled error:", error);
      return NextResponse.json(
        { error: "Something went wrong processing this request. Please try again." },
        { status: 500 }
      );
    }
  };
}

export class ApiValidationError extends Error {}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function notFound(message: string) {
  return NextResponse.json({ error: message }, { status: 404 });
}
