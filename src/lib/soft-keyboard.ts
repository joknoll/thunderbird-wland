import type { Event as WlandEvent, Wland } from "wland/client";

/** Linux key codes of the keys an on-screen keyboard may send by name, without `code`. */
const KEYS: Record<string, number> = {
  Backspace: 14,
  Tab: 15,
  Enter: 28,
  ArrowUp: 103,
  ArrowLeft: 105,
  ArrowRight: 106,
  ArrowDown: 108,
  Delete: 111,
};

/** Edits an on-screen keyboard may make as input events, and the key each stands for. */
const EDITS: Record<string, number> = {
  deleteContentBackward: KEYS.Backspace,
  deleteContentForward: KEYS.Delete,
  insertParagraph: KEYS.Enter,
  insertLineBreak: KEYS.Enter,
};

/**
 * Typing that wland 0.1.0 drops, as Gboard in Chrome on Android does it: text inserted without a
 * composition, and keys without a `code`. wland forwards compositions and keys with a code itself,
 * and cancels the keys it forwards, so this takes only what it left.
 */
export class SoftKeyboard {
  /** The app whose text field has focus. */
  #conn: number | undefined;

  handle(event: WlandEvent) {
    if (event.type === "text-input") {
      if (event.active) this.#conn = event.conn;
      else if (event.conn === this.#conn) this.#conn = undefined;
    } else if (event.type === "disconnect" && event.conn === this.#conn) {
      this.#conn = undefined;
    }
  }

  /** Listens on the element wland draws into, which holds its hidden text field. */
  attach(wl: Wland, container: HTMLElement): () => void {
    const press = (code: number) => {
      if (this.#conn === undefined) return;
      const time = performance.now() >>> 0;
      wl.engine.key(this.#conn, time, code, true);
      wl.engine.key(this.#conn, time, code, false);
    };

    const onKeydown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.code || !(event.key in KEYS)) return;
      if (this.#conn === undefined) return;
      event.preventDefault();
      press(KEYS[event.key]);
    };

    const onInput = (event: Event) => {
      const { inputType, data, isComposing } = event as InputEvent;
      if (isComposing || this.#conn === undefined) return;
      if (inputType === "insertText" && data) wl.engine.textInputCommit(this.#conn, data);
      else if (inputType in EDITS) press(EDITS[inputType]);
      else return;
      // As wland does after a composition: the field stays empty, so the keyboard has no old text
      // to suggest from or to correct.
      (event.target as HTMLElement).textContent = "";
    };

    container.addEventListener("keydown", onKeydown);
    container.addEventListener("input", onInput);
    return () => {
      container.removeEventListener("keydown", onKeydown);
      container.removeEventListener("input", onInput);
    };
  }
}
