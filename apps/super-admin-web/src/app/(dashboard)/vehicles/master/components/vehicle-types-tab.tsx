"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowUpDown, Car, Pencil, Plus, Search, X } from "lucide-react";
import DataTable, {
  type DataTableColumn,
  StatusToggle,
} from "@/components/common/data-table/DataTable";
import {
  vehiclesService,
  type VehicleTypeRecord,
  type VehicleTypeStatus,
} from "@click-bike-service/api";

type VehicleTypeSortField = "createdAt" | "updatedAt" | "name";
const PAGE_SIZE = 10;

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const VehicleTypesTab = () => {
  const [vehicleTypes, setVehicleTypes] = useState<VehicleTypeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<VehicleTypeStatus | "ALL">(
    "ALL",
  );
  const [sortBy, setSortBy] = useState<VehicleTypeSortField>("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedVehicleType, setSelectedVehicleType] =
    useState<VehicleTypeRecord | null>(null);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPassengerCapacity, setEditPassengerCapacity] = useState("");
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const detailsRequestId = useRef(0);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPassengerCapacity, setNewPassengerCapacity] = useState("");
  const [createError, setCreateError] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  useEffect(() => {
    let isCurrentRequest = true;

    const loadVehicleTypes = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await vehiclesService.listTypes({
          page: currentPage,
          limit: PAGE_SIZE,
        });
        if (isCurrentRequest) {
          setVehicleTypes(response.data.items);
          setTotalPages(response.data.meta.totalPages);
          setCurrentPage(response.data.meta.currentPage);
        }
      } catch (requestError) {
        if (isCurrentRequest) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load vehicle types.",
          );
        }
      } finally {
        if (isCurrentRequest) {
          setLoading(false);
        }
      }
    };

    void loadVehicleTypes();
    return () => {
      isCurrentRequest = false;
    };
  }, [currentPage, refreshKey]);

  const handleCreateVehicleType = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreateError("");
    setIsCreating(true);

    try {
      await vehiclesService.createType({
        name: newName.trim(),
        description: newDescription.trim(),
        passengerCapacity: Number(newPassengerCapacity),
      });
      setIsAddModalOpen(false);
      setNewName("");
      setNewDescription("");
      setNewPassengerCapacity("");
      setCurrentPage(1);
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setCreateError(
        requestError instanceof Error
          ? requestError.message
          : "Could not create vehicle type.",
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleStatusToggle = async (vehicleType: VehicleTypeRecord) => {
    const nextStatus = vehicleType.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    setUpdatingStatusId(vehicleType.id);
    setError("");

    try {
      await vehiclesService.updateTypeStatus(vehicleType.id, nextStatus);
      setVehicleTypes((current) =>
        current.map((item) =>
          item.id === vehicleType.id ? { ...item, status: nextStatus } : item,
        ),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not update vehicle type status.",
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleViewDetails = async (vehicleType: VehicleTypeRecord) => {
    const requestId = ++detailsRequestId.current;
    setSelectedVehicleType(vehicleType);
    setIsDetailsLoading(true);
    setIsEditingDetails(false);
    setDetailsError("");
    setSaveError("");

    try {
      const response = await vehiclesService.getTypeById(vehicleType.id);
      if (requestId === detailsRequestId.current) {
        setSelectedVehicleType(response.data);
        setEditName(response.data.name);
        setEditDescription(response.data.description);
        setEditPassengerCapacity(String(response.data.passengerCapacity));
      }
    } catch (requestError) {
      if (requestId === detailsRequestId.current) {
        setDetailsError(
          requestError instanceof Error
            ? requestError.message
            : "Could not load vehicle type details.",
        );
      }
    } finally {
      if (requestId === detailsRequestId.current) {
        setIsDetailsLoading(false);
      }
    }
  };

  const handleUpdateVehicleType = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedVehicleType || !isEditingDetails) return;

    setSaveError("");
    setIsUpdating(true);
    try {
      const response = await vehiclesService.updateType(
        selectedVehicleType.id,
        {
          name: editName.trim(),
          description: editDescription.trim(),
          passengerCapacity: Number(editPassengerCapacity),
        },
      );
      setVehicleTypes((current) =>
        current.map((item) =>
          item.id === response.data.id ? response.data : item,
        ),
      );
      setSelectedVehicleType(response.data);
      setEditName(response.data.name);
      setEditDescription(response.data.description);
      setEditPassengerCapacity(String(response.data.passengerCapacity));
      setIsEditingDetails(false);
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setSaveError(
        requestError instanceof Error
          ? requestError.message
          : "Could not update vehicle type.",
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCloseDetails = () => {
    detailsRequestId.current += 1;
    setSelectedVehicleType(null);
    setIsDetailsLoading(false);
    setIsEditingDetails(false);
    setDetailsError("");
    setSaveError("");
  };

  const handleCancelEdit = () => {
    if (!selectedVehicleType) return;
    setEditName(selectedVehicleType.name);
    setEditDescription(selectedVehicleType.description);
    setEditPassengerCapacity(String(selectedVehicleType.passengerCapacity));
    setSaveError("");
    setIsEditingDetails(false);
  };

  const filteredVehicleTypes = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return vehicleTypes
      .filter((vehicleType) => {
        const matchesSearch =
          !normalizedSearch ||
          vehicleType.name.toLowerCase().includes(normalizedSearch) ||
          vehicleType.description.toLowerCase().includes(normalizedSearch) ||
          vehicleType.code.toLowerCase().includes(normalizedSearch);
        const matchesStatus =
          statusFilter === "ALL" || vehicleType.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const result =
          sortBy === "createdAt" || sortBy === "updatedAt"
            ? new Date(a[sortBy]).getTime() - new Date(b[sortBy]).getTime()
            : a[sortBy].localeCompare(b[sortBy]);
        return sortOrder === "asc" ? result : -result;
      });
  }, [vehicleTypes, search, statusFilter, sortBy, sortOrder]);

  const columns: DataTableColumn<VehicleTypeRecord>[] = [
    {
      key: "name",
      header: "Name",
      width: "16%",
      cellClassName: "align-top",
      render: (row) => (
        <span
          className="block line-clamp-2 break-words font-medium text-white"
          title={row.name}
        >
          {row.name}
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      width: "36%",
      cellClassName: "align-top",
      render: (row) => (
        <span
          className="block line-clamp-2 break-words text-slate-400"
          title={row.description}
        >
          {row.description || "—"}
        </span>
      ),
    },
    {
      key: "passengerCapacity",
      header: "Passenger Capacity",
      width: "16%",
      align: "center",
      render: (row) => <span>{row.passengerCapacity}</span>,
    },
    {
      key: "status",
      header: "Status",
      width: "12%",
      align: "center",
      render: (row) => {
        const isActive = row.status === "ACTIVE";
        return (
          <div className="flex justify-center">
            <StatusToggle
              isActive={isActive}
              onToggle={() => void handleStatusToggle(row)}
              disabled={
                updatingStatusId !== null && updatingStatusId !== row.id
              }
              loading={updatingStatusId === row.id}
            />
          </div>
        );
      },
    },
    {
      key: "createdAt",
      header: "Created At",
      width: "12%",
      render: (row) => (
        <span className="text-slate-400">{formatDate(row.createdAt)}</span>
      ),
    },
    {
      key: "actions",
      header: "Action",
      width: "8%",
      align: "center",
      render: (row) => (
        <button
          type="button"
          aria-label={`View and edit ${row.name}`}
          title="View and edit"
          onClick={() => void handleViewDetails(row)}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-indigo-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isDetailsLoading || isUpdating}
        >
          <Pencil className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-white">Vehicle Types</h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setCreateError("");
            setIsAddModalOpen(true);
          }}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-linear-to-br from-violet-500 to-blue-500 px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Add New
        </button>
      </div>

      <div className="grid gap-3 rounded-xl border border-slate-800 bg-[#111B2D] p-4 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_180px_180px_auto]">
        <label className="relative">
          <span className="sr-only">Search vehicle types</span>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setCurrentPage(1);
            }}
            maxLength={80}
            placeholder="Search name or code"
            className="h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
          />
        </label>

        <label>
          <span className="sr-only">Filter by status</span>
          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as VehicleTypeStatus | "ALL");
              setCurrentPage(1);
            }}
            className="h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm text-slate-300 outline-none focus:border-indigo-500"
          >
            <option value="ALL">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </label>

        <label>
          <span className="sr-only">Sort vehicle types by</span>
          <select
            value={sortBy}
            onChange={(event) =>
              setSortBy(event.target.value as VehicleTypeSortField)
            }
            className="h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm text-slate-300 outline-none focus:border-indigo-500"
          >
            <option value="name">Sort by name</option>
            <option value="createdAt">Sort by created date</option>
            <option value="updatedAt">Sort by updated date</option>
          </select>
        </label>

        <button
          type="button"
          onClick={() =>
            setSortOrder((current) => (current === "asc" ? "desc" : "asc"))
          }
          aria-label={`Sort ${sortOrder === "asc" ? "descending" : "ascending"}`}
          title={`Sort ${sortOrder === "asc" ? "descending" : "ascending"}`}
          className="flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm text-slate-300 transition hover:bg-slate-800"
        >
          <ArrowUpDown className="h-4 w-4" />
          {sortOrder === "asc" ? "Ascending" : "Descending"}
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
        >
          {error}
        </p>
      )}

      <DataTable
        data={filteredVehicleTypes}
        columns={columns}
        rowKey={(row) => row.id}
        emptyMessage="No vehicle types match your search or filter."
        loading={loading}
        fixedLayout
        pagination={{
          currentPage,
          totalPages,
          showWhenSinglePage: true,
          onPageChange: setCurrentPage,
        }}
      />

      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isCreating) {
              setIsAddModalOpen(false);
              setCreateError("");
            }
          }}
        >
          <form
            onSubmit={handleCreateVehicleType}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-vehicle-type-title"
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-700 bg-[#111B2D] p-6 shadow-2xl"
          >
            <div>
              <h3
                id="add-vehicle-type-title"
                className="text-lg font-normal text-white"
              >
                Add Vehicle Type
              </h3>
            </div>
            {createError && (
              <p role="alert" className="text-sm text-rose-300">
                {createError}
              </p>
            )}
            <label className="block space-y-1.5 text-sm text-slate-300">
              Name
              <input
                required
                maxLength={80}
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                className="h-10 w-full mt-1 rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-white outline-none focus:border-indigo-500"
              />
            </label>
            <label className="block space-y-1.5 text-sm text-slate-300">
              Description
              <textarea
                required
                maxLength={500}
                value={newDescription}
                onChange={(event) => setNewDescription(event.target.value)}
                className="w-full mt-1 rounded-lg border border-slate-700 bg-[#0C1321] px-3 py-2 text-white outline-none focus:border-indigo-500"
                rows={3}
              />
            </label>
            <label className="block space-y-1.5 text-sm text-slate-300">
              Passenger Capacity
              <input
                required
                type="number"
                min={1}
                step={1}
                value={newPassengerCapacity}
                onChange={(event) =>
                  setNewPassengerCapacity(event.target.value)
                }
                className="h-10 w-full mt-1 rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-white outline-none focus:border-indigo-500"
              />
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isCreating}
                onClick={() => {
                  setIsAddModalOpen(false);
                  setCreateError("");
                }}
                className="rounded-lg border cursor-pointer border-slate-700 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCreating}
                className="rounded-lg cursor-pointer bg-linear-to-br from-violet-500 to-blue-500 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isCreating ? "Creating..." : "Create"}
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedVehicleType && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isUpdating) {
              handleCloseDetails();
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="vehicle-type-details-title"
            aria-describedby="vehicle-type-details-description"
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0C1321] shadow-2xl"
          >
            <header className="relative border-b border-slate-800 bg-[#111B2D] px-6 py-5">
              <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-violet-500 to-blue-500" />
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
                    <Car className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400">
                      Vehicle Type Details
                    </p>
                    <div className="flex items-center gap-2">
                        <h3
                        id="vehicle-type-details-title"
                        className="mt-1 truncate text-xl font-normal text-white"
                        >
                        {selectedVehicleType.name}
                        </h3>
                        {!isDetailsLoading && !detailsError && (
                            <div className="mt-1">
                            <span
                                className={`inline-flex items-center gap-2 rounded-sm px-2 py-1 text-[9px] font-medium ${
                                selectedVehicleType.status === "ACTIVE"
                                    ? "bg-emerald-500/10 text-emerald-300"
                                    : selectedVehicleType.status === "DRAFT"
                                    ? "bg-amber-500/10 text-amber-300"
                                    : "bg-slate-700/70 text-slate-300"
                                }`}
                            >
                                <span className="h-1 w-1 rounded-full bg-current" />
                                {selectedVehicleType.status}
                            </span>
                            </div>
                        )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close vehicle type details"
                  onClick={handleCloseDetails}
                  disabled={isUpdating}
                  className="rounded-lg cursor-pointer p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </header>

            <form onSubmit={handleUpdateVehicleType}>
              <div className="max-h-[65vh] space-y-4 overflow-y-auto p-6">
                <p id="vehicle-type-details-description" className="sr-only">
                  View and edit details for {selectedVehicleType.name}.
                </p>
                {isDetailsLoading ? (
                  <div
                    className="space-y-4"
                    aria-label="Loading vehicle type details"
                  >
                    <div className="h-14 animate-pulse rounded-xl bg-slate-800/70" />
                    <div className="h-24 animate-pulse rounded-xl bg-slate-800/70" />
                    <div className="h-14 animate-pulse rounded-xl bg-slate-800/70" />
                  </div>
                ) : detailsError ? (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
                  >
                    {detailsError}
                  </p>
                ) : (
                  <>
                    {saveError && (
                      <p
                        role="alert"
                        className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
                      >
                        {saveError}
                      </p>
                    )}
                    <label className="block text-xs font-medium uppercase tracking-wider text-slate-500">
                      Name
                      <input
                        required
                        maxLength={80}
                        value={editName}
                        onChange={(event) => setEditName(event.target.value)}
                        className="mt-2 h-11 w-full rounded-xl border border-slate-700 bg-[#111B2D] px-3 text-sm normal-case tracking-normal leading-6 text-white outline-none transition focus:border-indigo-500"
                      />
                    </label>
                    <label className="block text-xs font-medium uppercase tracking-wider text-slate-500">
                      Description
                      <textarea
                        required
                        maxLength={500}
                        rows={4}
                        value={editDescription}
                        onChange={(event) =>
                          setEditDescription(event.target.value)
                        }
                        className="mt-2 w-full resize-y rounded-xl border border-slate-700 bg-[#111B2D] px-3 py-2 text-sm normal-case tracking-normal leading-6 text-white outline-none transition focus:border-indigo-500"
                      />
                    </label>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-xs font-medium uppercase tracking-wider text-slate-500">
                        Passenger Capacity
                        <input
                          required
                          type="number"
                          min={1}
                          step={1}
                          value={editPassengerCapacity}
                          onChange={(event) =>
                            setEditPassengerCapacity(event.target.value)
                          }
                          className="mt-2 h-11 w-full rounded-xl border border-slate-700 bg-[#111B2D] px-3 text-sm normal-case tracking-normal text-white outline-none transition focus:border-indigo-500"
                        />
                      </label>
                      <div className="text-xs font-medium uppercase tracking-wider text-slate-500">
                        Code
                        <p className="mt-2 flex h-11 items-center rounded-xl border border-slate-800 bg-[#111B2D] px-3 font-mono text-sm normal-case tracking-normal text-indigo-200">
                          {selectedVehicleType.code}
                        </p>
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-[#111B2D] px-4 py-3">
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                        Created At
                      </p>
                      <p className="mt-1.5 text-sm normal-case tracking-normal text-slate-200">
                        {formatDate(selectedVehicleType.createdAt)}
                      </p>
                    </div>
                  </>
                )}
              </div>

              <footer className="flex justify-end gap-3 border-t border-slate-800 px-6 py-4">
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={handleCloseDetails}
                  className="rounded-lg cursor-pointer border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    isDetailsLoading || Boolean(detailsError) || isUpdating
                  }
                  className="rounded-lg bg-indigo-600 cursor-pointer px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isUpdating ? "Saving..." : "Save Changes"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </div>
  );
};

export default VehicleTypesTab;
