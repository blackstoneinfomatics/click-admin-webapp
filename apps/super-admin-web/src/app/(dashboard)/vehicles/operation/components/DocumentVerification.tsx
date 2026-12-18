import React from "react";
import { Eye, Check, X } from "lucide-react";

const documents = [
  {
    id: "DOC001",
    ownerName: "Arun Kumar",
    vehicleNumber: "TN 74 AB 1234",
    documentType: "RC Book",
    submittedDate: "15 Dec 2026",
    expiryDate: "15 Dec 2030",
    status: "Pending",
  },
];

const DocumentVerification = () => {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-[#111B2D]">
      <div className="border-b border-slate-700 p-4">
        <h2 className="text-base font-semibold text-white">
          Document Verification List
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="bg-slate-800/60 text-slate-400">
            <tr>
              {[
                "S.No",
                "Document ID",
                "Owner Name",
                "Vehicle Number",
                "Document Type",
                "Submitted Date",
                "Expiry Date",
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
            {documents.map((document, index) => (
              <tr key={document.id} className="hover:bg-white/[0.03]">
                <td className="px-4 py-4">{index + 1}</td>
                <td className="px-4 py-4">{document.id}</td>
                <td className="px-4 py-4">{document.ownerName}</td>
                <td className="px-4 py-4">{document.vehicleNumber}</td>
                <td className="px-4 py-4">{document.documentType}</td>
                <td className="px-4 py-4">{document.submittedDate}</td>
                <td className="px-4 py-4">{document.expiryDate}</td>

                <td className="px-4 py-4">
                  <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs text-amber-400">
                    {document.status}
                  </span>
                </td>

                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      title="View document"
                      className="cursor-pointer text-slate-400 hover:text-blue-400"
                    >
                      <Eye size={17} />
                    </button>

                    <button
                      type="button"
                      title="Approve document"
                      className="cursor-pointer text-emerald-400 hover:text-emerald-300"
                    >
                      <Check size={18} />
                    </button>

                    <button
                      type="button"
                      title="Reject document"
                      className="cursor-pointer text-rose-400 hover:text-rose-300"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DocumentVerification;