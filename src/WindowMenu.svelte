<!-- The handle's window list. It starts closed each time the handle offers windows again. -->
<script lang="ts">
  import type { WindowEntry } from "wland/client";
  import { isFront, shortTitle } from "./desktop.svelte.ts";

  const { windows, keepFocus }: { windows: WindowEntry[]; keepFocus: (event: MouseEvent) => void } =
    $props();

  let open = $state(false);
  let toggle = $state<HTMLButtonElement>();
  let menu = $state<HTMLDivElement>();

  function closeOutside(event: PointerEvent) {
    const target = event.target as Node;
    if (!menu?.contains(target) && !toggle?.contains(target)) open = false;
  }

  function choose(win: WindowEntry) {
    open = false;
    // Raising also restores a minimized window.
    win.raise();
  }
</script>

<!-- Capture phase: wland's own listeners must not hide these from the menu. -->
<svelte:window
  onpointerdowncapture={closeOutside}
  onkeydowncapture={(event) => event.key === "Escape" && (open = false)}
  onblur={() => (open = false)}
/>

<div id="handle" data-state="windows" role="presentation" onmousedown={keepFocus}>
  <button
    id="toggle"
    type="button"
    aria-haspopup="menu"
    aria-expanded={open}
    aria-controls="menu"
    bind:this={toggle}
    onclick={() => (open = !open)}
  >
    {windows.length} {windows.length === 1 ? "window" : "windows"}
  </button>
</div>

{#if open}
  <!-- Outside the handle: its transform would make it the menu's containing block. -->
  <div id="menu" role="menu" aria-label="Windows" tabindex="-1" bind:this={menu} onmousedown={keepFocus}>
    {#each windows as win (win.key)}
      <button
        type="button"
        role="menuitemradio"
        aria-checked={isFront(win)}
        class={{ minimized: win.minimized }}
        onclick={() => choose(win)}
      >
        {shortTitle(win.title)}
      </button>
    {/each}
  </div>
{/if}
