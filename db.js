import { createClient } from "https://esm.sh/@neondatabase/neon-js@0.7.0-beta";

export const db = createClient({
  auth: {
    url: "https://ep-falling-bird-av95rx34.neonauth.c-11.us-east-1.aws.neon.tech/neondb/auth",
    allowAnonymous: true,
  },
  dataApi: {
    url: "https://ep-falling-bird-av95rx34.apirest.c-11.us-east-1.aws.neon.tech/neondb/rest/v1",
  },
});

export const $ = (sel) => document.querySelector(sel);

export function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

export function ago(iso) {
  if (!iso) return "";
  const secs = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (secs < 60) return "just now";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return mins + "m ago";
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs + "h ago";
  const days = Math.floor(hrs / 24);
  if (days < 30) return days + "d ago";
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function flash(el, text, kind) {
  el.textContent = text || "";
  el.dataset.kind = kind || "";
}
