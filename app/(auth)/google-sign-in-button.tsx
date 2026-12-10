"use client";

export default function GoogleSignInButton() {
  return (
    <div className="mt-6">
      <div className="mb-4 flex items-center gap-3 text-xs text-slate-500">
        <span className="h-px flex-1 bg-slate-200" />
        <span>or continue with</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>
      <button
        type="button"
        disabled
        title="Connect an authentication provider to enable Google sign in"
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span aria-hidden="true" className="text-base font-bold text-blue-600">
          G
        </span>
        Continue with Google
      </button>
    </div>
  );
}
