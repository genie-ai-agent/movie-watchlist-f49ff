import { db, $, flash } from "./db.js";

let mode = "signin";
let onChange = async () => {};

export function initAuth(cb) {
  onChange = cb;

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      mode = tab.dataset.mode;
      document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("is-on", t === tab));
      $("#name-field").hidden = mode !== "signup";
      $("#auth-submit").textContent = mode === "signup" ? "create account" : "sign in";
      $("#auth-pass").autocomplete = mode === "signup" ? "new-password" : "current-password";
      flash($("#auth-msg"), "");
    });
  });

  $("#auth-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("#auth-email").value.trim();
    const password = $("#auth-pass").value;
    const name = $("#auth-name").value.trim() || email.split("@")[0];
    const btn = $("#auth-submit");
    if (!email || password.length < 6) {
      flash($("#auth-msg"), "Email plus a password of at least 6 characters.", "bad");
      return;
    }
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "one sec…";
    flash($("#auth-msg"), "");
    try {
      const res = mode === "signup"
        ? await db.auth.signUp.email({ email, password, name })
        : await db.auth.signIn.email({ email, password });
      if (res && res.error) throw new Error(res.error.message || "That didn't work.");
      $("#auth-form").reset();
      await onChange();
    } catch (err) {
      flash($("#auth-msg"), err.message || "Could not sign you in.", "bad");
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  });

  $("#signout").addEventListener("click", async () => {
    await db.auth.signOut();
    await onChange();
  });
}

export async function currentUser() {
  try {
    const session = await db.auth.getSession();
    const s = session && session.data ? session.data : session;
    if (!s) return null;
    const user = s.user || (s.session && s.session.user) || null;
    return user;
  } catch (e) {
    return null;
  }
}
