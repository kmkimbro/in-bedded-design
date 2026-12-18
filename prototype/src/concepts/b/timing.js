/**
 * How long a message with an Undo stays on screen before it goes away by itself.
 *
 * NOT IN SYSTEM (token gap): Radix Themes and core/design-system/motion.md have no token for how long a
 * message stays up. Motion tokens (--duration-1..5) cover animation only, and Radix Toast's default
 * (5000ms) is too short to notice the message, read it and reach Undo (critique B, H-003).
 * This is the one place Concept B sets it. Candidate for a shared token, e.g. --message-duration-undo.
 * Radix Toast also pauses the timer while the toast is hovered or focused, and when the window loses focus.
 */
export const UNDO_TOAST_MS = 10000;

/** Key the draft import is saved under, so an interrupted import survives a reload (states.md row 48, H-012). */
export const DRAFT_KEY = "concept-b-draft-import";
