import React from "react";
import { Eye } from "lucide-react";

const approvedVehicles = [
  {
    id: "VA001",
    ownerName: "Suresh",
    vehicleNumber: "TN 09 EF 9012",
    ownershipType: "Driver",
    approvedBy: "Super Admin",
    approvedDate: "15 Dec 2026",
    status: "Approved",
  },
];

const VehicleApproved = () => {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-[#111B2D]">
      <div className="border-b border-slate-700 p-4">
        <h2 className="text-base font-semibold text-white">
          Approved Vehicle List
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="bg-slate-800/60 text-slate-400">
            <tr>
              {[
                "S.No",
                "Vehicle ID",
                "Owner Name",
                "Vehicle Number",
                "Ownership Type",
                "Approved By",
                "Approved Date",
                "Status",
                "Action",
              ].map((heading) => (
                <th key={heading} className="px-4 py-3 font-medium">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-700 text-slate-200">
            {approvedVehicles.map((vehicle, index) => (
              <tr key={vehicle.id} className="hover:bg-white/[0.03]">
                <td className="px-4 py-4">{index + 1}</td>
                <td className="px-4 py-4">{vehicle.id}</td>
                <td className="px-4 py-4">{vehicle.ownerName}</td>
                <td className="px-4 py-4">{vehicle.vehicleNumber}</td>
                <td className="px-4 py-4">{vehicle.ownershipType}</td>
                <td className="px-4 py-4">{vehicle.approvedBy}</td>
                <td className="px-4 py-4">{vehicle.approvedDate}</td>

                <td className="px-4 py-4">
                  <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                    {vehicle.status}
                  </span>
                </td>

                <td className="px-4 py-4">
                  <button
                    type="button"
                    title="View details"
                    className="cursor-pointer text-slate-400 hover:text-blue-400"
                  >
                    <Eye size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VehicleApproved;