<script lang="ts">
  import type { WindowEntry } from "wland/client";
  import { isFront, shortTitle } from "./desktop.svelte.ts";
  import Handle from "./Handle.svelte";

  const { windows }: { windows: WindowEntry[] } = $props();

  let open = $state(false);
  let toggle = $state<HTMLButtonElement>();
  let menu = $state<HTMLDivElement>();

  function closeOutside(event: PointerEvent) {
    const target = event.target as Node;
    if (!menu?.contains(target) && !toggle?.contains(target)) open = false;
  }

  function choose(win: WindowEntry) {
    open = false;
    win.raise(); // also restores a minimized window
  }
</script>

<!-- Capture phase, so wland's listeners can't stop these. -->
<svelte:window
  onpointerdowncapture={closeOutside}
  onkeydowncapture={(event) => event.key === "Escape" && (open = false)}
  onblur={() => (open = false)}
/>

<Handle>
  <button
    class="toggle"
    type="button"
    aria-haspopup="menu"
    aria-expanded={open}
    aria-controls="menu"
    bind:this={toggle}
    onclick={() => (open = !open)}
  >
    {windows.length} {windows.length === 1 ? "window" : "windows"}
  </button>
</Handle>

{#if open}
  <!-- Outside the handle, whose transform would position it. -->
  <div
    id="menu"
    class="menu"
    role="menu"
    aria-label="Windows"
    tabindex="-1"
    bind:this={menu}
    onmousedown={(event) => event.preventDefault()}
  >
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

<style>
  .toggle {
    display: flex;
    align-items: center;
    gap: 7px;
    height: 100%;
    padding: 0 11px 0 12px;
    border: 0;
    border-radius: inherit;
    background: none;
  }

  .toggle:hover,
  .toggle[aria-expanded="true"] {
    background: var(--hover);
  }

  .toggle::after {
    content: "";
    width: 5px;
    height: 5px;
    margin-top: -3px;
    border-right: 1.5px solid currentColor;
    border-bottom: 1.5px solid currentColor;
    transform: rotate(45deg);
  }

  .toggle[aria-expanded="true"]::after {
    margin-top: 3px;
    transform: rotate(225deg);
  }

  .menu {
    position: fixed;
    top: 30px;
    left: 50%;
    z-index: 20;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 220px;
    max-width: min(420px, calc(100vw - 16px));
    box-sizing: border-box;
    padding: 4px;
    border: 1px solid var(--line);
    border-radius: 8px;
    background: var(--menu);
    box-shadow: var(--shadow);
    user-select: none;
  }

  .menu button {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 28px;
    padding: 0 10px;
    border: 0;
    border-radius: 5px;
    background: none;
    text-align: left;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .menu button:hover,
  .menu button:focus-visible {
    background: var(--hover);
    outline: none;
  }

  .menu button[aria-checked="true"] {
    font-weight: 600;
  }

  .menu button[aria-checked="true"]::after {
    content: "";
    flex: none;
    width: 4px;
    height: 8px;
    margin: -2px 2px 0 auto;
    border-right: 1.5px solid var(--accent);
    border-bottom: 1.5px solid var(--accent);
    transform: rotate(45deg);
  }

  .menu .minimized {
    color: var(--muted);
  }

  @media (forced-colors: active) {
    .menu {
      border: 1px solid CanvasText;
    }
  }
</style>
