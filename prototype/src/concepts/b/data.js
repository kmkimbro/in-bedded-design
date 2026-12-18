// Mock data for Concept B. All people are fictional. Dates sit around "today" = 18 Dec 2026.
// The shape of a real photographer's spreadsheet is unknown (journey-map.md, stage 4 gap):
// these columns and problems are an assumption, picked to exercise the review states.

export const TODAY = "2026-12-18";

export const FILES = {
  spreadsheet: { name: "Clients 2026-27.xlsx", kind: "spreadsheet" },
  export: { name: "contacts-export.csv", kind: "export" },
  pasted: { name: "Pasted rows", kind: "pasted" },
  messy: { name: "Bookings & payments.xlsx", kind: "spreadsheet", fixture: "messy" },
};

// Fields a client record has in the product. "skip" = don't import this column.
export const FIELDS = [
  { value: "name", label: "Client name" },
  { value: "first", label: "First name (joined into Client name)" },
  { value: "last", label: "Last name (joined into Client name)" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "date", label: "Shoot date" },
  { value: "type", label: "Shoot type" },
  { value: "location", label: "Location" },
  { value: "notes", label: "Notes" },
  { value: "skip", label: "Don't import" },
];

export const fieldLabel = (v) => FIELDS.find((f) => f.value === v)?.label ?? v;

// Columns as they appear in each source. `key` = where the sample values live in ROWS.
// `guess` = what automatic matching picked; `confidence` = how sure it is.
export const COLUMNS = {
  spreadsheet: [
    { id: "c1", header: "Client", key: "name", guess: "name", confidence: "sure" },
    { id: "c2", header: "Email", key: "email", guess: "email", confidence: "sure" },
    { id: "c3", header: "Mobile", key: "phone", guess: "phone", confidence: "sure" },
    { id: "c4", header: "Date", key: "dateRaw", guess: "date", confidence: "sure" },
    { id: "c5", header: "Type", key: "type", guess: "type", confidence: "sure" },
    { id: "c6", header: "Where", key: "location", guess: "location", confidence: "guess" },
    { id: "c7", header: "Paid?", key: "paid", guess: "skip", confidence: "none" },
    { id: "c8", header: "Notes", key: "notes", guess: "notes", confidence: "sure" },
  ],
  export: [
    { id: "e1", header: "Contact Name", key: "name", guess: "name", confidence: "sure" },
    { id: "e2", header: "Email Address", key: "email", guess: "email", confidence: "sure" },
    { id: "e3", header: "Phone Number", key: "phone", guess: "phone", confidence: "sure" },
    { id: "e4", header: "Event Date", key: "dateRaw", guess: "date", confidence: "sure" },
    { id: "e5", header: "Project Type", key: "type", guess: "type", confidence: "sure" },
    { id: "e6", header: "Venue", key: "location", guess: "location", confidence: "sure" },
    { id: "e7", header: "Lead Source", key: "paid", guess: "skip", confidence: "none" },
    { id: "e8", header: "Project Notes", key: "notes", guess: "notes", confidence: "sure" },
  ],
  // Messy sheet (critique B note 3): names split in two columns, free-text dates, one row per payment,
  // payment columns next to shoot columns. `hint(rows)` explains a guess in words (H-013).
  messy: [
    { id: "m1", header: "First name", key: "first", guess: "first", confidence: "guess",
      hint: () => "Your names are split in two columns. We'll join First name and Surname into one Client name." },
    { id: "m2", header: "Surname", key: "last", guess: "last", confidence: "guess",
      hint: () => "Joined after First name, so “Adaeze” + “Okafor” becomes “Adaeze Okafor”." },
    { id: "m3", header: "Email", key: "email", guess: "email", confidence: "sure" },
    { id: "m4", header: "Phone", key: "phone", guess: "phone", confidence: "sure" },
    { id: "m5", header: "Shoot date", key: "dateRaw", guess: "date", confidence: "guess",
      hint: (rows) => {
        const bad = rows.filter((r) => r.dateRaw && !r.date).length;
        return `${plural(bad, "date")} of ${rows.length} are written as words, like “sometime in May?”. You can fix them in the next step, or bring them in without a date.`;
      } },
    { id: "m6", header: "Package", key: "type", guess: "type", confidence: "guess",
      hint: () => "Looks like the kind of shoot, so we matched it to Shoot type." },
    { id: "m7", header: "Amount", key: "paid", guess: "skip", confidence: "none",
      hint: () => "Payments aren't brought in yet. Your file keeps them." },
    { id: "m8", header: "Paid on", key: "paidOn", guess: "skip", confidence: "guess",
      hint: () => "This is when a payment came in, not the shoot, so we left it out." },
    { id: "m9", header: "Notes", key: "notes", guess: "notes", confidence: "sure" },
  ],
};

