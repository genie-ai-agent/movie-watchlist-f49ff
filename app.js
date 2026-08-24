import { $ } from "./db.js";
import { initAuth, currentUser } from "./auth.js";
import { initList, loadList } from "./watchlist.js";
import { initWall, loadWall } from "./reviews.js";

async function paint() {
  const user = await currentUser();
  const signedIn = !!user;

  $("#list-skeleton").hidden = true;
  $("#auth-pane").hidden = signedIn;
  $("#list-pane").hidden = !signedIn;
  $("#signout").hidden = !signedIn;
  $("#gate-link").hidden = signedIn;

  const who = $("#who");
  who.hidden = !signedIn;
  if (signedIn) {
    who.textContent = user.name || user.email || "you";
    await loadList();
  }
}

initAuth(paint);
initList();
initWall();
loadWall();
paint();
