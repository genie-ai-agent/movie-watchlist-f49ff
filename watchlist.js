import { db, $, esc, flash } from "./db.js";

let rows = [];

export async function loadList() {
  const { data, error } = await db
    .from("watchlist")
    .select("id, title, year, watched, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) {
    $("#list-status").innerHTML = '<p class="err">Couldn\'t load your list: ' + esc(error.message) + "</p>";
    return;
  }
  rows = data || [];
  render();
}

function render() {
  const ul = $("#list");
  const seen = rows.filter((r) => r.watched).length;
  $("#stat-total").textContent = rows.length;
  $("#stat-seen").textContent = seen;

  if (!rows.length) {
    ul.innerHTML = "";
    $("#list-status").innerHTML = '<p class="empty">Nothing queued up yet. Add the one you keep meaning to watch.</p>';
    return;
  }
  $("#list-status").textContent = "";
  ul.innerHTML = rows.map((r) => {
    return '<li class="stub' + (r.watched ? " is-seen" : "") + '" data-id="' + r.id + '">' +
      '<button class="stub-check" data-act="toggle" aria-label="' + (r.watched ? "mark unwatched" : "mark watched") + '"><span>' + (r.watched ? "✓" : "") + '</span></button>' +
      '<div class="stub-body"><p class="stub-title">' + esc(r.title) + '</p>' +
      '<p class="stub-meta">' + (r.year ? esc(r.year) : "year unknown") + '</p></div>' +
      (r.watched ? '<span class="seen-stamp">SEEN</span>' : "") +
      '<button class="stub-x" data-act="del" aria-label="remove">×</button></li>';
  }).join("");
}

export function initList() {
  $("#add-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = $("#add-title").value.trim();
    const yearRaw = $("#add-year").value.trim();
    if (!title) return;
    const year = /^[0-9]{4}$/.test(yearRaw) ? Number(yearRaw) : null;
    const { error } = await db.from("watchlist").insert({ title: title, year: year }).select();
    if (error) {
      flash($("#add-msg"), error.message, "bad");
      return;
    }
    flash($("#add-msg"), "");
    $("#add-form").reset();
    $("#add-title").focus();
    await loadList();
  });

  $("#list").addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const li = btn.closest(".stub");
    const id = Number(li.dataset.id);
    const row = rows.find((r) => r.id === id);
    if (!row) return;

    if (btn.dataset.act === "toggle") {
      li.classList.toggle("is-seen");
      const { error } = await db.from("watchlist").update({ watched: !row.watched }).eq("id", id);
      if (error) flash($("#add-msg"), error.message, "bad");
    } else {
      li.classList.add("is-going");
      const { error } = await db.from("watchlist").delete().eq("id", id);
      if (error) flash($("#add-msg"), error.message, "bad");
    }
    await loadList();
  });
}
