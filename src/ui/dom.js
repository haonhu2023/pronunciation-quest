// Tiện ích DOM dùng chung.
import { store, rankOf } from "../engine/game.js";

export const $ = (s) => document.querySelector(s);
export const app = () => $("#app");
export function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200);
}
export function header() {
  const s = store.save;
  $("#st-streak").textContent = s.streak;
  $("#st-xp").textContent = s.xp;
  $("#st-rank").textContent = rankOf(s.xp);
}
export function nav(active) {
  header();
  document.querySelectorAll("nav button").forEach((b) => b.classList.toggle("on", b.dataset.go === active));
}
