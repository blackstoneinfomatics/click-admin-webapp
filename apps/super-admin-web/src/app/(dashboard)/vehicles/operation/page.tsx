"use client";

import React, { useState } from "react";
import {
  Bike,
  Building2,
  ShieldCheck,
  FileCheck2,
} from "lucide-react";

import DriverVehicle from "./components/DriverVehicle";
import CompanyVehicle from "./components/CompanyVehicle";
import VehicleApproved from "./components/VehicleApproved";
import DocumentVerification from "./components/DocumentVerification";

const tabs = [
  {
    id: "driver-vehicle",
    label: "Driver Vehicle",
    icon: Bike,
    component: DriverVehicle,
  },
  {
    id: "company-vehicle",
    label: "Company Vehicle",
    icon: Building2,
    component: CompanyVehicle,
  },
  {
    id: "vehicle-approved",
    label: "Vehicle Approved",
    icon: ShieldCheck,
    component: VehicleApproved,
  },
  {
    id: "document-verification",
    label: "Document Verification",
    icon: FileCheck2,
    component: DocumentVerification,
  },
] as const;

type TabId = (typeof tabs)[number]["id"];

const Page = () => {
  const [activeTab, setActiveTab] =
    useState<TabId>("driver-vehicle");

  const ActiveComponent =
    tabs.find((tab) => tab.id === activeTab)?.component ||
    DriverVehicle;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-6 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex shrink-0 cursor-pointer
                items-center gap-2 px-2 pb-3 pt-2
                text-sm font-medium transition-colors
                ${
                  isActive
                    ? "text-blue-400"
                    : "text-slate-400 hover:text-white"
                }`}
            >
              <Icon size={17} />

              {tab.label}

              {isActive && (
                <span className="absolute inset-x-0 bottom-0 h-0.75 rounded-t-full bg-blue-500" />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      <div>
        <ActiveComponent />
      </div>
    </div>
  );
};

export default Page;