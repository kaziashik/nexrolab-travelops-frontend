import type { Agency, User } from "@/types";

export const AGENCIES: Agency[] = [
  {
    id: "ag-meridian",
    name: "Meridian Global Mobility",
    code: "MGM",
    headquarters: "London, UK",
    activeClients: 128,
    plan: "Enterprise",
  },
  {
    id: "ag-atlas",
    name: "Atlas Visa Partners",
    code: "AVP",
    headquarters: "Toronto, Canada",
    activeClients: 84,
    plan: "Enterprise",
  },
  {
    id: "ag-horizon",
    name: "Horizon Relocation Desk",
    code: "HRD",
    headquarters: "Dubai, UAE",
    activeClients: 52,
    plan: "Growth",
  },
];

export const USERS: User[] = [
  {
    id: "usr-owner-1",
    name: "Elena Rostova",
    email: "elena.rostova@meridianmobility.com",
    role: "owner",
    title: "Agency Owner & Managing Director",
    agencyId: "ag-meridian",
    assignedApplicationIds: [],
  },
  {
    id: "usr-officer-1",
    name: "Alistair Sterling",
    email: "a.sterling@meridianmobility.com",
    role: "officer",
    title: "Senior Country Processing Officer (UK & Schengen)",
    agencyId: "ag-meridian",
    countrySpecialty: "United Kingdom",
    assignedApplicationIds: [
      "app-101",
      "app-103",
      "app-104",
      "app-107",
      "app-112",
      "app-116",
    ],
  },
  {
    id: "usr-officer-2",
    name: "Meera Nair",
    email: "m.nair@meridianmobility.com",
    role: "officer",
    title: "Country Processing Officer (Canada & Australia)",
    agencyId: "ag-meridian",
    countrySpecialty: "Canada",
    assignedApplicationIds: [
      "app-102",
      "app-105",
      "app-109",
      "app-114",
      "app-118",
    ],
  },
];

export const DEFAULT_OWNER = USERS[0];
export const DEFAULT_OFFICER = USERS[1];
