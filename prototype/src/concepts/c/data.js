// Concept C mock data. All people are fictional. Dates are early 2027 (today in the prototype: Fri 18 Dec 2026).

export const TODAY_LABEL = "Fri 18 Dec 2026";

export const EMAIL_PROVIDERS = [
  { value: "gmail", label: "Gmail", supported: true },
  { value: "outlook", label: "Outlook", supported: true },
  { value: "other", label: "Something else", supported: false },
];

export const GALLERY_PROVIDERS = [
  { value: "pixieset", label: "Pixieset", supported: true },
  { value: "shootproof", label: "ShootProof", supported: true },
  { value: "other", label: "Something else", supported: false },
];

export const LOOKBACK = [
  { value: "6", label: "Last 6 months" },
  { value: "12", label: "Last 12 months" },
  { value: "24", label: "Last 2 years" },
];

// What each connection reads, and what it never does (trust, said up front).
export const READS = {
  email: {
    reads: [
      "Names and email addresses of people who wrote to you about a shoot",
      "Dates, venues and shoot types mentioned in those messages",
    ],
    never: ["Send, delete or change any email", "Keep the text of your messages", "Look further back than you choose"],
    why: "Most of your inquiries and bookings start in email, so that's where your clients already are.",
  },
  gallery: {
    reads: ["Client names and email addresses on your galleries", "Session dates and gallery names"],
    never: ["See or copy your photos", "Change or share any gallery", "Contact your clients"],
    why: "Anyone you've delivered photos to is already a client there, so you don't type them in twice.",
  },
};

// source: "email" | "gallery" | "both"
// confidence: "high" | "check"
// job: null when we found no upcoming job
export const FOUND = [
  {
    id: "alvarez",
    name: "The Alvarez family",
    email: "marisol.alvarez@example.com",
    source: "gallery",
    job: { type: "Family session", date: "2027-01-17", label: "Sun 17 Jan 2027" },
    confidence: "high",
    evidence: "Gallery \"Alvarez – Winter 2027\" with session date 17 Jan 2027",
  },
  {
    id: "hannah",
    name: "Hannah Lee",
    email: "hannah.lee@example.com",
    source: "email",
    job: { type: "Engagement shoot", date: "2027-01-23", label: "Sat 23 Jan 2027" },
    confidence: "high",
    evidence: "Email 30 Nov: \"Booked! See you Saturday 23 January at the botanic gardens.\"",
  },
  {
    id: "sofia",
    name: "Sofia Rossi",
    email: "sofia@rossidesign.example",
    source: "email",
    job: { type: "Headshots", date: "2027-01-28", label: "Thu 28 Jan 2027" },
    confidence: "high",
    evidence: "Email 11 Dec: \"Thursday 28 Jan at 10am works, deposit sent.\"",
  },
  {
    id: "olivia",
    name: "Olivia Grant",
    email: "olivia.grant@example.com",
    source: "both",
    job: { type: "Newborn session", date: "2027-02-10", label: "About 10 Feb 2027" },
    confidence: "check",
    reason: "This is her due date, not a booked session",
    evidence: "Email 2 Dec: \"Baby is due around 10 February, can we book a newborn shoot after?\"",
  },
  {
    id: "rosa",
    name: "Rosa Delgado",
    email: "rosa.delgado@example.com",
    source: "email",
    job: { type: "Family mini session", date: "2027-02-13", label: "Sat 13 Feb 2027" },
    confidence: "high",
    evidence: "Email 6 Dec: \"Signed up for the 13 Feb mini session, 2:30 slot.\"",
  },
  {
    id: "priya",
    name: "Priya Nair & Sam Okafor",
    email: "priya.nair@example.com",
    source: "both",
    job: { type: "Wedding", date: "2027-03-06", label: "Sat 6 Mar 2027" },
    confidence: "high",
    evidence: "Email 2 Dec: \"Contract signed for our wedding on 6 March at Hollins Barn.\"",
  },
  {
    id: "bennett",
    name: "Marcus & Jo Bennett",
    email: "jo.bennett@example.com",
    source: "email",
    job: { type: "Wedding", date: "2027-05-22", label: "22 May 2027?" },
    confidence: "check",
    reason: "They asked about this date but haven't booked",
    evidence: "Email 9 Dec: \"We're thinking 22 May? Is that free for you?\"",
  },
  {
    id: "kenji",
    name: "Kenji Watanabe & Lily Moore",
    email: "lily.moore@example.com",
    source: "email",
    job: { type: "Wedding", date: "2027-06-12", label: "Sat 12 Jun 2027" },
    confidence: "high",
    evidence: "Email 14 Nov: \"Deposit paid for 12 June, so excited!\"",
  },
  {
    id: "grace",
    name: "Grace O'Neill",
    email: "grace.oneill@example.com",
    source: "email",
    job: null,
    confidence: "high",
    note: "Asked about pricing on 9 Dec. Waiting on your reply",
    evidence: "Email 9 Dec: \"Hi! Could you send your family session prices?\"",
  },
  {
    id: "patel",
    name: "Tom & Aisha Patel",
    email: "aisha.patel@example.com",
    source: "gallery",
    job: null,
    confidence: "high",
    note: "Past client. Wedding gallery delivered Oct 2026",
    evidence: "Gallery \"Patel Wedding\" delivered 14 Oct 2026",
  },
  {
    id: "fischer",
    name: "Ella & Noah Fischer",
    email: "ella.fischer@example.com",
    source: "gallery",
    job: null,
    confidence: "high",
    note: "Past client. Wedding gallery delivered Sep 2026",
    evidence: "Gallery \"Fischer Wedding\" delivered 21 Sep 2026",
  },
  {
    id: "kowalski",
    name: "The Kowalski family",
    email: "anna.kowalski@example.com",
    source: "gallery",
    job: null,
    confidence: "high",
    note: "Past client. Family gallery delivered Jun 2026",
    evidence: "Gallery \"Kowalski Family – Summer\" delivered 2 Jun 2026",
  },
  {
    id: "dankim",
    name: "Daniel Kim",
    email: "dan.kim@example.com",
    source: "both",
    job: null,
    confidence: "check",
    reason: "Might be the same person as \"Dan Kim\" in your gallery tool. We joined them",
    evidence: "Email from daniel.kim@example.com and gallery client \"Dan Kim\" (dan.kim@example.com)",
  },
  {
    id: "carter",
    name: "Ben Carter",
    email: "orders@printlab.example",
    source: "email",
    job: null,
    confidence: "check",
    reason: "Might not be a client: these look like print lab orders",
    evidence: "Email 3 Dec from orders@printlab.example: \"Your print order has shipped\"",
  },
];

