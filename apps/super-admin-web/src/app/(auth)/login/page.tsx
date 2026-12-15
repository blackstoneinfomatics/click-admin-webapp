
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import Loader from "@/components/shared/loader";

export default function LoginPage() {
    const router = useRouter();
    const { login, loading } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Login page callback
    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (submitting || loading) return;

        setError("");
        setSubmitting(true);

        try {
            await login(email.trim(), password);

            router.replace("/dashboard");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to sign in. Please try again.",
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="relative min-h-dvh w-full overflow-hidden bg-[#999cf4] lg:h-dvh lg:min-h-0">
            {/* LEFT IMAGE PANEL */}
            <section
                className="relative flex min-h-[500px] flex-col justify-between overflow-hidden bg-[#7775c9] bg-cover bg-center bg-no-repeat px-7 py-8 sm:px-12 sm:py-10 lg:absolute lg:inset-y-0 lg:left-0 lg:h-full lg:w-[58%] lg:px-14 lg:py-12"
                style={{
                    backgroundImage: "url('/login-page-image.jpg')",
                }}
            >
                <div className="absolute inset-0 bg-gradient-to-br from-[#34306f]/75 via-[#5550a0]/45 to-[#777eea]/55" />

                <div className="relative z-10 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/30 bg-white/20 text-2xl font-black text-white backdrop-blur-md">
                        C
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-white">
                            Click
                        </h1>

                        <p className="text-[10px] font-semibold tracking-[0.25em] text-white/80">
                            SUPER ADMIN PORTAL
                        </p>
                    </div>
                </div>

                <div className="relative z-10 mt-12 max-w-xl lg:mt-0">
                    <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-white/80">
                        Welcome to Click
                    </p>

                    <h2 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl xl:text-6xl">
                        Smarter Rides.
                        <br />
                        Better Business.
                    </h2>

                    <p className="mt-5 max-w-md text-sm leading-7 text-white/90 sm:text-base">
                        Manage your rides, drivers, customers and mobility
                        operations from one powerful platform.
                    </p>
                </div>
            </section>

            {/* RIGHT LOGIN PANEL */}
            <section
                className="relative z-20 flex min-h-[650px] w-full items-center justify-center bg-white px-6 py-12 sm:px-12 lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[53%] lg:rounded-l-[160px] lg:shadow-[-25px_0_60px_rgba(40,35,100,0.08)] lg:px-14 xl:px-20"
            >
                <div className="w-full max-w-[430px]">
                    {/* Mobile brand */}
                    <div className="mb-9 flex items-center gap-3 lg:hidden">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 text-xl font-bold text-white">
                            C
                        </div>

                        <div>
                            <h1 className="text-xl font-bold text-slate-900">
                                Click
                            </h1>

                            <p className="text-[10px] font-semibold tracking-widest text-slate-500">
                                SUPER ADMIN PORTAL
                            </p>
                        </div>
                    </div>

                    <div className="mb-9">
                        <h2 className="text-3xl font-bold tracking-tight text-[#25253a] sm:text-4xl">
                            Welcome to Click
                        </h2>

                        <p className="mt-3 text-sm text-slate-500">
                            Let's get you started.
                        </p>

                        <p className="mt-6 text-sm text-slate-500">
                            Sign in to access your administrator account.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >
                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-semibold text-[#353548]"
                            >
                                Email Address
                            </label>

                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                autoComplete="username"
                                value={email}
                                onChange={(event) => {
                                    setEmail(event.target.value);
                                    setError("");
                                }}
                                placeholder="admin@clickbike.com"
                                className="h-12 w-full rounded-lg border border-slate-200 bg-[#fafaff] px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-semibold text-[#353548]"
                            >
                                Password
                            </label>

                            <div className="relative">
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    required
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(event) => {
                                        setPassword(event.target.value);
                                        setError("");
                                    }}
                                    placeholder="Enter your password"
                                    className="h-12 w-full rounded-lg border border-slate-200 bg-[#fafaff] px-4 pr-16 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword((previous) => !previous)
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-violet-500 hover:text-blue-600"
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        {/* Forgot password */}
                        <div className="flex justify-end">
                            <Link
                                href="/forgot-password"
                                className="text-sm font-semibold text-violet-500 transition hover:text-blue-600"
                            >
                                Forgot Password?
                            </Link>
                        </div>

                        {/* Error */}
                        {error && (
                            <div
                                role="alert"
                                aria-live="polite"
                                className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600"
                            >
                                {error}
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={submitting || loading}
                            className="flex h-12 w-full items-center justify-center rounded-lg bg-gradient-to-r from-[#999cf4] to-[#777eea] text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting || loading ? (
                                <Loader
                                    label={submitting ? "Signing In..." : "Checking session..."}
                                    size="sm"
                                    inline
                                />
                            ) : (
                                "Sign In"
                            )}
                        </button>
                    </form>
                </div>
            </section>
        </main>
    );
}
