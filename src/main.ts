// Thunderbird in a browser tab. wland draws Thunderbird's windows into #desktop; a handle at
// the top edge switches between windows and reports when the link to the relay is down.
import { createWland, type Event as WlandEvent, type WindowEntry, type Wland } from "wland/client";
import wasm from "wland/wland.wasm?url";
import "./desktop.css";

/** The link to wlandr. wland reconnects a dropped session link by itself, with back-off. */
type Connection = "connecting" | "open" | "reconnecting" | "elsewhere" | "failed";

const desktop = byId("desktop");
const hint = byId("hint");
const handle = byId("handle");
const toggle = byId<HTMLButtonElement>("toggle");
const statusText = byId("status-text");
const takeBack = byId<HTMLButtonElement>("take-back");
const menu = byId("menu");

let wl: Wland | undefined;
let connection: Connection = "connecting";
let failure = "";

// The handle and the menu never take DOM focus: that would take the keyboard from Thunderbird.
for (const el of [handle, menu]) el.addEventListener("mousedown", (e) => e.preventDefault());

toggle.addEventListener("click", () => setMenuOpen(menu.hidden === true));
// Another tab has the session and this one stays closed until asked: reloading on its own would
// take the session straight back and start a tug of war.
takeBack.addEventListener("click", () => location.reload());
// Capture phase: wland's own listeners must not hide these from the menu.
addEventListener(
  "pointerdown",
  (e) => {
    const target = e.target as Node;
    if (!menu.contains(target) && !toggle.contains(target)) setMenuOpen(false);
  },
  true,
);
addEventListener("keydown", (e) => e.key === "Escape" && setMenuOpen(false), true);
addEventListener("blur", () => setMenuOpen(false));

try {
  wl = await createWland({ container: desktop, wasm, onWindowsChange: render, onEvent });
  render();
} catch (error) {
  failure = `Could not start: ${String(error)}`;
  setConnection("failed");
}

function onEvent(event: WlandEvent) {
  switch (event.type) {
    case "open":
      setConnection("open");
      break;
    case "close":
      setConnection(event.takenOver ? "elsewhere" : "reconnecting");
      break;
    case "error":
      console.warn("wland:", event.detail);
      break;
  }
}

function setConnection(next: Connection) {
  connection = next;
  render();
}

function render() {
  const list = windows();
  const problem = statusMessage();
  const canSwitch = list.length > 1 || list.some((w) => w.minimized);

  hint.hidden = list.length > 0 || problem !== undefined;
  handle.hidden = problem === undefined && !canSwitch;
  handle.dataset.state = problem === undefined ? "windows" : connection;
  toggle.hidden = problem !== undefined;
  toggle.textContent = `${list.length} ${list.length === 1 ? "window" : "windows"}`;
  statusText.parentElement!.hidden = problem === undefined;
  statusText.textContent = problem ?? "";
  takeBack.hidden = connection !== "elsewhere";

  if (handle.hidden || toggle.hidden) setMenuOpen(false);
  else if (!menu.hidden) renderMenu();

  const front = list.find(isFront);
  document.title = front ? `${shortTitle(front.title)} — Thunderbird` : "Thunderbird";
}

/** What the handle says instead of the window count, if anything. */
function statusMessage(): string | undefined {
  switch (connection) {
    case "reconnecting":
      return "Reconnecting…";
    case "elsewhere":
      return "Open in another tab";
    case "failed":
      return failure;
    default:
      return undefined;
  }
}

function setMenuOpen(open: boolean) {
  if (open) renderMenu();
  menu.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
}

function renderMenu() {
  menu.replaceChildren(...windows().map(menuItem));
}

function menuItem(win: WindowEntry): HTMLButtonElement {
  const item = document.createElement("button");
  item.type = "button";
  item.role = "menuitemradio";
  item.ariaChecked = String(isFront(win));
  item.textContent = shortTitle(win.title);
  item.classList.toggle("minimized", win.minimized);
  item.addEventListener("click", () => {
    setMenuOpen(false);
    // Raising also restores a minimized window.
    win.raise();
  });
  return item;
}

function windows(): WindowEntry[] {
  return wl?.windows() ?? [];
}

/** The window the keyboard is in: the one the menu ticks and the tab title names. */
function isFront(win: WindowEntry): boolean {
  return win.focused && !win.minimized;
}

/** Thunderbird appends its name to every window title; the handle has no room for it. */
function shortTitle(title: string): string {
  return title.replace(/ [-–—] (Mozilla )?Thunderbird$/, "") || "Untitled";
}

function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`index.html has no #${id}`);
  return element as T;
}
