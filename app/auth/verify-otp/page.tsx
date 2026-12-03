import { cookies } from "next/headers";
import VerifyOtpForm from "./verify-otp-form";

export const instant = false;

export default async function VerifyOTPPage() {
  const email = (await cookies()).get("password-reset-email")?.value ?? "";

  return <VerifyOtpForm email={email} />;
}
