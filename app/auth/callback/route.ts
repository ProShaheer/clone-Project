import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function getSafeNextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }
  return value;
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const nextPath = getSafeNextPath(url.searchParams.get("next"));
  const isEmailVerification =
    (tokenHash !== null && (type === "signup" || type === "email")) ||
    (code !== null && nextPath === "/");
  const supabase = await createSupabaseServerClient();

  let authError: string | null = null;
  if (tokenHash && (type === "signup" || type === "email")) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    authError = error?.message ?? null;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    authError = error?.message ?? null;
  } else {
    authError = "Missing or unsupported verification token.";
  }

  if (authError) {
    console.error("Could not complete email verification.", authError);
    return NextResponse.redirect(
      new URL("/auth/email-verify?status=error", request.url),
    );
  }

  const destination = new URL(nextPath, request.url);
  if (destination.origin !== request.nextUrl.origin) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  if (isEmailVerification) {
    destination.searchParams.set("notification", "email-verified");
  }
  return NextResponse.redirect(destination);
}
