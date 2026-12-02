"use client";

import { useState } from "react";

export default function VerifyOTPPage() {
  const [otp, setOtp] = useState("");
  const [resendTime, setResendTime] = useState(60);
  const [canResend, setCanResend] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);

  // Countdown for resend
  useEffect(() => {
    if (canResend && resendTime > 0) {
      const timer = setTimeout(() => {
        setResendTime(resendTime - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [canResend, resendTime]);

  if (resendTime === 0) {
    setCanResend(true);
    setResendTime(60);
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Simulate OTP verification
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsVerified(true);
  };

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    setCanResend(false);
    setError(null);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setCanResend(true);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-800 to-purple-600 p-8 sm:p-12 flex items-center justify-center">
      <div className="bg-gradient from-white via-gray-50 to-gray-100 rounded-2xl shadow-2xl max-w-md w-full">
        <h1 className="text-2xl font-bold text-white mb-6 text-center">
          Verify OTP
        </h1>

        {isVerified && (
          <div className="bg-slate-100 border border-slate-300 rounded-lg p-6 text-center">
            <p className="text-2xl font-bold text-slate-600 mb-2">Verified!</p>
            <p className="text-slate-500">
              Your OTP has been verified successfully.
            </p>
            <a href="/dashboard" className="mt-4 text-slate-500 hover:text-slate-600 font-medium">
              Continue to dashboard
            </a>
          </div>
        )}

        {!isVerified && (
          <form
            className="space-y-4"
            onSubmit={handleVerify}
          >
            <div>
              <label className="block text-sm font-medium text-slate-500 mb-2">
                Enter OTP code
              </label>
              <div className="flex space-x-2">
                {[1, 2, 3, 4, 5, 6].map((digit) => (
                  <input
                    key={digit}
                    type="number"
                    value={otp[digit - 1] || ""}
                    onChange={(e) =>
                      setOtp(
                        otp.slice(0, digit - 1) + e.target.value + otp.slice(digit)
                      )
                    }
                    maxLength={1}
                    className="w-10 rounded-lg border border-slate-300 px-3 py-3 text-center text-sm font-medium shadow-sm focus:ring-slate-200 focus:border-slate-400"
                  />
                ))}
              </div>
            </div>

            <div>
              <button
                type="submit"
                className="w-full rounded-lg bg-slate-600 px-6 py-3 text-sm font-medium text-white shadow-sm hover:bg-slate-500 transition-colors"
              >
                Verify OTP
              </button>
            </div>

            {canResend && !isVerified && (
              <p className="mt-4 text-center text-slate-400">
                <button
                  onClick={handleResend}
                  className="text-slate-500 hover:text-slate-600 font-medium cursor-pointer"
                >
                  Resend OTP in {resendTime}s
                </button>
              </p>
            )}

            {error && (
              <div className="bg-slate-100 border border-slate-300 rounded-lg p-4 text-slate-500">
                <p className="font-medium">{error}</p>
              </div>
            )}

            <p className="mt-6 text-center text-slate-400">
              <a href="/signin" className="text-slate-500 hover:text-slate-600 font-medium">
                Back to sign in
              </a>
            </p>
          </form>
        )}
      </div>
    </main>
  );
}