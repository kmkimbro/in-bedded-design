// Mock data for Concept A. Fictional people, dates in early 2027. "Today" in the prototype is fixed.
export const TODAY = "2026-12-18";
export const PHOTOGRAPHER = { firstName: "Dana" }; // known from sign-up (H-009), so never asked again

export const SHOOT_TYPES = [
  { value: "wedding", label: "Wedding" },
  { value: "engagement", label: "Engagement" },
  { value: "family", label: "Family" },
  { value: "newborn", label: "Newborn" },
  { value: "portrait", label: "Portrait" },
  { value: "other", label: "Something else" },
];

export const typeLabel = (v) => SHOOT_TYPES.find((t) => t.value === v)?.label ?? "Shoot";

// Suggested prep for each shoot type, so the first job is useful straight away (assumption: no research on what
// photographers prepare per shoot type).
export const PREP = {
  wedding: ["Send the contract", "Collect the deposit", "Get the day's timeline", "Confirm the shot list"],
  engagement: ["Agree on a location", "Send the what-to-wear guide", "Confirm the time the day before"],
  family: ["Agree on a location", "Send the what-to-wear guide", "Confirm the time the day before"],
  newborn: ["Confirm the due date or birth date", "Send the newborn prep guide", "Confirm the time the day before"],
  portrait: ["Agree on a location", "Confirm the time the day before"],
  other: ["Confirm the details", "Confirm the time the day before"],
};

// Jobs used when jumping to a later state with "Show state".
export const SAMPLE_JOBS = [
  { id: "j1", client: "Hannah & Luis Moreno", date: "2027-01-10", type: "family", done: [] },
  { id: "j2", client: "Grace Okafor", date: "2027-01-21", type: "newborn", done: [] },
  { id: "j3", client: "Priya Shah & Tom Reid", date: "2027-03-13", type: "wedding", done: ["Send the contract"] },
];

export const SAMPLE_DRAFT = { client: "Ellie Brennan", date: "2027-02-06", type: "engagement" };

export const IMPORTED_CLIENT_COUNT = 48;
export const IMPORTED_SAMPLE = ["Abby Lund", "The Castillo family", "Marcus Hale", "Jo & Femi Adeyemi", "Rosa Whitford"];

const toDate = (iso) => new Date(`${iso}T12:00:00`);
export const formatDate = (iso) =>
  toDate(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
export const daysUntil = (iso) => Math.round((toDate(iso) - toDate(TODAY)) / 86400000);
export const inDays = (iso) => {
  const d = daysUntil(iso);
  if (d === 0) return "Today";
  if (d === 1) return "Tomorrow";
  return `In ${d} days`;
};
// A reminder two days before the shoot.
export const reminderDate = (iso) => {
  const d = toDate(iso);
  d.setDate(d.getDate() - 2);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
};
export const byDate = (a, b) => a.date.localeCompare(b.date);