// Tabs in a file. Only the messy sheet has more than one.
export const TABS = {
  messy: [
    { value: "Bookings", hint: "This year's shoots and the payments for them" },
    { value: "Old clients", hint: "Shoots from 2025" },
  ],
};

// `date` is the parsed ISO date, null when the cell couldn't be read.
// `problem`: null | { kind: "noName" | "date" | "duplicate", text }
const r = (id, name, email, phone, date, dateRaw, type, location, paid, notes, problem = null) => ({
  id, name, email, phone, date, dateRaw, type, location, paid, notes, problem,
});

export const ROWS = [
  r(1, "The Okafor family", "adaeze.okafor@example.com", "07700 900112", "2027-01-09", "09/01/2027", "Family", "Riverside Park", "Deposit", "Two kids under 5. Golden hour, they'd like the willow trees."),
  r(2, "Ava & Liam Brennan", "ava.brennan@example.com", "07700 900245", "2027-01-23", "23/01/2027", "Engagement", "Hollins Farm", "Deposit", "Wedding booked for Sept, engagement shoot first."),
  r(3, "Priya Shah & Tom Ellery", "priya.shah@example.com", "07700 900318", "2027-02-14", "14/02/2027", "Wedding", "St Anne's Church", "Paid", "Ceremony 1pm. Second shooter: no."),
  r(4, "Marisol Vega", "marisol.v@example.com", "07700 900431", "2027-02-27", "27/02/2027", "Newborn", "Client's home", "Deposit", "Due 3 Feb. Move date if baby is late."),
  r(5, "Hannah & Joe Whitcombe", "hannah.whitcombe@example.com", "07700 900522", "2027-03-06", "06/03/2027", "Wedding", "The Old Mill", "Deposit", ""),
  r(6, "The Lindqvist family", "erik.lindqvist@example.com", "07700 900634", "2027-03-20", "20/03/2027", "Family", "Beach at Westcliff", "", "Grandparents visiting from Sweden."),
  r(7, "Noor Haddad & Sam Price", "noor.haddad@example.com", "07700 900718", "2027-04-10", "10/04/2027", "Wedding", "Ashcombe House", "Deposit", ""),
  r(8, "Grace Abernathy", "grace.abernathy@example.com", "07700 900801", "2027-04-17", "17/04/2027", "Maternity", "Studio", "", ""),
  r(9, "Ruth & Dev Kapoor", "ruth.kapoor@example.com", "07700 900913", null, "sometime in May?", "Wedding", "TBC", "", "Waiting on venue.",
    { kind: "date", text: "Date can't be read: “sometime in May?”" }),
  r(10, "", "jo.whitfield@example.com", "07700 901004", "2027-05-22", "22/05/2027", "Wedding", "Larkspur Barn", "Deposit", "",
    { kind: "noName", text: "No client name" }),
  r(11, "The Ellis family", "kate.ellis@example.com", "07700 901117", null, "TBC", "Family", "", "", "Wants spring, flexible.",
    { kind: "date", text: "Date can't be read: “TBC”" }),
  r(12, "Ava Brennan", "ava.brennan@example.com", "07700 900245", "2026-06-14", "14/06/2026", "Mini session", "Hollins Farm", "Paid", "",
    { kind: "duplicate", text: "Same email as Ava & Liam Brennan" }),
  r(13, "Chloe Martin", "chloe.martin@example.com", "07700 901230", "2026-11-28", "28/11/2026", "Family", "Riverside Park", "Paid", ""),
  r(14, "Oliver & Beth Grant", "beth.grant@example.com", "07700 901342", "2026-10-17", "17/10/2026", "Wedding", "The Old Mill", "Paid", "Album ordered."),
  r(15, "The Nakamura family", "yui.nakamura@example.com", "07700 901455", "2026-10-03", "03/10/2026", "Family", "Botanic Gardens", "Paid", ""),
  r(16, "Isla Fraser", "isla.fraser@example.com", "07700 901561", "2026-09-19", "19/09/2026", "Newborn", "Client's home", "Paid", ""),
  r(17, "Ben & Ana Duarte", "ana.duarte@example.com", "07700 901678", "2026-09-05", "05/09/2026", "Wedding", "Ashcombe House", "Paid", ""),
  r(18, "Lucy Harrow", "lucy.harrow@example.com", "07700 901789", "2026-08-22", "22/08/2026", "Headshots", "Studio", "Paid", ""),
  r(19, "The Osei family", "kofi.osei@example.com", "07700 901890", "2026-08-08", "08/08/2026", "Family", "Beach at Westcliff", "Paid", ""),
  r(20, "Megan & Rhys Llewellyn", "megan.llewellyn@example.com", "07700 901903", "2026-07-25", "25/07/2026", "Wedding", "Larkspur Barn", "Paid", ""),
  r(21, "Sara Lindholm", "sara.lindholm@example.com", "07700 902014", "2026-07-11", "11/07/2026", "Maternity", "Studio", "Paid", ""),
  r(22, "Tariq & Leah Bashir", "leah.bashir@example.com", "07700 902125", "2026-06-27", "27/06/2026", "Wedding", "St Anne's Church", "Paid", ""),
  r(23, "The Moreau family", "claire.moreau@example.com", "07700 902236", "2026-05-30", "30/05/2026", "Family", "Riverside Park", "Paid", ""),
  r(24, "Holly Pemberton", "holly.p@example.com", "07700 902347", "2026-05-16", "16/05/2026", "Newborn", "Client's home", "Paid", ""),
  r(25, "Daniel & Mei Chen", "mei.chen@example.com", "07700 902458", "2026-05-02", "02/05/2026", "Wedding", "Botanic Gardens", "Paid", ""),
  r(26, "Rosa Delgado", "rosa.delgado@example.com", "07700 902569", "2026-04-18", "18/04/2026", "Headshots", "Studio", "Paid", ""),
  r(27, "The Byrne family", "aoife.byrne@example.com", "07700 902670", "2026-04-04", "04/04/2026", "Family", "Hollins Farm", "Paid", ""),
  r(28, "Felix & Nora Adeyemi", "nora.adeyemi@example.com", "07700 902781", "2026-03-21", "21/03/2026", "Wedding", "The Old Mill", "Paid", ""),
  r(29, "Amelia Stone", "amelia.stone@example.com", "07700 902892", "2026-03-07", "07/03/2026", "Maternity", "Studio", "Paid", ""),
  r(30, "The Patel family", "anjali.patel@example.com", "07700 902903", "2026-02-21", "21/02/2026", "Family", "Botanic Gardens", "Paid", ""),
];

