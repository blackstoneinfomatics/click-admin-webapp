
"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import Loader from "@/components/shared/loader";

function ResetPasswordForm() {
    const searchParams = useSearchParams();
    const token = searchParams.get("token") ?? "";

    const { resetPassword } = useAuth();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    // Page-level reset password callback
    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (loading) return;

        setError("");

        if (!token.trim()) {
            setError("Reset token is missing. Please request a new reset link.");
            return;
        }

        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            await resetPassword(token, password);
            setSuccess(true);
        } catch (err) {
            console.error("Password reset failed:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to reset password. Your link may have expired."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="relative min-h-dvh w-full overflow-hidden bg-[#7775c9] lg:h-dvh lg:min-h-0">
            {/* Left image section */}
            <section
                className="relative flex min-h-[420px] flex-col justify-between overflow-hidden bg-cover bg-center bg-no-repeat px-7 py-8 sm:px-12 sm:py-10 lg:absolute lg:inset-y-0 lg:left-0 lg:h-full lg:w-[58%] lg:px-14 lg:py-12"
                style={{ backgroundImage: "url('/taxi-hero.png')" }}
            >
                <div className="absolute inset-0 bg-gradient-to-br from-[#34306f]/75 via-[#5550a0]/45 to-[#777eea]/55" />

                <div className="absolute inset-0 bg-gradient-to-t from-[#242044]/65 via-transparent to-[#242044]/20" />

                <div className="relative z-10">
                    <h1 className="text-2xl font-bold tracking-wide text-white">
                        CLICK BIKE
                    </h1>

                    <p className="mt-1 text-sm tracking-[0.25em] text-white/75">
                        SERVICE
                    </p>
                </div>

                <div className="relative z-10 max-w-lg py-12 lg:py-0">
                    <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-white/75">
                        Welcome to Click Bike
                    </p>

                    <h2 className="text-4xl font-bold leading-tight text-white sm:text-5xl">
                        Manage your
                        <br />
                        service with
                        <br />
                        confidence.
                    </h2>

                    <p className="mt-6 max-w-md text-base leading-7 text-white/80">
                        Your complete platform for managing rides, drivers, customers and
                        services.
                    </p>
                </div>

                <p className="relative z-10 text-xs text-white/70">
                    © {new Date().getFullYear()} Click Bike Service. All rights reserved.
                </p>
            </section>

            {/* Right form section */}
            <section className="relative z-20 flex min-h-[600px] items-center justify-center bg-white px-6 py-12 sm:px-12 lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[53%] lg:rounded-l-[160px] lg:px-16 lg:py-10">
                <div className="w-full max-w-md">
                    <div className="mb-10">
                        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#7775c9]">
                            Account Security
                        </p>

                        <h1 className="text-3xl font-bold text-[#17152f] sm:text-4xl">
                            Reset Password
                        </h1>

                        <p className="mt-4 text-sm leading-6 text-gray-500">
                            Create a new password for your Click Bike administrator account.
                        </p>
                    </div>

                    {success ? (
                        <div className="space-y-6">
                            <div
                                role="status"
                                aria-live="polite"
                                className="rounded-xl bg-green-50 p-4 text-sm leading-6 text-green-700"
                            >
                                Your password has been reset successfully. You can now log in
                                using your new password.
                            </div>

                            <Link
                                href="/login"
                                className="block w-full rounded-xl bg-[#7775c9] px-5 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-[#625fb5]"
                            >
                                Go to Login
                            </Link>
                        </div>
                    ) : (
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5"
                        >
                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-2 block text-sm font-semibold text-gray-700"
                                >
                                    New Password
                                </label>

                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    minLength={8}
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        setError("");
                                    }}
                                    placeholder="Enter new password"
                                    autoComplete="new-password"
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition focus:border-[#7775c9] focus:ring-2 focus:ring-[#7775c9]/20"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="confirmPassword"
                                    className="mb-2 block text-sm font-semibold text-gray-700"
                                >
                                    Confirm Password
                                </label>

                                <input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type="password"
                                    required
                                    minLength={8}
                                    value={confirmPassword}
                                    onChange={(e) => {
                                        setConfirmPassword(e.target.value);
                                        setError("");
                                    }}
                                    placeholder="Confirm new password"
                                    autoComplete="new-password"
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition focus:border-[#7775c9] focus:ring-2 focus:ring-[#7775c9]/20"
                                />
                            </div>

                            {/* Error message */}
                            {error && (
                                <p
                                    role="alert"
                                    aria-live="polite"
                                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                                >
                                    {error}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={loading || !token}
                                className="w-full rounded-xl bg-[#7775c9] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#7775c9]/20 transition hover:bg-[#625fb5] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? (
                                    <Loader label="Resetting..." size="sm" inline />
                                ) : (
                                    "Reset Password"
                                )}
                            </button>
                        </form>
                    )}

                    {!success && (
                        <div className="mt-8 text-center">
                            <Link
                                href="/login"
                                className="text-sm font-semibold text-[#7775c9] transition hover:text-[#5550a0]"
                            >
                                ← Back to Login
                            </Link>
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-dvh items-center justify-center bg-white">
                    <Loader label="Loading reset form..." />
                </main>
            }
        >
            <ResetPasswordForm />
        </Suspense>
    );
}
