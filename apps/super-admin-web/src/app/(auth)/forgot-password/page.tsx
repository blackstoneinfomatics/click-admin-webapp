
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/providers/auth-provider";
import Loader from "@/components/shared/loader";

export default function ForgotPasswordPage() {
    const { forgotPassword } = useAuth();

    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Page-level forgot password callback
    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (loading) return;

        const trimmedEmail = email.trim();

        if (!trimmedEmail) {
            setError("Please enter your email address.");
            return;
        }

        setLoading(true);
        setMessage("");
        setError("");

        try {
            const responseMessage = await forgotPassword(trimmedEmail);

            setMessage(
                responseMessage ||
                "If an account exists with this email, a password reset link will be sent."
            );
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to send reset link. Please try again."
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
                        Your complete platform for managing rides, drivers,
                        customers and services.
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
                            Account Recovery
                        </p>

                        <h1 className="text-3xl font-bold text-[#17152f] sm:text-4xl">
                            Forgot Password?
                        </h1>

                        <p className="mt-4 text-sm leading-6 text-gray-500">
                            Enter your registered email address and we&apos;ll send you a
                            link to reset your password.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6"
                    >
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-semibold text-gray-700"
                            >
                                Email Address
                            </label>

                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                autoComplete="email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setMessage("");
                                    setError("");
                                }}
                                placeholder="Enter your email address"
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition focus:border-[#7775c9] focus:ring-2 focus:ring-[#7775c9]/20"
                            />
                        </div>

                        {/* Success message */}
                        {message && (
                            <p
                                role="status"
                                aria-live="polite"
                                className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
                            >
                                {message}
                            </p>
                        )}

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
                            disabled={loading}
                            className="w-full rounded-xl bg-[#7775c9] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#7775c9]/20 transition hover:bg-[#625fb5] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? (
                                <Loader label="Sending..." size="sm" inline />
                            ) : (
                                "Send Reset Link"
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <Link
                            href="/login"
                            className="text-sm font-semibold text-[#7775c9] transition hover:text-[#5550a0]"
                        >
                            ← Back to Login
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
