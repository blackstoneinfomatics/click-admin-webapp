
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import Loader from "@/components/shared/loader";
import {
    authService,
    userService,
    type UserProfile,
    type UserGender,
    type UpdateUserProfileRequest,
} from "@click-bike-service/api";

type ProfileForm = {
    firstName: string;
    lastName: string;
    gender: UserGender | "";
    phoneNumber: string;
    dateOfBirth: string;
};

const initialForm: ProfileForm = {
    firstName: "",
    lastName: "",
    gender: "",
    phoneNumber: "",
    dateOfBirth: "",
};

function toDateInputValue(value: string | null) {
    return value ? value.slice(0, 10) : "";
}

function profileToForm(profile: UserProfile): ProfileForm {
    return {
        firstName: profile.firstName ?? "",
        lastName: profile.lastName ?? "",
        gender: profile.gender ?? "",
        phoneNumber: profile.phoneNumber ?? "",
        dateOfBirth: toDateInputValue(profile.dateOfBirth),
    };
}

export default function ProfilePage() {
    const { logout } = useAuth();
    const router = useRouter();

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [form, setForm] = useState<ProfileForm>(initialForm);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [photoPreview, setPhotoPreview] = useState<string | null>(null);

    // Change password state
    const [passwordOpen, setPasswordOpen] = useState(false);
    const [passwordSaving, setPasswordSaving] = useState(false);
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [passwordSuccess, setPasswordSuccess] = useState("");

    // Load profile
    useEffect(() => {
        let mounted = true;

        async function loadProfile() {
            try {
                const response = await userService.getCurrentUser();

                if (!mounted) return;

                setProfile(response.data);
                setForm(profileToForm(response.data));
            } catch (error) {
                console.error("Failed to load profile:", error);

                if (mounted) {
                    setError("Unable to load your profile.");
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        }

        void loadProfile();

        return () => {
            mounted = false;
        };
    }, []);

    // Revoke temporary photo preview URL
    useEffect(() => {
        return () => {
            if (photoPreview) {
                URL.revokeObjectURL(photoPreview);
            }
        };
    }, [photoPreview]);

    function handleChange(
        field: keyof ProfileForm,
        value: string,
    ) {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));

        setError("");
        setSuccess("");
    }

    // Profile photo preview only.
    // Actual upload requires a backend upload API.
    function handlePhotoChange(
        event: React.ChangeEvent<HTMLInputElement>,
    ) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (
            !file.type.startsWith("image/") ||
            file.size > 5 * 1024 * 1024
        ) {
            setError("Please select a valid image under 5MB.");
            event.target.value = "";
            return;
        }

        setPhotoPreview(URL.createObjectURL(file));
    }

    // Update profile
    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (saving) return;

        setSaving(true);
        setError("");
        setSuccess("");

        const payload: UpdateUserProfileRequest = {
            firstName: form.firstName.trim(),
            lastName: form.lastName.trim(),

            ...(form.gender
                ? { gender: form.gender }
                : {}),

            ...(form.dateOfBirth
                ? {
                    dateOfBirth: new Date(
                        `${form.dateOfBirth}T00:00:00.000Z`,
                    ).toISOString(),
                }
                : {}),
        };

        try {
            await userService.updateCurrentUser(payload);

            const response = await userService.getCurrentUser();

            setProfile(response.data);
            setForm(profileToForm(response.data));
            setPhotoPreview(null);

            setSuccess("Profile updated successfully.");
        } catch (error) {
            console.error("Failed to update profile:", error);

            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to update your profile. Please try again.",
            );
        } finally {
            setSaving(false);
        }
    }

    // Change password
    async function handleChangePassword(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (passwordSaving) return;

        setPasswordError("");
        setPasswordSuccess("");

        if (!currentPassword.trim()) {
            setPasswordError("Please enter your current password.");
            return;
        }

        if (
            newPassword.length < 8 ||
            newPassword.length > 64
        ) {
            setPasswordError(
                "New password must be between 8 and 64 characters.",
            );
            return;
        }

        const passwordPattern =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=])[A-Za-z\d@$!%*?&#^()_+\-=]+$/;

        if (!passwordPattern.test(newPassword)) {
            setPasswordError(
                "Password must contain uppercase, lowercase, number and special character.",
            );
            return;
        }

        setPasswordSaving(true);

        try {
            await authService.changePassword({
                currentPassword,
                newPassword,
            });

            setCurrentPassword("");
            setNewPassword("");
            setPasswordOpen(false);

            // Backend clears authentication cookies after password change.
            // Clear frontend auth state and redirect to login.
            try {
                await logout();
            } catch (logoutError) {
                console.warn(
                    "Logout request after password change failed:",
                    logoutError,
                );
            }

            router.replace("/login");
            router.refresh();
        } catch (error) {
            console.error("Failed to change password:", error);

            setPasswordError(
                error instanceof Error
                    ? error.message
                    : "Unable to change password. Please check your current password.",
            );
        } finally {
            setPasswordSaving(false);
        }
    }

    function handleCancelPasswordChange() {
        setPasswordOpen(false);
        setCurrentPassword("");
        setNewPassword("");
        setPasswordError("");
        setPasswordSuccess("");
    }

    async function handleLogout() {
        try {
            await logout();
        } finally {
            router.replace("/login");
        }
    }

    if (loading) {
        return (
            <div className="flex justify-center p-8">
                <Loader label="Loading profile..." />
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="p-8 text-red-400">
                {error || "Failed to load profile."}
            </div>
        );
    }

    const initials = (
        `${profile.firstName?.[0] ?? ""}${profile.lastName?.[0] ?? ""}`
    ).toUpperCase();

    const profilePhoto = photoPreview || profile.avatarUrl || null;

    return (
        <div className="space-y-6">
            {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                    {error}
                </div>
            )}

            {success && (
                <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm text-blue-400">
                    {success}
                </div>
            )}

            {/* TOP BANNER CARD */}
            <div className="relative overflow-hidden rounded-2xl bg-[#111827] shadow-xl ring-1 ring-slate-800">
                <div className="flex flex-col gap-6 px-6 pb-6 pt-0 sm:flex-row sm:items-end sm:justify-between">
                    {/* Avatar and information */}
                    <div className="-mt-12 flex flex-col items-center gap-5 sm:flex-row sm:items-end">
                        <div className="relative">
                            {profilePhoto ? (
                                <img
                                    src={profilePhoto}
                                    alt="Profile"
                                    className="h-28 w-28 rounded-2xl border-4 border-[#111827] object-cover shadow-xl"
                                />
                            ) : (
                                <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-[#111827] bg-indigo-600 text-3xl font-bold text-white shadow-xl">
                                    {initials || "SA"}
                                </div>
                            )}

                            <label className="absolute bottom-1 right-1 cursor-pointer rounded-full bg-slate-800 p-1.5 shadow-md ring-1 ring-slate-700 hover:bg-slate-700">
                                <svg
                                    className="h-4 w-4 text-slate-300"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                                    />
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                                    />
                                </svg>

                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handlePhotoChange}
                                    className="hidden"
                                />
                            </label>
                        </div>

                        <div className="pb-2 text-center sm:text-left">
                            <h2 className="text-2xl font-bold text-white">
                                {profile.displayName}
                            </h2>

                            <p className="text-sm font-medium text-indigo-400">
                                {profile.role?.name}
                            </p>
                        </div>
                    </div>

                    {/* Account details */}
                    <div className="mt-4 sm:mt-6 sm:max-w-xs sm:border-l sm:border-slate-700/50 sm:pb-2 sm:pl-6">
                        <h3 className="text-sm font-bold text-white">
                            Account Details
                        </h3>

                        <div className="mt-2 space-y-1 text-xs text-slate-400">
                            <p>Email: {profile.email}</p>
                            <p>User Code: {profile.userCode}</p>
                            <p>
                                Status:{" "}
                                <span className="text-emerald-400">
                                    {profile.status || "Active"}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* TWO COLUMN GRID */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* LEFT COLUMN: Contact Information */}
                <div className="rounded-2xl bg-[#111827] p-6 shadow-xl ring-1 ring-slate-800">
                    <h2 className="mb-6 text-lg font-semibold text-white">
                        Contact Information
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                    First Name
                                </label>

                                <input
                                    required
                                    value={form.firstName}
                                    onChange={(e) =>
                                        handleChange("firstName", e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-700 bg-[#1E293B] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                    Last Name
                                </label>

                                <input
                                    required
                                    value={form.lastName}
                                    onChange={(e) =>
                                        handleChange("lastName", e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-700 bg-[#1E293B] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                Your Email
                            </label>

                            <input
                                value={profile.email}
                                readOnly
                                className="w-full cursor-not-allowed rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-500"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                Phone Number
                            </label>

                            <input
                                type="tel"
                                value={form.phoneNumber}
                                onChange={(e) =>
                                    handleChange("phoneNumber", e.target.value)
                                }
                                placeholder="Enter number"
                                className="w-full rounded-lg border border-slate-700 bg-[#1E293B] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                            />

                            <p className="mt-1 text-xs text-slate-500">
                                Phone number is not included in the profile update
                                request until the backend supports it.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                    Gender
                                </label>

                                <select
                                    value={form.gender}
                                    onChange={(e) =>
                                        handleChange("gender", e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-700 bg-[#1E293B] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                >
                                    <option value="">Select</option>
                                    <option value="MALE">Male</option>
                                    <option value="FEMALE">Female</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                                    Date of Birth
                                </label>

                                <input
                                    type="date"
                                    value={form.dateOfBirth}
                                    onChange={(e) =>
                                        handleChange("dateOfBirth", e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-700 bg-[#1E293B] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 [color-scheme:dark]"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end pt-2">
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:opacity-50"
                            >
                                {saving ? (
                                    <Loader label="Saving profile..." size="sm" inline />
                                ) : (
                                    "Save Profile"
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* RIGHT COLUMN: Account Settings */}
                <div className="flex flex-col justify-between rounded-2xl bg-[#111827] p-6 shadow-xl ring-1 ring-slate-800">
                    <div>
                        <h2 className="mb-6 text-lg font-semibold text-white">
                            Account Settings
                        </h2>

                        <div className="space-y-4">
                            {/* Change Password */}
                            <div className="rounded-xl bg-[#1E293B] p-4 ring-1 ring-slate-700/50">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-white">
                                            Change Password
                                        </p>

                                        <p className="mt-0.5 text-xs text-slate-400">
                                            Update your login credentials.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setPasswordOpen((open) => !open);
                                            setPasswordError("");
                                            setPasswordSuccess("");
                                        }}
                                        className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-medium text-slate-200 ring-1 ring-slate-700 hover:bg-slate-700"
                                    >
                                        {passwordOpen ? "Close" : "Update"}
                                    </button>
                                </div>

                                {passwordOpen && (
                                    <form
                                        onSubmit={handleChangePassword}
                                        className="mt-5 space-y-4"
                                    >
                                        {passwordError && (
                                            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                                                {passwordError}
                                            </div>
                                        )}

                                        {passwordSuccess && (
                                            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400">
                                                {passwordSuccess}
                                            </div>
                                        )}

                                        <div>
                                            <label
                                                htmlFor="currentPassword"
                                                className="mb-1.5 block text-xs font-medium text-slate-400"
                                            >
                                                Current Password
                                            </label>

                                            <input
                                                id="currentPassword"
                                                type="password"
                                                autoComplete="current-password"
                                                required
                                                value={currentPassword}
                                                onChange={(e) => {
                                                    setCurrentPassword(e.target.value);
                                                    setPasswordError("");
                                                }}
                                                className="w-full rounded-lg border border-slate-700 bg-[#0F172A] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                                placeholder="Enter current password"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="newPassword"
                                                className="mb-1.5 block text-xs font-medium text-slate-400"
                                            >
                                                New Password
                                            </label>

                                            <input
                                                id="newPassword"
                                                type="password"
                                                autoComplete="new-password"
                                                required
                                                minLength={8}
                                                maxLength={64}
                                                value={newPassword}
                                                onChange={(e) => {
                                                    setNewPassword(e.target.value);
                                                    setPasswordError("");
                                                }}
                                                className="w-full rounded-lg border border-slate-700 bg-[#0F172A] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                                placeholder="Enter new password"
                                            />

                                            <p className="mt-2 text-xs leading-5 text-slate-500">
                                                8–64 characters. Include uppercase,
                                                lowercase, number and special
                                                character.
                                            </p>
                                        </div>

                                        <div className="flex justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={handleCancelPasswordChange}
                                                disabled={passwordSaving}
                                                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-medium text-slate-300 ring-1 ring-slate-700 hover:bg-slate-700 disabled:opacity-50"
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                type="submit"
                                                disabled={passwordSaving}
                                                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                                            >
                                                {passwordSaving ? (
                                                    <Loader label="Changing password..." size="sm" inline />
                                                ) : (
                                                    "Change Password"
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>

                            {/* Logout */}
                            <div className="flex items-center justify-between rounded-xl bg-[#1E293B] p-4 ring-1 ring-slate-700/50">
                                <div>
                                    <p className="text-sm font-medium text-red-400">
                                        Logout
                                    </p>

                                    <p className="mt-0.5 text-xs text-slate-400">
                                        Sign out of your account.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="rounded-lg bg-red-500/10 px-4 py-2 text-xs font-medium text-red-400 ring-1 ring-red-500/20 hover:bg-red-500/20"
                                >
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Decorative account activity chart */}
                    <div className="mt-8 rounded-xl bg-[#1E293B] p-5 ring-1 ring-slate-700/50">
                        <p className="mb-4 text-xs font-medium text-slate-400">
                            Account Activity
                        </p>

                        <div className="flex h-24 items-end gap-2">
                            <div
                                className="w-full rounded-t-sm bg-indigo-900/50"
                                style={{ height: "40%" }}
                            />
                            <div
                                className="w-full rounded-t-sm bg-indigo-800/60"
                                style={{ height: "60%" }}
                            />
                            <div
                                className="w-full rounded-t-sm bg-indigo-600"
                                style={{ height: "80%" }}
                            />
                            <div
                                className="w-full rounded-t-sm bg-indigo-700"
                                style={{ height: "50%" }}
                            />
                            <div
                                className="w-full rounded-t-sm bg-blue-500"
                                style={{ height: "100%" }}
                            />
                        </div>

                        <p className="mt-3 text-[10px] text-slate-500">
                            Data represents account interactions.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
