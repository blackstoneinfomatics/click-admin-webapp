"use client";

import { useState, useEffect, type FormEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    getCountries,
    getStatesOfCountry,
    getCitiesOfState,
} from "@countrystatecity/countries-browser";

import Loader from "@/components/shared/loader";
import type { SelectedMapPlace } from "@/components/common/service-map/ServiceAreaMap";
import {
    ServiceAreaFormValues,
    DEFAULT_SERVICE_AREA_FORM,
} from "@/app/services/_types/service.types";
import {
    serviceAreaService,
    type ServicePoint,
    type WeeklyWorkingSchedule,
    type DailyWorkingHours,
} from "@click-bike-service/api";

import {
    WEEKDAYS,
    buildDefaultSchedule,
    toOperatingHoursArray,
} from "@/features/services/constants";
import {
    buildBoundaryPayload,
    validateServicePoints,
} from "@/features/services/utils/boundary";

const ServiceAreaMap = dynamic(
    () => import("@/components/common/service-map/ServiceAreaMap"),
    {
        ssr: false,
        loading: () => (
            <div className="flex h-130 items-center justify-center rounded-2xl border border-slate-800 bg-[#111B2D]">
                <Loader label="Loading map..." />
            </div>
        ),
    }
);

function InputField({
    label,
    value,
    onChange,
    placeholder,
    required = false,
    readOnly = false,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    required?: boolean;
    readOnly?: boolean;
}) {
    return (
        <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">
                {label}
                {required && <span className="ml-1 text-rose-400">*</span>}
            </span>
            <input
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                required={required}
                readOnly={readOnly}
                className={`h-11 w-full rounded-xl border border-slate-700 bg-[#0C1321] px-3.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500 ${readOnly ? "cursor-not-allowed opacity-70" : ""
                    }`}
            />
        </label>
    );
}

function extractMessage(e: any, fallback: string): string {
    const msg = e?.response?.data?.message ?? e?.message ?? fallback;
    return Array.isArray(msg) ? msg.join(", ") : String(msg);
}