// Messy sheet. One row per payment, so some clients appear 2 or 3 times (`mergeInto` = the first row for that client).
// `tab` = which tab of the file the row is on.
const m = (id, tab, first, last, email, phone, date, dateRaw, type, paid, paidOn, notes, extra = {}) => ({
  id, tab, first, last, name: [first, last].filter(Boolean).join(" "), email, phone, date, dateRaw, type, location: "",
  paid, paidOn, notes, problem: null, mergeInto: null, ...extra,
});
const badDate = (raw) => ({ problem: { kind: "date", text: `Date can't be read: “${raw}”` } });
const payment = (into, who) => ({ mergeInto: into, problem: { kind: "merge", text: `Another payment row for ${who}` } });

export const MESSY_ROWS = [
  m(101, "Bookings", "Adaeze", "Okafor", "adaeze.okafor@example.com", "07700 900112", "2027-01-09", "9 Jan", "Family mini", "£150", "02/11/2026", "Two kids under 5. Willow trees."),
  m(102, "Bookings", "Adaeze", "Okafor", "adaeze.okafor@example.com", "07700 900112", "2027-01-09", "9 Jan", "Family mini", "£200", "05/01/2027", "balance", payment(101, "Adaeze Okafor")),
  m(103, "Bookings", "Ava & Liam", "Brennan", "ava.brennan@example.com", "07700 900245", "2027-01-23", "23/1/27", "Engagement", "£100", "14/10/2026", "Wedding in Sept."),
  m(104, "Bookings", "Priya", "Shah", "priya.shah@example.com", "07700 900318", null, "Valentine's day", "Wedding full day", "£500", "01/03/2026", "Ceremony 1pm.", badDate("Valentine's day")),
  m(105, "Bookings", "Priya", "Shah", "priya.shah@example.com", "07700 900318", null, "Valentine's day", "Wedding full day", "£500", "01/09/2026", "", payment(104, "Priya Shah")),
  m(106, "Bookings", "Priya", "Shah", "priya.shah@example.com", "07700 900318", null, "Valentine's day", "Wedding full day", "£800", "", "final due 14 Jan", payment(104, "Priya Shah")),
  m(107, "Bookings", "Marisol", "Vega", "marisol.v@example.com", "07700 900431", "2027-02-27", "27 Feb 2027", "Newborn", "£80", "20/11/2026", "Due 3 Feb."),
  m(108, "Bookings", "Hannah", "Whitcombe", "hannah.whitcombe@example.com", "07700 900522", null, "March-ish", "Wedding half day", "£250", "11/08/2026", "", badDate("March-ish")),
  m(109, "Bookings", "Erik", "Lindqvist", "erik.lindqvist@example.com", "07700 900634", "2027-03-20", "20/03/2027", "Family", "", "", "Grandparents visiting."),
  m(110, "Bookings", "Noor", "Haddad", "noor.haddad@example.com", "07700 900718", "2027-04-10", "10.04.27", "Wedding full day", "£500", "30/06/2026", ""),
  m(111, "Bookings", "Grace", "Abernathy", "grace.abernathy@example.com", "07700 900801", "2027-04-17", "17 April", "Maternity", "", "", ""),
  m(112, "Bookings", "Ruth", "Kapoor", "ruth.kapoor@example.com", "07700 900913", null, "sometime in May?", "Wedding", "", "", "Waiting on venue.", badDate("sometime in May?")),
  m(113, "Bookings", "", "", "jo.whitfield@example.com", "07700 901004", "2027-05-22", "22/05/2027", "Wedding", "£300", "12/09/2026", "",
    { problem: { kind: "noName", text: "No client name" } }),
  m(114, "Bookings", "Kate", "Ellis", "kate.ellis@example.com", "07700 901117", null, "TBC", "Family", "", "", "Wants spring.", badDate("TBC")),
  m(115, "Bookings", "Chloe", "Martin", "chloe.martin@example.com", "07700 901230", "2026-11-28", "28/11/2026", "Family mini", "£150", "28/11/2026", ""),
  m(116, "Bookings", "Beth", "Grant", "beth.grant@example.com", "07700 901342", "2026-10-17", "17/10/2026", "Wedding full day", "£900", "01/05/2026", ""),
  m(117, "Bookings", "Beth", "Grant", "beth.grant@example.com", "07700 901342", "2026-10-17", "17/10/2026", "Album", "£350", "02/12/2026", "Album ordered.", payment(116, "Beth Grant")),
  m(118, "Bookings", "Yui", "Nakamura", "yui.nakamura@example.com", "07700 901455", "2026-10-03", "3 Oct", "Family", "£180", "03/10/2026", ""),
  m(119, "Bookings", "Isla", "Fraser", "isla.fraser@example.com", "07700 901561", "2026-09-19", "19/09/2026", "Newborn", "£220", "19/09/2026", ""),
  m(120, "Bookings", "Lucy", "Harrow", "lucy.harrow@example.com", "07700 901789", "2026-08-22", "22/08/2026", "Headshots", "£120", "22/08/2026", ""),
  m(121, "Old clients", "Megan", "Llewellyn", "megan.llewellyn@example.com", "07700 901903", "2025-07-25", "25/07/2025", "Wedding", "£1,400", "", ""),
  m(122, "Old clients", "Sara", "Lindholm", "sara.lindholm@example.com", "07700 902014", "2025-07-11", "11/07/2025", "Maternity", "£180", "", ""),
  m(123, "Old clients", "Tariq", "Bashir", "leah.bashir@example.com", "07700 902125", null, "June 2025", "Wedding", "£1,200", "", "", badDate("June 2025")),
  m(124, "Old clients", "Claire", "Moreau", "claire.moreau@example.com", "07700 902236", "2025-05-30", "30/05/2025", "Family", "£180", "", ""),
  m(125, "Old clients", "Ava", "Brennan", "ava.brennan@example.com", "07700 900245", "2025-06-14", "14/06/2025", "Mini session", "£90", "", "",
    { problem: { kind: "duplicate", text: "Same email as Ava & Liam Brennan on Bookings" } }),
  m(126, "Old clients", "Holly", "Pemberton", "holly.p@example.com", "07700 902347", "2025-05-16", "16/05/2025", "Newborn", "£220", "", ""),
];

/** Test files the prototype can load. `columns` and `rows` drive matching and review. */
export const FIXTURES = {
  tidy: { label: "Tidy sheet", file: FILES.spreadsheet, columns: "spreadsheet", rows: () => ROWS, tabs: null },
  messy: {
    label: "Messy sheet (split names, word dates, payment rows, 2 tabs)",
    file: FILES.messy,
    columns: "messy",
    rows: (tab) => MESSY_ROWS.filter((r) => tab === "both" || r.tab === tab),
    tabs: TABS.messy,
  },
};

// Upcoming jobs first, soonest first; then rows without a date; then past jobs, newest first.
export const sortRows = (rows) => {
  const rank = (x) => (x.date && x.date >= TODAY ? 0 : x.date ? 2 : 1);
  return [...rows].sort((a, b) => {
    const d = rank(a) - rank(b);
    if (d) return d;
    if (rank(a) === 0) return a.date.localeCompare(b.date);
    if (rank(a) === 2) return b.date.localeCompare(a.date);
    return a.id - b.id;
  });
};

export const isUpcoming = (row) => Boolean(row.date && row.date >= TODAY);

const fmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
export const formatDate = (iso) => (iso ? fmt.format(new Date(`${iso}T12:00:00`)) : "");

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
