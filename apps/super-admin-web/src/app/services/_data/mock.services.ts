
import type { ServiceAreaRecord } from "../_types/service.types";

export const mockServices: ServiceAreaRecord[] = [
    {
        id: "srv-001",
        code: "CBS-TRI-001",
        name: "Trichy Central Service",

        country: "India",
        countryCode: "IN",
        state: "Tamil Nadu",
        stateCode: "TN",
        city: "Tiruchirappalli",

        timezone: "Asia/Kolkata",

        boundary: {
            type: "Polygon",
            coordinates: [
                [
                    [78.681, 10.819],
                    [78.69, 10.821],
                    [78.694, 10.812],
                    [78.684, 10.809],
                    [78.681, 10.819],
                ],
            ],
        },

        is24x7: true,
        status: "ACTIVE",

        createdById: null,
        updatedById: null,

        createdAt: "2026-11-20T10:30:00.000Z",
        updatedAt: "2026-11-20T10:30:00.000Z",
        deletedAt: null,
    },
    {
        id: "srv-002",
        code: "CBS-CHE-002",
        name: "Chennai South Service",

        country: "India",
        countryCode: "IN",
        state: "Tamil Nadu",
        stateCode: "TN",
        city: "Chennai",

        timezone: "Asia/Kolkata",

        boundary: null,

        is24x7: false,
        status: "ACTIVE",

        createdById: null,
        updatedById: null,

        createdAt: "2026-11-18T08:00:00.000Z",
        updatedAt: "2026-11-18T08:00:00.000Z",
        deletedAt: null,
    },
    {
        id: "srv-003",
        code: "CBS-CBE-003",
        name: "Coimbatore North Service",

        country: "India",
        countryCode: "IN",
        state: "Tamil Nadu",
        stateCode: "TN",
        city: "Coimbatore",

        timezone: "Asia/Kolkata",

        boundary: null,

        is24x7: true,
        status: "INACTIVE",

        createdById: null,
        updatedById: null,

        createdAt: "2026-11-15T09:15:00.000Z",
        updatedAt: "2026-11-15T09:15:00.000Z",
        deletedAt: null,
    },
    {
        id: "srv-004",
        code: "CBS-MDU-004",
        name: "Madurai Central Service",

        country: "India",
        countryCode: "IN",
        state: "Tamil Nadu",
        stateCode: "TN",
        city: "Madurai",

        timezone: "Asia/Kolkata",

        boundary: null,

        is24x7: false,
        status: "DRAFT",

        createdById: null,
        updatedById: null,

        createdAt: "2026-11-12T11:45:00.000Z",
        updatedAt: "2026-11-12T11:45:00.000Z",
        deletedAt: null,
    },
];