export default function CreateServiceAreaPage() {
    const router = useRouter();

    const [form, setForm] = useState<ServiceAreaFormValues>({
        ...DEFAULT_SERVICE_AREA_FORM,
    });

    const [countries, setCountries] = useState<{ name: string; iso2: string }[]>([]);
    const [states, setStates] = useState<{ name: string; iso2: string }[]>([]);
    const [cities, setCities] = useState<{ name: string }[]>([]);
    const [loadingOptions, setLoadingOptions] = useState({
        countries: true,
        states: false,
        cities: false,
    });

    const [selectedPlace, setSelectedPlace] = useState<SelectedMapPlace | null>(null);

    const [servicePoints, setServicePoints] = useState<ServicePoint[]>([]);
    const [activeServicePointId, setActiveServicePointId] = useState<string | null>(null);

    const [weeklySchedule, setWeeklySchedule] = useState<WeeklyWorkingSchedule>(
        buildDefaultSchedule()
    );

    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        getCountries()
            .then((data) => setCountries(data))
            .catch(console.error)
            .finally(() => setLoadingOptions((prev) => ({ ...prev, countries: false })));
    }, []);

    function updateField<K extends keyof ServiceAreaFormValues>(
        key: K,
        value: ServiceAreaFormValues[K]
    ) {
        setForm((current) => ({
            ...current,
            [key]: value,
        }));
    }

    const updateDay = (
        key: keyof WeeklyWorkingSchedule,
        patch: Partial<DailyWorkingHours>
    ) => {
        setWeeklySchedule((prev) => ({
            ...prev,
            [key]: { ...prev[key], ...patch },
        }));
    };

    const handleCountryChange = async (iso2: string) => {
        const country = countries.find((c) => c.iso2 === iso2);
        setForm((prev) => ({
            ...prev,
            country: country?.name || "",
            countryCode: iso2,
            state: "",
            stateCode: "",
            city: "",
        }));
        setStates([]);
        setCities([]);

        if (iso2) {
            setLoadingOptions((prev) => ({ ...prev, states: true }));
            try {
                const data = await getStatesOfCountry(iso2);
                setStates(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoadingOptions((prev) => ({ ...prev, states: false }));
            }
        }
    };

    const handleStateChange = async (iso2: string) => {
        const state = states.find((s) => s.iso2 === iso2);
        setForm((prev) => ({
            ...prev,
            state: state?.name || "",
            stateCode: iso2,
            city: "",
        }));
        setCities([]);

        if (iso2) {
            setLoadingOptions((prev) => ({ ...prev, cities: true }));
            try {
                const data = await getCitiesOfState(form.countryCode, iso2);
                setCities(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoadingOptions((prev) => ({ ...prev, cities: false }));
            }
        }
    };

    function handlePlaceSelect(place: SelectedMapPlace) {
        setSelectedPlace(place);
        setForm((current) => ({
            ...current,
            country: place.countryName || current.country,
            countryCode: (place.countryCode || current.countryCode).toUpperCase(),
            state: place.state || current.state,
            city: place.city || current.city,
        }));
        setError("");
    }

    function validateForm(): string | null {
        if (!form.name.trim()) return "Service area name is required.";
        if (!form.country.trim()) return "Country is required.";
        if (!form.countryCode.trim()) return "Country code is required.";
        if (!form.state.trim()) return "State is required.";
        if (!form.stateCode.trim()) return "State code is required.";
        if (!form.city.trim()) return "City is required.";
        if (!selectedPlace) return "Please search and select a location on the map.";

        const spValidation = validateServicePoints(servicePoints);
        if (!spValidation.valid) {
            const msg = spValidation.issues
                .map((i) => {
                    if (i.reason === "UNNAMED") return `${i.label}: missing name`;
                    if (i.reason === "TOO_FEW_VERTICES")
                        return `${i.label}: needs at least 3 vertices`;
                    return `${i.label}: ${i.reason}`;
                })
                .join("; ");
            return `Fix the following before saving: ${msg}`;
        }

        if (!form.is24x7) {
            const enabledDays = WEEKDAYS.filter(({ key }) => weeklySchedule[key].enabled);
            if (enabledDays.length === 0) {
                return "Please enable at least one working day (or turn on 24/7).";
            }
            for (const { key, label } of enabledDays) {
                const day = weeklySchedule[key];
                if (!day.startTime || !day.endTime) {
                    return `${label}: open and close times are required.`;
                }
                if (day.startTime >= day.endTime) {
                    return `${label}: close time must be after open time.`;
                }
            }
        }

        return null;
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        setSaving(true);

        try {
            const boundary = buildBoundaryPayload(servicePoints);

            const payload = {
                name: form.name.trim(),
                country: form.country.trim(),
                countryCode: form.countryCode.trim().toUpperCase(),
                state: form.state.trim(),
                stateCode: form.stateCode.trim().toUpperCase(),
                city: form.city.trim(),
                is24x7: form.is24x7,
                boundary,
            };

            // ✅ Uses SERVICE_AREA_ENDPOINTS.CREATE → /admin/service-areas
            const created = await serviceAreaService.create(payload);
            const newId = created?.data?.id;

            if (!form.is24x7 && newId) {
                const operatingHours = toOperatingHoursArray(weeklySchedule);
                await serviceAreaService.updateOperatingHours(newId, {
                    operatingHours,
                });
            }

            router.push("/services");
            router.refresh();
        } catch (saveError: any) {
            console.error("Create failed:", saveError);
            const status =
                saveError?.status ??
                saveError?.statusCode ??
                saveError?.response?.status;
            if (status === 429) {
                setError("Too many creation requests. Please wait a minute and try again.");
            } else {
                setError(extractMessage(saveError, "Could not create the service area."));
            }
        } finally {
            setSaving(false);
        }
    }

    const totalVertices = servicePoints.reduce((s, sp) => s + sp.polygon.length, 0);

    return (
        <div className="min-h-screen bg-[#0C1321] p-4 text-white sm:p-6 lg:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-slate-400">
                            <Link href="/services" className="transition hover:text-white">
                                Service Areas
                            </Link>
                            <span>/</span>
                            <span className="text-slate-200">Create</span>
                        </div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Create Service Area
                        </h1>
                        <p className="mt-1 text-sm text-slate-400">
                            Define the service area details and coverage boundary.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link
                            href="/services"
                            className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving ? (
                                <Loader label="Saving..." size="sm" inline />
                            ) : (
                                "Create Service Area"
                            )}
                        </button>
                    </div>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
                    >
                        {error}
                    </div>
                )}

                <section className="rounded-2xl border border-slate-800 bg-[#111B2D] p-5 sm:p-6">
                    <div className="mb-5">
                        <h2 className="text-lg font-semibold">Basic Information</h2>
                        <p className="mt-1 text-sm text-slate-400">
                            Enter the service area identity and location.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div className="md:col-span-2">
                            <InputField
                                label="Service Area Name"
                                value={form.name}
                                onChange={(value) => updateField("name", value)}
                                placeholder="Example: Trichy Central"
                                required
                            />
                        </div>

                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-slate-300">
                                Country <span className="ml-1 text-rose-400">*</span>
                            </span>
                            <select
                                value={form.countryCode}
                                onChange={(e) => handleCountryChange(e.target.value)}
                                className="h-11 w-full rounded-xl border border-slate-700 bg-[#0C1321] px-3.5 text-sm text-white outline-none focus:border-indigo-500 disabled:opacity-50"
                                required
                                disabled={loadingOptions.countries}
                            >
                                <option value="">
                                    {loadingOptions.countries ? "Loading..." : "Select Country"}
                                </option>
                                {countries.map((c) => (
                                    <option key={c.iso2} value={c.iso2}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                            {loadingOptions.countries && (
                                <div className="mt-1">
                                    <Loader label="Loading countries..." size="sm" inline />
                                </div>
                            )}
                        </label>

                        <InputField
                            label="Country Code (ISO)"
                            value={form.countryCode}
                            onChange={() => { }}
                            readOnly
                            placeholder="IN"
                            required
                        />

                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-slate-300">
                                State <span className="ml-1 text-rose-400">*</span>
                            </span>
                            <select
                                value={form.stateCode}
                                onChange={(e) => handleStateChange(e.target.value)}
                                className="h-11 w-full rounded-xl border border-slate-700 bg-[#0C1321] px-3.5 text-sm text-white outline-none focus:border-indigo-500 disabled:opacity-50"
                                required
                                disabled={!form.countryCode || loadingOptions.states}
                            >
                                <option value="">
                                    {loadingOptions.states ? "Loading..." : "Select State"}
                                </option>
                                {states.map((s) => (
                                    <option key={s.iso2} value={s.iso2}>
                                        {s.name}
                                    </option>
                                ))}
                            </select>
                            {loadingOptions.states && (
                                <div className="mt-1">
                                    <Loader label="Loading states..." size="sm" inline />
                                </div>
                            )}
                        </label>

                        <InputField
                            label="State Code (ISO)"
                            value={form.stateCode}
                            onChange={() => { }}
                            readOnly
                            placeholder="TN"
                            required
                        />

                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-slate-300">
                                City / District <span className="ml-1 text-rose-400">*</span>
                            </span>
                            <select
                                value={form.city}
                                onChange={(e) => updateField("city", e.target.value)}
                                className="h-11 w-full rounded-xl border border-slate-700 bg-[#0C1321] px-3.5 text-sm text-white outline-none focus:border-indigo-500 disabled:opacity-50"
                                required
                                disabled={!form.stateCode || loadingOptions.cities}
                            >
                                <option value="">
                                    {loadingOptions.cities ? "Loading..." : "Select City/District"}
                                </option>
                                {cities.map((c) => (
                                    <option key={c.name} value={c.name}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                            {loadingOptions.cities && (
                                <div className="mt-1">
                                    <Loader label="Loading cities..." size="sm" inline />
                                </div>
                            )}
                        </label>

                        <div className="block">
                            <span className="mb-2 block text-sm font-medium text-slate-300">
                                24/7 Service
                            </span>
                            <div className="flex h-11 items-center justify-between rounded-xl border border-slate-700 bg-[#0C1321] px-3.5">
                                <span className="text-sm text-slate-400">
                                    {form.is24x7 ? "Enabled" : "Custom hours"}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => updateField("is24x7", !form.is24x7)}
                                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${form.is24x7 ? "bg-indigo-600" : "bg-slate-700"
                                        }`}
                                >
                                    <span
                                        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${form.is24x7 ? "left-6" : "left-1"
                                            }`}
                                    />
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                {!form.is24x7 && (
                    <section className="rounded-2xl border border-slate-800 bg-[#111B2D] p-5 sm:p-6">
                        <div className="mb-5">
                            <h2 className="text-lg font-semibold">Working Hours</h2>
                            <p className="mt-1 text-sm text-slate-400">
                                Enable the days this service area operates and set open / close times.
                            </p>
                        </div>

                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {WEEKDAYS.map(({ key, label }) => {
                                const day = weeklySchedule[key];
                                return (
                                    <div
                                        key={key}
                                        className="rounded-xl border border-slate-800 bg-[#0C1321] p-4"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-slate-200">
                                                {label}
                                            </span>
                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={day.enabled}
                                                onClick={() => updateDay(key, { enabled: !day.enabled })}
                                                className={`relative h-5 w-9 shrink-0 rounded-full transition ${day.enabled ? "bg-emerald-600" : "bg-slate-600"
                                                    }`}
                                            >
                                                <span
                                                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${day.enabled ? "left-4" : "left-0.5"
                                                        }`}
                                                />
                                            </button>
                                        </div>

                                        {day.enabled && (
                                            <div className="mt-3 grid grid-cols-2 gap-2">
                                                <label className="block">
                                                    <span className="block text-[10px] uppercase text-slate-500">
                                                        Open
                                                    </span>
                                                    <input
                                                        type="time"
                                                        value={day.startTime}
                                                        onChange={(e) =>
                                                            updateDay(key, { startTime: e.target.value })
                                                        }
                                                        className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-2 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                                                    />
                                                </label>
                                                <label className="block">
                                                    <span className="block text-[10px] uppercase text-slate-500">
                                                        Close
                                                    </span>
                                                    <input
                                                        type="time"
                                                        value={day.endTime}
                                                        onChange={(e) =>
                                                            updateDay(key, { endTime: e.target.value })
                                                        }
                                                        className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-2 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                                                    />
                                                </label>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                <section className="rounded-2xl border border-slate-800 bg-[#111B2D] p-5 sm:p-6">
                    <div className="mb-5">
                        <h2 className="text-lg font-semibold">Service Coverage Map</h2>
                        <p className="mt-1 text-sm text-slate-400">
                            Draw a polygon for each service point (coverage zone) and name it.
                        </p>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-slate-800">
                        <ServiceAreaMap
                            servicePoints={servicePoints}
                            onServicePointsChange={setServicePoints}
                            activeServicePointId={activeServicePointId}
                            onActiveServicePointChange={setActiveServicePointId}
                            onPlaceSelect={handlePlaceSelect}
                            location={{
                                country: form.country,
                                countryCode: form.countryCode,
                                state: form.state,
                                stateCode: form.stateCode,
                                city: form.city,
                            }}
                        />
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="rounded-xl border border-slate-800 bg-[#0C1321] p-4">
                            <p className="text-xs text-slate-400">Selected Location</p>
                            <p className="mt-1 truncate text-sm font-medium text-white">
                                {selectedPlace?.name || "Not selected"}
                            </p>
                        </div>
                        <div className="rounded-xl border border-slate-800 bg-[#0C1321] p-4">
                            <p className="text-xs text-slate-400">Service Points</p>
                            <p className="mt-1 text-sm font-medium text-indigo-300">
                                {servicePoints.length}
                            </p>
                        </div>
                        <div className="rounded-xl border border-slate-800 bg-[#0C1321] p-4">
                            <p className="text-xs text-slate-400">Total Vertices</p>
                            <p className="mt-1 text-sm font-medium text-emerald-300">
                                {totalVertices}
                            </p>
                        </div>
                    </div>
                </section>

                <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                    <Link
                        href="/services"
                        className="rounded-xl border border-slate-700 px-5 py-3 text-center text-sm font-medium text-slate-300 transition hover:bg-slate-800"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "Create Service Area"}
                    </button>
                </div>
            </form>
        </div>
    );
}