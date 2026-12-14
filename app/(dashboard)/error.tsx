"use client";
import { useEffect } from "react";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);
    return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
            <h2 className="text-2xl font-bold text-red-600">
                Something went wrong!
            </h2>

            <p className="mt-2 text-sm text-slate-600">
                We couldn&apos;t load this page. Please try again.
            </p>

            <button
                onClick={() => reset()}
                className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
                Try again
            </button>
        </div>
    );
}