// Critique C-1: a NOISY test inbox, selectable in the prototype bar, so review faces real mess and the test can tell
// "confirm" apart from "fix". The tidy set above is 10 of 14 right. This adds print labs, suppliers, newsletters, a
// venue, a past client with no future job, and one person under two addresses. Some noise is flagged "Check this";
// some is deliberately marked "Looks right" (marked WRONG ON PURPOSE below), because a real scanner will miss some.
// All invented: there's no research on what photographers' inboxes actually contain.
export const NOISE = [
  {
    id: "brightwater",
    name: "Brightwater Print Lab",
    email: "orders@brightwaterprints.example",
    source: "email",
    job: { type: "Session", date: "2027-01-08", label: "Fri 8 Jan 2027" },
    confidence: "high", // WRONG ON PURPOSE: a print order's ready date read as a booking
    evidence: "Email 15 Dec: \"Your order #4471 will be ready for collection on Friday 8 January.\"",
  },
  {
    id: "folio",
    name: "Folio Albums",
    email: "hello@folioalbums.example",
    source: "email",
    job: null,
    confidence: "check",
    reason: "Might be a supplier, not a client: these look like album proofs",
    evidence: "Email 4 Dec: \"Your album proof for the Patel wedding is ready to approve.\"",
  },
  {
    id: "lensrent",
    name: "Lens Rental Co",
    email: "bookings@lensrental.example",
    source: "email",
    job: null,
    confidence: "high", // WRONG ON PURPOSE: a gear rental "booking" read as a client
    note: "Wrote about a booking on 10 Dec",
    evidence: "Email 10 Dec: \"Your booking for the 85mm f/1.4 is confirmed.\"",
  },
  {
    id: "newsletter",
    name: "Shoot & Share Weekly",
    email: "news@shootandshare.example",
    source: "email",
    job: null,
    confidence: "check",
    reason: "Looks like a newsletter, not a person",
    evidence: "Email 14 Dec: \"5 ways to book more mini sessions this spring\"",
  },
  {
    id: "hollins",
    name: "Hollins Barn Events",
    email: "events@hollinsbarn.example",
    source: "email",
    job: { type: "Wedding", date: "2027-03-06", label: "Sat 6 Mar 2027" },
    confidence: "high", // WRONG ON PURPOSE: the venue's newsletter mentions Priya & Sam's date, so the job is duplicated
    evidence: "Email 1 Dec: \"Our 2027 season opens with a wedding on 6 March. Supplier parking is at the rear.\"",
  },
  {
    id: "hannah2",
    name: "Hannah L.",
    email: "hannah@leefamily.example",
    source: "email",
    job: null,
    confidence: "high", // WRONG ON PURPOSE: same person as Hannah Lee, from her personal address, not joined
    note: "Asked about engagement shoots in October",
    evidence: "Email 12 Oct from hannah@leefamily.example: \"Hi, it's Hannah. Do you do engagement shoots in spring?\"",
  },
  {
    id: "moreno",
    name: "Chris Moreno",
    email: "chris.moreno@example.com",
    source: "email",
    job: null,
    confidence: "high",
    note: "Past client. Paid for a portrait session in Jul 2026",
    evidence: "Email 22 Jul: \"Invoice paid, thanks so much for the portraits!\"",
  },
  {
    id: "jamie",
    name: "jamie_k",
    email: "no-reply@instagram.example",
    source: "email",
    job: null,
    confidence: "check",
    reason: "Only a username from an Instagram notification. We couldn't find a name or email",
    evidence: "Email 13 Dec from Instagram: \"jamie_k sent you a message.\"",
  },
];

export const FOUND_NOISY = [...FOUND, ...NOISE];

// Which test inbox the prototype uses (prototype-only control).
export const INBOXES = {
  tidy: { label: "Tidy inbox", rows: FOUND },
  noisy: { label: "Noisy inbox", rows: FOUND_NOISY },
};

export const SOURCE_LABEL = { email: "Email", gallery: "Gallery tool", both: "Email and gallery tool", manual: "Added by you" };
