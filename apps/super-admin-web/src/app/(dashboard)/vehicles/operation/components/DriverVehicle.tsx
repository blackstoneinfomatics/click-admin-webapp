"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Bike,
  CarFront,
  Search,
  SlidersHorizontal,
  EllipsisVertical,
  ChevronLeft,
  ChevronRight,
  X,
  Pencil,
  Eye,
} from "lucide-react";
import {
  adminVehiclesService,
  type AdminVehicle,
} from "@click-bike-service/api";
import Loader from "@/components/shared/loader";

const statusStyles: Record<string, string> = {
  Active: "bg-emerald-500/10 text-emerald-400",
  Pending: "bg-amber-500/10 text-amber-400",
  Inactive: "bg-slate-500/15 text-slate-400",
};

const approvalStatusStyles: Record<string, string> = {
  NOT_REQUIRED: "bg-slate-500/15 text-slate-300",
  PENDING: "bg-amber-500/10 text-amber-400",
  APPROVED: "bg-emerald-500/10 text-emerald-400",
  REJECTED: "bg-rose-500/10 text-rose-400",
};

function getStatus(vehicle: AdminVehicle): "Active" | "Pending" | "Inactive" {
  if (vehicle.status.toUpperCase() === "INACTIVE") return "Inactive";
  if (vehicle.approvalStatus.toUpperCase() === "PENDING") return "Pending";
  return "Active";
}

function getApprovalStatusLabel(status: string): string {
  switch (status.toUpperCase()) {
    case "NOT_REQUIRED":
      return "Not Required";
    case "PENDING":
      return "Pending";
    case "APPROVED":
      return "Approved";
    case "REJECTED":
      return "Rejected";
    default:
      return status || "—";
  }
}

