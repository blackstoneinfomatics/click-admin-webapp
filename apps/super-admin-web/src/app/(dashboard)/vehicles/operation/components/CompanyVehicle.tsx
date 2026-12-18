"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CarFront, EllipsisVertical, Eye, Pencil, Plus, X } from "lucide-react";
import {
  adminVehiclesService,
  type AdminVehicle,
  vehicleMakeService,
  vehicleModelService,
  vehiclesService,
  type VehicleMake,
  type VehicleModel,
  type VehicleTypeRecord,
} from "@click-bike-service/api";
import Loader from "@/components/shared/loader";

const approvalStatusStyles: Record<string, string> = {
  NOT_REQUIRED: "bg-slate-500/15 text-slate-300",
  PENDING: "bg-amber-500/10 text-amber-400",
  APPROVED: "bg-emerald-500/10 text-emerald-400",
  REJECTED: "bg-rose-500/10 text-rose-400",
};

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

const CompanyVehicle = () => {
  const [vehicles, setVehicles] = useState<AdminVehicle[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [makes, setMakes] = useState<VehicleMake[]>([]);
  const [models, setModels] = useState<VehicleModel[]>([]);
  const [vehicleTypes, setVehicleTypes] = useState<VehicleTypeRecord[]>([]);
  const [selectedMakeId, setSelectedMakeId] = useState("");
  const [vehicleTypeId, setVehicleTypeId] = useState("");
  const [vehicleModelId, setVehicleModelId] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [manufacturingYear, setManufacturingYear] = useState(
    String(new Date().getFullYear()),
  );
  const [color, setColor] = useState("");
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState<AdminVehicle | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editMakeId, setEditMakeId] = useState("");
  const [editVehicleModelId, setEditVehicleModelId] = useState("");
  const [editRegistrationNumber, setEditRegistrationNumber] = useState("");
  const [editManufacturingYear, setEditManufacturingYear] = useState("");
  const [editColor, setEditColor] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [openActionsId, setOpenActionsId] = useState<string | null>(null);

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
          ownerType: "COMPANY",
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
              : "Could not load company vehicles.",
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
    if (!isAddModalOpen && !isEditing) return;

    let active = true;
    const loadOptions = async () => {
      setLoadingOptions(true);
      setFormError("");
      try {
        const [makeResponse, modelResponse, typeResponse] = await Promise.all([
          vehicleMakeService.list({ page: 1, limit: 100, status: "ACTIVE" }),
          vehicleModelService.list({ page: 1, limit: 100, status: "ACTIVE" }),
          vehiclesService.listTypes({ page: 1, limit: 100 }),
        ]);
        if (active) {
          setMakes(makeResponse.data.items);
          setModels(modelResponse.data.items);
          setVehicleTypes(typeResponse.data.items.filter((type) => type.status === "ACTIVE"));
        }
      } catch (requestError) {
        if (active) {
          const message =
            requestError instanceof Error
              ? requestError.message
              : "Could not load vehicle options.";
          if (isAddModalOpen) setFormError(message);
          if (isEditing) setDetailsError(message);
        }
      } finally {
        if (active) setLoadingOptions(false);
      }
    };

    void loadOptions();
    return () => {
      active = false;
    };
  }, [isAddModalOpen, isEditing]);

  useEffect(() => {
    if (!selectedVehicle && !openActionsId) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isUpdating) {
        setSelectedVehicle(null);
        setIsEditing(false);
        setOpenActionsId(null);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [selectedVehicle, openActionsId, isUpdating]);

  useEffect(() => {
    if (!openActionsId) return;

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest("[data-company-vehicle-actions]")) {
        setOpenActionsId(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [openActionsId]);

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const filteredVehicles = vehicles;
  const unassignedVehicles = filteredVehicles.filter(
    (vehicle) => vehicle.ownerUserId === null,
  );
  const assignedVehicles = filteredVehicles.filter(
    (vehicle) => vehicle.ownerUserId !== null,
  );
  const filteredModels = selectedMakeId
    ? models.filter((model) => model.vehicleMakeId === selectedMakeId)
    : models;
  const filteredCreateModels = filteredModels.filter(
    (model) => !vehicleTypeId || model.vehicleTypeId === vehicleTypeId,
  );
  const filteredEditModels = editMakeId
    ? models.filter((model) => model.vehicleMakeId === editMakeId)
    : models;

  const closeAddModal = () => {
    setIsAddModalOpen(false);
    setSelectedMakeId("");
    setVehicleTypeId("");
    setVehicleModelId("");
    setRegistrationNumber("");
    setManufacturingYear(String(new Date().getFullYear()));
    setColor("");
    setFormError("");
  };

  const startEditingVehicle = (vehicle: AdminVehicle) => {
    setSelectedVehicle(vehicle);
    setIsEditing(true);
    setEditMakeId(vehicle.vehicleModel?.vehicleMake?.id ?? "");
    setEditVehicleModelId(vehicle.vehicleModel?.id ?? "");
    setEditRegistrationNumber(vehicle.registrationNumber);
    setEditManufacturingYear(String(vehicle.manufacturingYear));
    setEditColor(vehicle.color);
    setDetailsError("");
  };

  const closeDetailsModal = () => {
    if (isUpdating) return;
    setSelectedVehicle(null);
    setIsEditing(false);
    setDetailsError("");
  };

  const handleUpdateVehicle = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedVehicle) return;
    setDetailsError("");

    if (!editVehicleModelId) {
      setDetailsError("Vehicle model is required.");
      return;
    }
    if (!editRegistrationNumber.trim()) {
      setDetailsError("Registration number is required.");
      return;
    }
    if (editRegistrationNumber.trim().length > 20 || !/^[A-Za-z0-9 -]+$/.test(editRegistrationNumber.trim())) {
      setDetailsError("Registration number must be 20 characters or fewer and contain only letters, numbers, spaces, or hyphens.");
      return;
    }
    if (editColor.trim().length < 2 || editColor.trim().length > 50) {
      setDetailsError("Color must be between 2 and 50 characters.");
      return;
    }

    const year = Number(editManufacturingYear);
    if (!Number.isInteger(year) || year < 1900 || year > new Date().getFullYear() + 1) {
      setDetailsError(`Manufacturing year must be between 1900 and ${new Date().getFullYear() + 1}.`);
      return;
    }

    setIsUpdating(true);
    try {
      await adminVehiclesService.update(selectedVehicle.id, {
        vehicleModelId: editVehicleModelId,
        registrationNumber: editRegistrationNumber.trim(),
        manufacturingYear: year,
        color: editColor.trim(),
      });
      setSelectedVehicle(null);
      setIsEditing(false);
      setCurrentPage(1);
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setDetailsError(
        requestError instanceof Error
          ? requestError.message
          : "Could not update company vehicle.",
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCreateVehicle = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    if (!vehicleModelId) {
      setFormError("Vehicle model is required.");
      return;
    }
    if (!vehicleTypeId) {
      setFormError("Vehicle type is required.");
      return;
    }
    if (!registrationNumber.trim()) {
      setFormError("Registration number is required.");
      return;
    }
    if (!color.trim()) {
      setFormError("Color is required.");
      return;
    }

    const year = Number(manufacturingYear);
    if (!Number.isInteger(year) || year < 1900 || year > new Date().getFullYear() + 1) {
      setFormError(`Manufacturing year must be between 1900 and ${new Date().getFullYear() + 1}.`);
      return;
    }

    setSaving(true);
    try {
      await adminVehiclesService.create({
        vehicleModelId,
        vehicleTypeId,
        registrationNumber: registrationNumber.trim(),
        manufacturingYear: year,
        color: color.trim(),
      });
      setCurrentPage(1);
      setRefreshKey((key) => key + 1);
      closeAddModal();
    } catch (requestError) {
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : "Could not create company vehicle.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-[#111B2D]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700 p-4">
        <h2 className="text-base font-semibold text-white">
          Company Vehicle List
        </h2>
        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-linear-to-br from-violet-500 to-blue-500 px-4 py-2.5 text-sm font-medium text-white transition hover:brightness-110"
        >
          <Plus size={17} />
          Add Vehicle
        </button>
      </div>

      {error && (
        <p role="alert" className="m-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </p>
      )}

      {!loading && unassignedVehicles.length > 0 && (
        <section className="border-b border-slate-700 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Unassigned Vehicles
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Company vehicles that are not assigned to a driver
              </p>
            </div>
            <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-400">
              {unassignedVehicles.length}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {unassignedVehicles.map((vehicle) => (
              <article
                key={vehicle.id}
                className="relative rounded-xl border border-slate-700 bg-[#141F31] p-4 transition hover:border-slate-600 hover:bg-[#1A2940]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                      <CarFront size={23} />
                    </div>
                    <div>
                      <p className="font-medium text-slate-100">
                        {vehicle.vehicleModel?.name ?? "—"}
                      </p>
                      <p className="mt-1 font-mono text-xs text-slate-500">
                        {vehicle.registrationNumber}
                      </p>
                    </div>
                  </div>

                  <div data-company-vehicle-actions className="relative">
                    <button
                      type="button"
                      aria-label={`Actions for ${vehicle.registrationNumber}`}
                      title="Actions"
                      aria-haspopup="menu"
                      aria-expanded={openActionsId === vehicle.id}
                      onClick={() =>
                        setOpenActionsId((currentId) =>
                          currentId === vehicle.id ? null : vehicle.id
                        )
                      }
                      className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-slate-700 hover:text-white"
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
                            setDetailsError("");
                            setOpenActionsId(null);
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-slate-200 transition hover:bg-slate-700 hover:text-white"
                        >
                          <Eye size={17} />
                          View Details
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            startEditingVehicle(vehicle);
                            setOpenActionsId(null);
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-slate-200 transition hover:bg-slate-700 hover:text-white"
                        >
                          <Pencil size={14} />
                          Edit Details
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-slate-500">Make</p>
                    <p className="mt-1 text-slate-200">
                      {vehicle.vehicleModel?.vehicleMake?.name ?? "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Type</p>
                    <p className="mt-1 text-slate-200">
                      {vehicle.vehicleModel?.vehicleType?.name ?? "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Year</p>
                    <p className="mt-1 text-slate-200">{vehicle.manufacturingYear}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Color</p>
                    <p className="mt-1 text-slate-200">{vehicle.color || "—"}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium ${vehicle.status.toUpperCase() === "ACTIVE" ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-500/15 text-slate-400"}`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {vehicle.status}
                  </span>
                  <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium ${approvalStatusStyles[vehicle.approvalStatus.toUpperCase()] ?? "bg-slate-500/15 text-slate-300"}`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {getApprovalStatusLabel(vehicle.approvalStatus)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="p-4">
        <div className="mb-1 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Assigned Vehicles
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Company vehicles assigned to drivers
            </p>
          </div>
          <span className="rounded-full bg-slate-700/70 px-2.5 py-1 text-xs font-medium text-slate-300">
            {assignedVehicles.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-2.5 whitespace-nowrap text-left">
          <thead>
            <tr className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              {[
                "Vehicle ID",
                "Vehicle",
                "Make",
                "Vehicle Type",
                "Year",
                "Status",
                "Approval Status",
                "Action",
              ].map((heading) => (
                <th key={heading} scope="col" className="px-4 py-2 font-medium">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="py-8 text-center">
                  <div className="flex justify-center">
                    <Loader label="Loading company vehicles..." size="md" inline />
                  </div>
                </td>
              </tr>
            ) : assignedVehicles.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  No assigned vehicles found
                </td>
              </tr>
            ) : (
              assignedVehicles.map((vehicle) => {
                const isActive = vehicle.status.toUpperCase() === "ACTIVE";
                return (
                  <tr
                    key={vehicle.id}
                    className="group bg-[#141F31] text-sm text-slate-300 transition-colors hover:bg-[#1A2940] [&>td]:border-y [&>td]:border-[#253247] [&>td]:px-4 [&>td]:py-4"
                  >
                    <td className="rounded-l-xl border-l font-mono text-xs text-slate-400">
                      {vehicle.id}
                    </td>
                    <td>
                      <p className="font-medium text-white">{vehicle.vehicleModel?.code ?? "—"}</p>
                      <p className="mt-1 text-xs text-slate-500">{vehicle.registrationNumber}</p>
                    </td>
                    <td>{vehicle.vehicleModel?.vehicleMake?.code ?? "—"}</td>
                    <td>{vehicle.vehicleModel?.vehicleType?.code ?? "—"}</td>
                    <td>{vehicle.manufacturingYear ?? "—"}</td>
                    <td>
                      <span className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-medium ${isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-500/15 text-slate-400"}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <span className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-medium ${approvalStatusStyles[vehicle.approvalStatus.toUpperCase()] ?? "bg-slate-500/15 text-slate-300"}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {getApprovalStatusLabel(vehicle.approvalStatus)}
                      </span>
                    </td>
                    <td className="rounded-r-xl border-r">
                      <div data-company-vehicle-actions className="relative flex justify-end">
                        <button
                          type="button"
                          aria-label={`Actions for ${vehicle.registrationNumber}`}
                          title="Actions"
                          aria-haspopup="menu"
                          aria-expanded={openActionsId === vehicle.id}
                          onClick={() =>
                            setOpenActionsId((currentId) =>
                              currentId === vehicle.id ? null : vehicle.id
                            )
                          }
                          className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-slate-700 hover:text-white"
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
                                setDetailsError("");
                                setOpenActionsId(null);
                              }}
                              className="flex full w-full gap-2 cursor-pointer rounded-md px-3 py-2 text-left text-sm text-slate-200 transition hover:bg-slate-700 hover:text-white"
                            >
                              <Eye size={17} />
                              View Details
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                startEditingVehicle(vehicle);
                                setOpenActionsId(null);
                              }}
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
              })
            )}
          </tbody>
        </table>
      </div>
      </section>

      {selectedVehicle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDetailsModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="company-vehicle-details-title"
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0C1321] shadow-2xl"
          >
            <header className="flex items-start justify-between border-b border-slate-800 bg-[#111B2D] px-6 py-5">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400">
                  Company Vehicle
                </p>
                <h3 id="company-vehicle-details-title" className="mt-1 text-xl text-white">
                  {isEditing ? "Edit Vehicle Details" : selectedVehicle.registrationNumber}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close vehicle details"
                onClick={closeDetailsModal}
                disabled={isUpdating}
                className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </header>

            <form onSubmit={handleUpdateVehicle}>
              <div className="grid max-h-[65vh] gap-4 overflow-y-auto p-6 sm:grid-cols-2">
                {detailsError && (
                  <p role="alert" className="sm:col-span-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                    {detailsError}
                  </p>
                )}

                {isEditing ? (
                  <>
                    <label className="block rounded-xl border border-slate-800 bg-[#111B2D] px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                      Make
                      <select
                        value={editMakeId}
                        onChange={(event) => {
                          setEditMakeId(event.target.value);
                          setEditVehicleModelId("");
                        }}
                        disabled={loadingOptions || isUpdating}
                        className="mt-2 h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm normal-case tracking-normal text-white outline-none focus:border-indigo-500"
                      >
                        <option value="">All makes</option>
                        {makes.map((make) => (
                          <option key={make.id} value={make.id}>{make.name}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block rounded-xl border border-slate-800 bg-[#111B2D] px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                      Vehicle Model
                      <select
                        value={editVehicleModelId}
                        onChange={(event) => setEditVehicleModelId(event.target.value)}
                        disabled={loadingOptions || isUpdating}
                        className="mt-2 h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm normal-case tracking-normal text-white outline-none focus:border-indigo-500"
                      >
                        <option value="">Select model</option>
                        {filteredEditModels.map((model) => (
                          <option key={model.id} value={model.id}>{model.name}</option>
                        ))}
                      </select>
                    </label>
                    {loadingOptions && (
                      <div className="sm:col-span-2 flex justify-center py-2">
                        <Loader label="Loading vehicle options..." size="sm" inline />
                      </div>
                    )}
                    <label className="block rounded-xl border border-slate-800 bg-[#111B2D] px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                      Registration Number
                      <input
                        value={editRegistrationNumber}
                        onChange={(event) => setEditRegistrationNumber(event.target.value)}
                        maxLength={20}
                        disabled={isUpdating}
                        className="mt-2 h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm normal-case tracking-normal text-white outline-none focus:border-indigo-500"
                      />
                    </label>
                    <label className="block rounded-xl border border-slate-800 bg-[#111B2D] px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                      Manufacturing Year
                      <input
                        type="number"
                        value={editManufacturingYear}
                        onChange={(event) => setEditManufacturingYear(event.target.value)}
                        min={1900}
                        max={new Date().getFullYear() + 1}
                        disabled={isUpdating}
                        className="mt-2 h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm normal-case tracking-normal text-white outline-none focus:border-indigo-500"
                      />
                    </label>
                    <label className="block rounded-xl border border-slate-800 bg-[#111B2D] px-4 py-3 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                      Color
                      <input
                        value={editColor}
                        onChange={(event) => setEditColor(event.target.value)}
                        maxLength={50}
                        disabled={isUpdating}
                        className="mt-2 h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm normal-case tracking-normal text-white outline-none focus:border-indigo-500"
                      />
                    </label>
                  </>
                ) : (
                  [
                    ["Vehicle ID", selectedVehicle.id],
                    ["Registration Number", selectedVehicle.registrationNumber],
                    ["Make", selectedVehicle.vehicleModel?.vehicleMake?.name ?? "—"],
                    ["Model", selectedVehicle.vehicleModel?.name ?? "—"],
                    ["Vehicle Type", selectedVehicle.vehicleModel?.vehicleType?.name ?? "—"],
                    ["Manufacturing Year", String(selectedVehicle.manufacturingYear)],
                    ["Color", selectedVehicle.color || "—"],
                    ["Status", selectedVehicle.status || "—"],
                    ["Approval Status", selectedVehicle.approvalStatus || "—"],
                    ["Created At", new Date(selectedVehicle.createdAt).toLocaleString()],
                    ["Updated At", new Date(selectedVehicle.updatedAt).toLocaleString()],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl border border-slate-800 bg-[#111B2D] px-4 py-3">
                      <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                        {label}
                      </p>
                      <p className="mt-1.5 break-words text-sm text-slate-200">
                        {value}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <footer className="flex justify-end gap-3 border-t border-slate-800 px-6 py-4">
                {isEditing ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setDetailsError("");
                      }}
                      disabled={isUpdating}
                      className="cursor-pointer rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isUpdating || loadingOptions}
                      className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isUpdating ? "Saving..." : "Save Changes"}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={closeDetailsModal}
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

      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeAddModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-company-vehicle-title"
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0C1321] shadow-2xl"
          >
            <header className="flex items-start justify-between border-b border-slate-800 bg-[#111B2D] px-6 py-5">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400">
                  Company Vehicle
                </p>
                <h3 id="add-company-vehicle-title" className="mt-1 text-xl text-white">
                  Add Vehicle
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close add vehicle form"
                onClick={closeAddModal}
                disabled={saving}
                className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </header>

            <form onSubmit={handleCreateVehicle}>
              <div className="max-h-[65vh] space-y-4 overflow-y-auto p-6">
                {formError && (
                  <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                    {formError}
                  </p>
                )}

                {loadingOptions ? (
                  <div className="flex justify-center py-8">
                    <Loader label="Loading vehicle options..." size="md" inline />
                  </div>
                ) : (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-xs font-medium uppercase tracking-wider text-slate-500">
                        Company
                        <select
                          value={selectedMakeId}
                          onChange={(event) => {
                            setSelectedMakeId(event.target.value);
                            setVehicleModelId("");
                          }}
                          className="mt-2 h-11 w-full rounded-xl border border-slate-700 bg-[#111B2D] px-3 text-sm normal-case tracking-normal text-white outline-none transition focus:border-indigo-500"
                        >
                          <option value="">All companies</option>
                          {makes.map((make) => (
                            <option key={make.id} value={make.id}>
                              {make.name}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block text-xs font-medium uppercase tracking-wider text-slate-500">
                        Vehicle Type <span className="text-rose-400">*</span>
                        <select
                          value={vehicleTypeId}
                          onChange={(event) => {
                            setVehicleTypeId(event.target.value);
                            setVehicleModelId("");
                          }}
                          className="mt-2 h-11 w-full rounded-xl border border-slate-700 bg-[#111B2D] px-3 text-sm normal-case tracking-normal text-white outline-none transition focus:border-indigo-500"
                        >
                          <option value="">Select vehicle type</option>
                          {vehicleTypes.map((type) => (
                            <option key={type.id} value={type.id}>
                              {type.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-xs font-medium uppercase tracking-wider text-slate-500">
                        Vehicle Model <span className="text-rose-400">*</span>
                        <select
                          value={vehicleModelId}
                          onChange={(event) => setVehicleModelId(event.target.value)}
                          disabled={!vehicleTypeId}
                          className="mt-2 h-11 w-full rounded-xl border border-slate-700 bg-[#111B2D] px-3 text-sm normal-case tracking-normal text-white outline-none transition focus:border-indigo-500"
                        >
                          <option value="">
                            {vehicleTypeId ? "Select model" : "Select vehicle type first"}
                          </option>
                          {filteredCreateModels.map((model) => (
                            <option key={model.id} value={model.id}>
                              {model.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-xs font-medium uppercase tracking-wider text-slate-500">
                        Registration Number <span className="text-rose-400">*</span>
                        <input
                          value={registrationNumber}
                          onChange={(event) => setRegistrationNumber(event.target.value)}
                          maxLength={20}
                          placeholder="TN 09 AB 1234"
                          className="mt-2 h-11 w-full rounded-xl border border-slate-700 bg-[#111B2D] px-3 text-sm normal-case tracking-normal text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500"
                        />
                      </label>

                      <label className="block text-xs font-medium uppercase tracking-wider text-slate-500">
                        Manufacturing Year <span className="text-rose-400">*</span>
                        <input
                          type="number"
                          value={manufacturingYear}
                          onChange={(event) => setManufacturingYear(event.target.value)}
                          min={1900}
                          max={new Date().getFullYear() + 1}
                          className="mt-2 h-11 w-full rounded-xl border border-slate-700 bg-[#111B2D] px-3 text-sm normal-case tracking-normal text-white outline-none transition focus:border-indigo-500"
                        />
                      </label>
                    </div>

                    <label className="block text-xs font-medium uppercase tracking-wider text-slate-500">
                      Color <span className="text-rose-400">*</span>
                      <input
                        value={color}
                        onChange={(event) => setColor(event.target.value)}
                        maxLength={50}
                        placeholder="e.g. White"
                        className="mt-2 h-11 w-full rounded-xl border border-slate-700 bg-[#111B2D] px-3 text-sm normal-case tracking-normal text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500"
                      />
                    </label>
                  </>
                )}
              </div>

              <footer className="flex justify-end gap-3 border-t border-slate-800 px-6 py-4">
                <button
                  type="button"
                  onClick={closeAddModal}
                  disabled={saving}
                  className="cursor-pointer rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || loadingOptions}
                  className="cursor-pointer rounded-lg bg-linear-to-br from-violet-500 to-blue-500 px-4 py-2 text-sm font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Create Vehicle"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-700 px-4 py-3">
        <p className="text-xs text-slate-500">
          Showing{" "}
          <span className="text-slate-300">
            {totalItems ? (currentPage - 1) * pageSize + 1 : 0}–
            {Math.min((currentPage - 1) * pageSize + vehicles.length, totalItems)}
          </span>{" "}
          of {totalItems} vehicles
        </p>
        <nav aria-label="Company vehicle list pages" className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous page"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((page) => page - 1)}
            className="rounded-lg border border-slate-700 p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            <span aria-hidden="true">‹</span>
          </button>
          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Page ${index + 1}`}
              aria-current={currentPage === index + 1 ? "page" : undefined}
              onClick={() => setCurrentPage(index + 1)}
              className={`h-8 w-8 rounded-lg text-xs transition ${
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
            aria-label="Next page"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((page) => page + 1)}
            className="rounded-lg border border-slate-700 p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            <span aria-hidden="true">›</span>
          </button>
        </nav>
      </div>
    </div>
  );
};

export default CompanyVehicle;
