import { createWland, type Wland } from "wland/client";
import wasm from "wland/wland.wasm?url";
import "./desktop.css";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const handle = $("handle");
const toggle = $<HTMLButtonElement>("toggle");
const status = $("status");
const menu = $("menu");
const hint = $("hint");
// Thunderbird appends its name to every window title; the handle has no room for it.
const shortTitle = (title: string) =>
  title.replace(/ [-–—] (Mozilla )?Thunderbird$/, "") || "Untitled";
let wl: Wland | undefined;
let connection: "connecting" | "open" | "lost" | "elsewhere" = "connecting";

// The handle and the menu never take DOM focus: that would take the keyboard from the focused window.
for (const el of [handle, menu]) el.addEventListener("mousedown", (e) => e.preventDefault());

toggle.onclick = () => (menu.hidden ? openMenu() : closeMenu());
addEventListener(
  "pointerdown",
  (e) => {
    const target = e.target as Node;
    if (!menu.hidden && !menu.contains(target) && !toggle.contains(target)) closeMenu();
  },
  true,
);
addEventListener(
  "keydown",
  (e) => {
    if (e.key === "Escape") closeMenu();
  },
  true,
);
addEventListener("blur", closeMenu);

function openMenu() {
  renderMenu();
  menu.hidden = false;
  toggle.setAttribute("aria-expanded", "true");
}

function closeMenu() {
  menu.hidden = true;
  toggle.setAttribute("aria-expanded", "false");
}

function renderMenu() {
  const list = wl ? wl.windows() : [];
  menu.replaceChildren(
    ...list.map((w) => {
      const item = document.createElement("button");
      item.type = "button";
      item.setAttribute("role", "menuitemradio");
      item.setAttribute("aria-checked", String(w.focused && !w.minimized));
      item.textContent = shortTitle(w.title);
      if (w.minimized) item.className = "minimized";
      // Raising also restores a minimized window.
      item.onclick = () => {
        closeMenu();
        w.raise();
      };
      return item;
    }),
  );
}

function render() {
  const list = wl ? wl.windows() : [];
  // While the first connection is being made, the page shows only the hint.
  const problem = connection === "lost" || connection === "elsewhere";
  const hidden = list.some((w) => w.minimized);
  const choice = list.length > 1 || hidden;
  hint.hidden = list.length > 0 || problem;
  handle.hidden = !problem && !choice;
  handle.dataset.state = problem ? connection : "windows";
  toggle.hidden = problem || !choice;
  status.hidden = !problem;
  toggle.textContent = `${list.length} ${list.length === 1 ? "window" : "windows"}`;
  if (problem || !choice) closeMenu();
  if (!menu.hidden) renderMenu();
  const focused = list.find((w) => w.focused && !w.minimized);
  document.title = focused ? `${shortTitle(focused.title)} — Thunderbird` : "Thunderbird";
}

function setConnection(state: typeof connection, text: string, action?: HTMLElement) {
  connection = state;
  status.textContent = text;
  if (action) status.append(action);
  render();
}

try {
  wl = await createWland({
    container: $("desktop"),
    wasm,
    onWindowsChange: render,
    onEvent(ev) {
      switch (ev.type) {
        case "open":
          setConnection("open", "");
          break;
        case "error":
          console.warn("wland:", ev.detail);
          break;
        case "close":
          // Taken over by another tab: no automatic reload, that would take the session
          // straight back (ping-pong); the user decides.
          if (ev.takenOver) {
            const back = document.createElement("button");
            back.type = "button";
            back.textContent = "Use here";
            back.onclick = () => location.reload();
            setConnection("elsewhere", "Open in another tab", back);
          } else {
            setConnection("lost", "Reconnecting…");
            setTimeout(() => location.reload(), 3000);
          }
          break;
      }
    },
  });
  render();
} catch (e) {
  setConnection("lost", `Could not start: ${String(e)}`);
}