const DriverVehicle = () => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [vehicles, setVehicles] = useState<AdminVehicle[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState<AdminVehicle | null>(null);
  const [openActionsId, setOpenActionsId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editRegistrationNumber, setEditRegistrationNumber] = useState("");
  const [editManufacturingYear, setEditManufacturingYear] = useState("");
  const [editColor, setEditColor] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [editError, setEditError] = useState("");

  const pageSize = 10;

  useEffect(() => {
    let active = true;

    const loadVehicles = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await adminVehiclesService.list({
          page: currentPage,
          limit: pageSize,
          ownerType: "DRIVER",
        });
        if (active) {
          setVehicles(response.data.items);
          setTotalItems(response.data.totalItems);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load driver vehicles.",
          );
          setVehicles([]);
          setTotalItems(0);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadVehicles();
    return () => {
      active = false;
    };
  }, [currentPage, refreshKey]);

  useEffect(() => {
    if (!selectedVehicle && !openActionsId) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSaving) {
        setSelectedVehicle(null);
        setIsEditing(false);
        setOpenActionsId(null);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [selectedVehicle, openActionsId, isSaving]);

  useEffect(() => {
    if (!openActionsId) return;

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest("[data-vehicle-actions]")) setOpenActionsId(null);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [openActionsId]);

  const filteredVehicles = vehicles.filter((vehicle) => {
    const searchValue = search.toLowerCase();

    const matchesSearch = [
      vehicle.vehicleModel?.name ?? "",
      vehicle.vehicleModel?.vehicleMake?.code ?? "",
      vehicle.registrationNumber,
      vehicle.owner ? `${vehicle.owner.firstName} ${vehicle.owner.lastName}` : "",
      vehicle.owner?.userCode ?? "",
      vehicle.id,
    ].some((value) =>
      value.toLowerCase().includes(searchValue)
    );

    const matchesStatus =
      status === "All" || getStatus(vehicle) === status;

    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(totalItems / pageSize)
  );

  const startIndex = (currentPage - 1) * pageSize;

  const paginatedVehicles = filteredVehicles;

  const startEditingVehicle = (vehicle: AdminVehicle) => {
    setSelectedVehicle(vehicle);
    setEditRegistrationNumber(vehicle.registrationNumber);
    setEditManufacturingYear(String(vehicle.manufacturingYear));
    setEditColor(vehicle.color);
    setEditError("");
    setIsEditing(true);
    setOpenActionsId(null);
  };

  const handleUpdateVehicle = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedVehicle) return;

    const year = Number(editManufacturingYear);
    if (!Number.isInteger(year) || year < 1900 || year > new Date().getFullYear() + 1) {
      setEditError(`Manufacturing year must be between 1900 and ${new Date().getFullYear() + 1}.`);
      return;
    }

    if (!editRegistrationNumber.trim()) {
      setEditError("Registration number is required.");
      return;
    }
    if (editRegistrationNumber.trim().length > 20) {
      setEditError("Registration number must be 20 characters or fewer.");
      return;
    }
    if (!/^[A-Za-z0-9 -]+$/.test(editRegistrationNumber.trim())) {
      setEditError("Registration number can only contain letters, numbers, spaces, and hyphens.");
      return;
    }
    if (editColor.trim().length < 2 || editColor.trim().length > 50) {
      setEditError("Color must be between 2 and 50 characters.");
      return;
    }

    setIsSaving(true);
    setEditError("");
    try {
      await adminVehiclesService.update(selectedVehicle.id, {
        registrationNumber: editRegistrationNumber.trim(),
        manufacturingYear: year,
        color: editColor.trim(),
      });

      setSelectedVehicle({
        ...selectedVehicle,
        registrationNumber: editRegistrationNumber.trim(),
        manufacturingYear: year,
        color: editColor.trim(),
      });
      setIsEditing(false);
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setEditError(
        requestError instanceof Error
          ? requestError.message
          : "Could not update vehicle details.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5 rounded-2xl border border-slate-800 bg-[#0D1525] p-5">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Driver Vehicles
          </h2>
        </div>
      </div>

      {/* Search and Filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex h-10 w-full items-center gap-2.5 rounded-lg border border-slate-700 bg-[#111B2D] px-3 transition focus-within:border-blue-500/70 focus-within:ring-2 focus-within:ring-blue-500/10 sm:max-w-sm">
            <Search size={16} className="shrink-0 text-slate-500" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              aria-label="Search driver vehicles"
              placeholder="Search vehicles..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
          </label>

          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-700 bg-[#111B2D] px-3 transition focus-within:border-blue-500/70 sm:min-w-36">
            <SlidersHorizontal size={15} className="shrink-0 text-slate-400" aria-hidden="true" />
            <select
              value={status}
              aria-label="Filter vehicles by status"
              onChange={(event) => {
                setStatus(event.target.value);
                setCurrentPage(1);
              }}
              className="w-full cursor-pointer bg-transparent text-sm text-slate-300 outline-none"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>
        </div>

      {error && (
        <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </p>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-y-2.5 whitespace-nowrap text-left">

          <thead>
            <tr className="text-[11px] font-medium uppercase
              tracking-wider text-slate-500"
            >
              {[
                "Registration Number",
                "Manufacturing Year",
                "Vehicle Type",
                "Driver Details",
                "Vehicle Color",
                "Vehicle Make",
                "Status",
                "Approval Status",
                "Action",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-4 py-2 font-medium"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center">
                  <div className="flex justify-center">
                    <Loader label="Loading driver vehicles..." size="md" inline />
                  </div>
                </td>
              </tr>
            ) : paginatedVehicles.map((vehicle, index) => {
              const vehicleName = vehicle.vehicleModel?.name ?? "—";
              const vehicleType = vehicle.vehicleModel?.vehicleType?.name ?? "—";
              const driverName = vehicle.owner
                ? `${vehicle.owner.firstName} ${vehicle.owner.lastName}`.trim()
                : "—";

              const phoneNumber = vehicle.owner?.phoneNumber ?? "—";
              const color = vehicle.color ?? "—";
              const vehicleMakeCode = vehicle.vehicleModel?.vehicleMake?.code ?? "—";
              const VehicleIcon = ["bike", "motorcycle", "scooter", "scooty"].includes(
                vehicleType.toLowerCase(),
              ) ? Bike : CarFront;
              const initials = driverName
                .split(" ")
                .map((name) => name[0])
                .slice(0, 2)
                .join("");

              return (
                <tr
                  key={vehicle.id}
                  className="group bg-[#141F31] text-sm
                  text-slate-300 transition-colors
                  hover:bg-[#1A2940]
                  [&>td]:border-y [&>td]:border-[#253247]
                  [&>td]:px-4 [&>td]:py-4"
                >
                  <td className="rounded-l-xl border-l">
                      {vehicle.registrationNumber ?? "—"}
                  </td>
                  <td>
                      {vehicle.manufacturingYear ?? "—"}
                  </td>

                  {/* Vehicle Details */}
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0
                        items-center justify-center rounded-xl
                        bg-blue-500/10 text-blue-400"
                      >
                        <VehicleIcon size={23} />
                      </div>

                      <div>
                        <p className="font-medium text-slate-100">
                          {vehicleName}
                        </p>

                        <p className="mt-1 text-[11px] text-slate-500">
                          {vehicleType ?? "—"}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Driver Details */}
                  <td>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0
                        items-center justify-center rounded-full
                        bg-[#293A53] text-xs font-medium
                        text-blue-200"
                      >
                        {initials}
                      </div>

                      <div>
                        <p className="font-medium text-slate-200">
                          {driverName}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {phoneNumber}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className="rounded-md border
                      border-slate-700 bg-slate-800/50
                      px-2.5 py-1 text-xs text-slate-300"
                    >
                      {color}
                    </span>
                  </td>
                  <td>
                    <span className="rounded-md border
                      border-slate-700 bg-slate-800/50
                      px-2.5 py-1 text-xs text-slate-300"
                    >
                      {vehicleMakeCode}
                    </span>
                  </td>

                  {/* Status */}
                  <td>
                    <span className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-medium ${statusStyles[getStatus(vehicle)]}`}>
                      <span className="h-1.5 w-1.5 rounded-md bg-current" />

                      {getStatus(vehicle)}
                    </span>
                  </td>
                  <td>
                    <span className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-medium ${approvalStatusStyles[vehicle.approvalStatus.toUpperCase()] ?? "bg-slate-500/15 text-slate-300"}`}>
                      <span className="h-1.5 w-1.5 rounded-md bg-current" />

                      {getApprovalStatusLabel(vehicle.approvalStatus)}
                    </span>
                  </td>

                  {/* Action */}
                  <td className="rounded-r-xl border-r">
                    <div data-vehicle-actions className="relative flex justify-end">
                      <button
                        type="button"
                        aria-label={`Actions for ${vehicleName}`}
                        title="Actions"
                        aria-haspopup="menu"
                        aria-expanded={openActionsId === vehicle.id}
                        onClick={() =>
                          setOpenActionsId((currentId) =>
                            currentId === vehicle.id ? null : vehicle.id
                          )
                        }
                        className="cursor-pointer rounded-lg p-2
                        text-slate-400 transition
                        hover:bg-slate-700 hover:text-white"
                      >
                        <EllipsisVertical size={20} />
                      </button>

                      {openActionsId === vehicle.id && (
                        <div
                          role="menu"
                          className="absolute right-0 top-full z-30 mt-1 min-w-40 rounded-lg border border-slate-700 bg-[#111B2D] p-1 shadow-xl"
                        >
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setSelectedVehicle(vehicle);
                              setIsEditing(false);
                              setOpenActionsId(null);
                            }}
                            className="flex gap-2 w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm text-slate-200 transition hover:bg-slate-700 hover:text-white"
                          >
                            <Eye size={17} />
                            View Details
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => startEditingVehicle(vehicle)}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-slate-200 transition hover:bg-slate-700 hover:text-white"
                          >
                            <Pencil size={14} />
                            Edit Details
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}

            {/* Empty State */}
            {!loading && paginatedVehicles.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="rounded-full bg-slate-800 p-4">
                      <CarFront
                        size={28}
                        className="text-slate-500"
                      />
                    </div>

                    <p className="text-sm text-slate-400">
                      No vehicles found
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedVehicle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSaving) {
              setSelectedVehicle(null);
              setIsEditing(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="driver-vehicle-details-title"
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0C1321] shadow-2xl"
          >
            <header className="flex items-start justify-between border-b border-slate-800 bg-[#111B2D] px-6 py-5">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400">
                  {isEditing ? "Edit Driver Vehicle" : "Driver Vehicle Details"}
                </p>
                <h3 id="driver-vehicle-details-title" className="mt-1 text-xl text-white">
                  {selectedVehicle.registrationNumber}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close vehicle details"
                onClick={() => {
                  if (isSaving) return;
                  setSelectedVehicle(null);
                  setIsEditing(false);
                  setEditError("");
                }}
                disabled={isSaving}
                className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X size={20} />
              </button>
            </header>

            <form onSubmit={handleUpdateVehicle}>
              <div className="grid max-h-[65vh] gap-4 overflow-y-auto p-6 sm:grid-cols-2">
                {editError && (
                  <p role="alert" className="sm:col-span-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                    {editError}
                  </p>
                )}
                {[
                  ["Vehicle ID", selectedVehicle.id],
                  ["Vehicle Make", selectedVehicle.vehicleModel?.vehicleMake?.name ?? "—"],
                  ["Vehicle Model", selectedVehicle.vehicleModel?.name ?? "—"],
                  ["Vehicle Type", selectedVehicle.vehicleModel?.vehicleType?.name ?? "—"],
                  ["Status", getStatus(selectedVehicle)],
                  ["Approval Status", selectedVehicle.approvalStatus || "—"],
                  ["Owner Type", selectedVehicle.ownerType],
                  [
                    "Driver Name",
                    selectedVehicle.owner
                      ? `${selectedVehicle.owner.firstName} ${selectedVehicle.owner.lastName}`.trim()
                      : "—",
                  ],
                  ["Driver Code", selectedVehicle.owner?.userCode ?? "—"],
                  ["Phone Number", selectedVehicle.owner?.phoneNumber ?? "—"],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-slate-800 bg-[#111B2D] px-4 py-3">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                      {label}
                    </p>
                    <p className="mt-1.5 break-words text-sm text-slate-200">
                      {value}
                    </p>
                  </div>
                ))}

                <label className="block rounded-xl border border-slate-800 bg-[#111B2D] px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  Registration Number
                  {isEditing ? (
                    <input
                      value={editRegistrationNumber}
                      onChange={(event) => setEditRegistrationNumber(event.target.value)}
                      maxLength={20}
                      disabled={isSaving}
                      className="mt-2 h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm normal-case tracking-normal text-white outline-none focus:border-indigo-500"
                    />
                  ) : (
                    <p className="mt-1.5 break-words text-sm normal-case tracking-normal text-slate-200">
                      {selectedVehicle.registrationNumber}
                    </p>
                  )}
                </label>
                <label className="block rounded-xl border border-slate-800 bg-[#111B2D] px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  Manufacturing Year
                  {isEditing ? (
                    <input
                      type="number"
                      value={editManufacturingYear}
                      onChange={(event) => setEditManufacturingYear(event.target.value)}
                      min={1900}
                      max={new Date().getFullYear() + 1}
                      disabled={isSaving}
                      className="mt-2 h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm normal-case tracking-normal text-white outline-none focus:border-indigo-500"
                    />
                  ) : (
                    <p className="mt-1.5 break-words text-sm normal-case tracking-normal text-slate-200">
                      {selectedVehicle.manufacturingYear}
                    </p>
                  )}
                </label>
                <label className="block rounded-xl border border-slate-800 bg-[#111B2D] px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  Color
                  {isEditing ? (
                    <input
                      value={editColor}
                      onChange={(event) => setEditColor(event.target.value)}
                      maxLength={50}
                      disabled={isSaving}
                      className="mt-2 h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm normal-case tracking-normal text-white outline-none focus:border-indigo-500"
                    />
                  ) : (
                    <p className="mt-1.5 break-words text-sm normal-case tracking-normal text-slate-200">
                      {selectedVehicle.color || "—"}
                    </p>
                  )}
                </label>
              </div>

              <footer className="flex justify-end gap-3 border-t border-slate-800 px-6 py-4">
                {isEditing ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setEditError("");
                      }}
                      disabled={isSaving}
                      className="cursor-pointer rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedVehicle(null)}
                    className="cursor-pointer rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
                  >
                    Close
                  </button>
                )}
              </footer>
            </form>
          </section>
        </div>
      )}

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between
        gap-3 border-t border-slate-800 pt-4"
      >
        <p className="text-xs text-slate-500">
          Showing{" "}
          <span className="text-slate-300">
            {totalItems ? startIndex + 1 : 0}–
            {Math.min(startIndex + vehicles.length, totalItems)}
          </span>{" "}
          of {totalItems} vehicles
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className="cursor-pointer rounded-lg border
            border-slate-700 p-2 text-slate-400
            hover:bg-slate-800 disabled:cursor-not-allowed
            disabled:opacity-30"
          >
            <ChevronLeft size={16} />
          </button>

          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setCurrentPage(index + 1)}
              className={`flex h-8 w-8 cursor-pointer
                items-center justify-center rounded-lg text-xs
                ${
                  currentPage === index + 1
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800"
                }`}
            >
              {index + 1}
            </button>
          ))}

          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            className="cursor-pointer rounded-lg border
            border-slate-700 p-2 text-slate-400
            hover:bg-slate-800 disabled:cursor-not-allowed
            disabled:opacity-30"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DriverVehicle;