"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { AuthActionState } from "@/lib/auth-action-state";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function readFormValue(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getEmailDeliveryErrorMessage(message: string) {
  if (/email address not authorized|email_address_not_authorized/i.test(message)) {
    return "Supabase's built-in email service only sends to project team members. Configure custom SMTP in Supabase Auth settings to send verification emails to other addresses.";
  }
  return message;
}

async function getEmailCallbackUrl(nextPath: string) {
  const origin = (await headers()).get("origin");
  if (!origin) {
    throw new Error("Could not determine this website's address.");
  }

  const callbackUrl = new URL("/auth/callback", origin);
  callbackUrl.searchParams.set("next", nextPath);
  return callbackUrl.toString();
}

export async function signInAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = readFormValue(formData, "email").trim().toLowerCase();
  const password = readFormValue(formData, "password");

  if (!isValidEmail(email)) {
    return { error: "Enter a valid email address." };
  }
  if (!password) {
    return { error: "Enter your password." };
  }

  let signInError: string | null = null;
  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    signInError = error?.message ?? null;
  } catch (cause) {
    console.error("Supabase sign-in failed.", cause);
    signInError = "Could not connect to sign-in. Please try again.";
  }

  if (signInError) {
    return { error: signInError };
  }

  redirect("/");
}

export async function signUpAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const name = readFormValue(formData, "name").trim();
  const email = readFormValue(formData, "email").trim().toLowerCase();
  const password = readFormValue(formData, "password");

  if (name.length < 2) {
    return { error: "Enter a name with at least 2 characters." };
  }
  if (name.length > 80) {
    return { error: "Your name must be 80 characters or fewer." };
  }
  if (!isValidEmail(email)) {
    return { error: "Enter a valid email address." };
  }
  if (email.length > 254) {
    return { error: "Your email address is too long." };
  }
  if (password.trim().length === 0 || password.length < 8) {
    return { error: "Choose a password with at least 8 characters." };
  }
  if (password.length > 128) {
    return { error: "Your password must be 128 characters or fewer." };
  }

  let signUpError: string | null = null;
  let hasSession = false;
  try {
    const supabase = await createSupabaseServerClient();
    const emailRedirectTo = await getEmailCallbackUrl("/");
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: name },
        emailRedirectTo,
      },
    });
    signUpError = error
      ? getEmailDeliveryErrorMessage(error.message)
      : null;
    hasSession = Boolean(data.session);
  } catch (cause) {
    console.error("Supabase sign-up failed.", cause);
    signUpError =
      cause instanceof Error
        ? cause.message
        : "Could not create your account. Please try again.";
  }

  if (signUpError) {
    return { error: signUpError };
  }

  redirect(hasSession ? "/" : "/auth/email-verify");
}

export async function resendVerificationAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = readFormValue(formData, "email").trim().toLowerCase();
  if (!isValidEmail(email)) {
    return { error: "Enter the email address you signed up with." };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const emailRedirectTo = await getEmailCallbackUrl("/");
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo },
    });

    if (error) {
      return { error: getEmailDeliveryErrorMessage(error.message) };
    }

    return { success: "A new verification email has been sent." };
  } catch (cause) {
    console.error("Could not resend the verification email.", cause);
    return {
      error:
        cause instanceof Error
          ? cause.message
          : "Could not send the email. Please try again.",
    };
  }
}

export async function requestPasswordResetAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = readFormValue(formData, "email").trim().toLowerCase();
  if (!isValidEmail(email)) {
    return { error: "Enter a valid email address." };
  }
  if (email.length > 254) {
    return { error: "Your email address is too long." };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const emailRedirectTo = await getEmailCallbackUrl("/auth/update-password");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: emailRedirectTo,
    });

    if (error) {
      return { error: error.message };
    }
  } catch (cause) {
    console.error("Could not request a password reset.", cause);
    return {
      error:
        cause instanceof Error
          ? cause.message
          : "Could not request a password reset. Please try again.",
    };
  }

  const cookieStore = await cookies();
  cookieStore.set("password-reset-email", email, {
    httpOnly: true,
    maxAge: 10 * 60,
    path: "/auth/verify-otp",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  redirect("/auth/verify-otp");
}

export async function verifyPasswordResetOtpAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = readFormValue(formData, "email").trim().toLowerCase();
  const token = readFormValue(formData, "token").trim();

  if (!isValidEmail(email)) {
    return { error: "Enter the email address where the reset code was sent." };
  }
  if (!/^\d{6,8}$/.test(token)) {
    return { error: "Enter the verification code from your email." };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "recovery",
    });

    if (error) {
      return {
        error: "That code is invalid or expired. Request a new code and try again.",
      };
    }
    (await cookies()).set("password-reset-email", "", {
      maxAge: 0,
      path: "/auth/verify-otp",
    });
  } catch (cause) {
    console.error("Could not verify the password reset code.", cause);
    return { error: "Could not verify the code. Please try again." };
  }

  redirect("/auth/update-password");
}

export async function resendPasswordResetOtpAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = readFormValue(formData, "email").trim().toLowerCase();
  if (!isValidEmail(email)) {
    return { error: "Enter a valid email address." };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const emailRedirectTo = await getEmailCallbackUrl("/auth/update-password");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: emailRedirectTo,
    });

    if (error) {
      return { error: error.message };
    }

    return {
      success: "If this email belongs to an account, a new reset code was sent.",
    };
  } catch (cause) {
    console.error("Could not resend the password reset code.", cause);
    return { error: "Could not send a new code. Please try again." };
  }
}

export async function updatePasswordAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const password = readFormValue(formData, "password");
  const confirmPassword = readFormValue(formData, "confirmPassword");

  if (password.length < 8 || password.trim().length === 0) {
    return { error: "Choose a password with at least 8 characters." };
  }
  if (password.length > 128) {
    return { error: "Your password must be 128 characters or fewer." };
  }
  if (password !== confirmPassword) {
    return { error: "The passwords do not match." };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: claimsData, error: claimsError } =
      await supabase.auth.getClaims();
    if (claimsError || !claimsData?.claims) {
      return {
        error: "Verify the password reset code from your email, then try again.",
      };
    }

    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      return { error: error.message };
    }

    return {
      success: "Your password was updated. You can now sign in with it.",
    };
  } catch (cause) {
    console.error("Could not update the password.", cause);
    return {
      error:
        cause instanceof Error
          ? cause.message
          : "Could not update your password. Please try again.",
    };
  }
}

export async function signOutAction(
  previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  void previousState;
  void formData;

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      return { error: error.message };
    }
  } catch (cause) {
    console.error("Supabase sign-out failed.", cause);
    return { error: "Could not sign out. Please try again." };
  }

  redirect("/auth/signin");
}
