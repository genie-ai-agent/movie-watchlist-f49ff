import { db, $, esc, ago, flash } from "./db.js";

let rating = 0;
const COLORS = ["c1", "c2", "c3", "c4"];

export async function loadWall() {
  const wall = $("#wall");
  const { data, error } = await db
    .from("reviews")
    .select("id, movie, body, author, rating, created_at")
    .order("created_at", { ascending: false })
    .limit(80);

  if (error) {
    $("#wall-status").innerHTML = '<p class="err">The wall is unreachable right now.</p>';
    return;
  }
  const rows = data || [];
  $("#review-count").textContent = rows.length;

  if (!rows.length) {
    wall.innerHTML = "";
    $("#wall-status").innerHTML = '<p class="empty">Blank wall. Be the first to run your mouth.</p>';
    return;
  }
  $("#wall-status").textContent = "";
  wall.innerHTML = rows.map((r, i) => {
    return '<article class="note ' + COLORS[i % COLORS.length] + '">' +
      '<p class="note-movie">' + esc(r.movie) + '</p>' +
      '<p class="note-body">' + esc(r.body) + '</p>' +
      '<p class="note-foot"><span class="note-who">' + esc(r.author || "anonymous") + '</span>' +
      (r.rating ? '<span class="note-rating">' + "★".repeat(r.rating) + '</span>' : "") +
      '<span class="note-when">' + ago(r.created_at) + '</span></p></article>';
  }).join("");
}

export function initWall() {
  $("#rv-stars").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const v = Number(b.dataset.v);
    rating = rating === v ? 0 : v;
    Array.from($("#rv-stars").children).forEach((s) => {
      s.classList.toggle("on", Number(s.dataset.v) <= rating);
    });
  });

  $("#review-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const movie = $("#rv-movie").value.trim();
    const body = $("#rv-body").value.trim();
    const author = $("#rv-author").value.trim() || null;
    if (!movie || !body) {
      flash($("#rv-msg"), "Movie and one line, minimum.", "bad");
      return;
    }
    const { error } = await db.from("reviews")
      .insert({ movie: movie, body: body, author: author, rating: rating || null })
      .select();
    if (error) {
      flash($("#rv-msg"), error.message, "bad");
      return;
    }
    $("#review-form").reset();
    rating = 0;
    Array.from($("#rv-stars").children).forEach((s) => s.classList.remove("on"));
    flash($("#rv-msg"), "Posted. It's on the wall for good.", "ok");
    await loadWall();
  });
}
