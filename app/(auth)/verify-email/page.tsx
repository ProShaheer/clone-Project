import EmailVerificationForm from "./email-verification-form";

export const instant = false;

export default async function EmailVerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;

  return <EmailVerificationForm hasError={status === "error"} />;
}
