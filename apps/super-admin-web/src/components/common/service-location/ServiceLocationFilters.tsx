
"use client";

import type {
    ServiceCoverageFilter,
    ServiceLocationFiltersValue,
} from "@/app/services/_types/service.types";

export interface LocationOption {
    label: string;
    value: string;
}

interface ServiceLocationFiltersProps {
    search: string;
    coverageType: ServiceCoverageFilter;
    location: ServiceLocationFiltersValue;

    countries: LocationOption[];
    states: LocationOption[];
    districts: LocationOption[];
    cities: LocationOption[];
    areas: LocationOption[];
    streets: LocationOption[];
    places: LocationOption[];

    onSearchChange: (value: string) => void;
    onCoverageTypeChange: (value: ServiceCoverageFilter) => void;
    onLocationChange: (value: ServiceLocationFiltersValue) => void;
    onApply: () => void;
    onReset: () => void;
}

const coverageOptions: {
    label: string;
    value: ServiceCoverageFilter;
}[] = [
        { label: "All coverage", value: "ALL" },
        { label: "Country", value: "COUNTRY" },
        { label: "State", value: "STATE" },
        { label: "District", value: "DISTRICT" },
        { label: "City", value: "CITY" },
        { label: "Area", value: "AREA" },
        { label: "Street", value: "STREET" },
        { label: "Place", value: "PLACE" },
    ];

const descendants: Record<
    keyof ServiceLocationFiltersValue,
    (keyof ServiceLocationFiltersValue)[]
> = {
    countryCode: ["state", "district", "city", "area", "street", "place"],
    state: ["district", "city", "area", "street", "place"],
    district: ["city", "area", "street", "place"],
    city: ["area", "street", "place"],
    area: ["street", "place"],
    street: ["place"],
    place: [],
};

function FilterSelect({
    label,
    value,
    options,
    disabled = false,
    onChange,
}: {
    label: string;
    value: string;
    options: LocationOption[];
    disabled?: boolean;
    onChange: (value: string) => void;
}) {
    return (
        <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-xs font-medium text-slate-400">
                {label}
            </span>

            <select
                value={value}
                disabled={disabled}
                onChange={(event) => onChange(event.target.value)}
                className="h-10 w-full rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none transition focus:border-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
                <option value="">
                    All {label.toLowerCase()}s
                </option>

                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </label>
    );
}

export default function ServiceLocationFilters({
    search,
    coverageType,
    location,
    countries,
    states,
    districts,
    cities,
    areas,
    streets,
    places,
    onSearchChange,
    onCoverageTypeChange,
    onLocationChange,
    onApply,
    onReset,
}: ServiceLocationFiltersProps) {
    const updateLocation = (
        key: keyof ServiceLocationFiltersValue,
        value: string,
    ) => {
        const next: ServiceLocationFiltersValue = {
            ...location,
            [key]: value,
        };

        descendants[key].forEach((child) => {
            next[child] = "";
        });

        onLocationChange(next);
    };

    return (
        <section className="space-y-4 rounded-xl border border-slate-800 bg-[#0c1626] p-4">
            {/* Search and coverage type */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-slate-400">
                        Search services and locations
                    </span>

                    <input
                        type="search"
                        value={search}
                        onChange={(event) =>
                            onSearchChange(event.target.value)
                        }
                        placeholder="Search name, code, address, city..."
                        className="h-10 rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
                    />
                </label>

                <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-slate-400">
                        Coverage type
                    </span>

                    <select
                        value={coverageType}
                        onChange={(event) =>
                            onCoverageTypeChange(
                                event.target.value as ServiceCoverageFilter,
                            )
                        }
                        className="h-10 rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500"
                    >
                        {coverageOptions.map((option) => (
                            <option
                                key={option.value}
                                value={option.value}
                            >
                                {option.label}
                            </option>
                        ))}
                    </select>
                </label>
            </div>

            {/* Cascading location filters */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <FilterSelect
                    label="Country"
                    value={location.countryCode}
                    options={countries}
                    onChange={(value) =>
                        updateLocation("countryCode", value)
                    }
                />

                <FilterSelect
                    label="State"
                    value={location.state}
                    options={states}
                    disabled={!location.countryCode}
                    onChange={(value) =>
                        updateLocation("state", value)
                    }
                />

                <FilterSelect
                    label="District"
                    value={location.district}
                    options={districts}
                    disabled={!location.state}
                    onChange={(value) =>
                        updateLocation("district", value)
                    }
                />

                <FilterSelect
                    label="City"
                    value={location.city}
                    options={cities}
                    disabled={!location.district}
                    onChange={(value) =>
                        updateLocation("city", value)
                    }
                />

                <FilterSelect
                    label="Area"
                    value={location.area}
                    options={areas}
                    disabled={!location.city}
                    onChange={(value) =>
                        updateLocation("area", value)
                    }
                />

                <FilterSelect
                    label="Street"
                    value={location.street}
                    options={streets}
                    disabled={!location.area}
                    onChange={(value) =>
                        updateLocation("street", value)
                    }
                />

                <FilterSelect
                    label="Place"
                    value={location.place}
                    options={places}
                    disabled={!location.street}
                    onChange={(value) =>
                        updateLocation("place", value)
                    }
                />
            </div>

            {/* Actions */}
            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-800 pt-3">
                <button
                    type="button"
                    onClick={onReset}
                    className="h-9 rounded-lg border border-slate-700 px-4 text-sm text-slate-300 transition hover:bg-slate-800"
                >
                    Reset
                </button>

                <button
                    type="button"
                    onClick={onApply}
                    className="h-9 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white transition hover:bg-indigo-500"
                >
                    Apply filters
                </button>
            </div>
        </section>
    );
}
