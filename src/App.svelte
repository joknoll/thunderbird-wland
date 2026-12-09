<script lang="ts">
  import { Desktop, isFront, shortTitle } from "./lib/desktop.svelte.ts";
  import Handle from "./lib/Handle.svelte";
  import WindowMenu from "./lib/WindowMenu.svelte";

  const desktop = new Desktop();
  const windows = $derived(desktop.windows);
  const front = $derived(windows.find(isFront));
  const canSwitch = $derived(windows.length > 1 || windows.some((w) => w.minimized));
  const problem = $derived.by(() => {
    switch (desktop.connection) {
      case "reconnecting":
        return "Reconnecting…";
      case "elsewhere":
        return "Open in another tab";
      case "failed":
        return desktop.failure;
      default:
        return undefined;
    }
  });
</script>

<svelte:head>
  <title>{front ? `${shortTitle(front.title)} — Thunderbird` : "Thunderbird"}</title>
</svelte:head>

<div class="desktop" {@attach desktop.attach}></div>

{#if problem}
  <Handle tone={desktop.connection === "elsewhere" ? "info" : "warning"}>
    <p class="status" role="status">
      {problem}
      {#if desktop.connection === "elsewhere"}
        <!-- Only on request: reloading by itself would take the session straight back. -->
        <button type="button" onclick={() => location.reload()}>Use here</button>
      {/if}
    </p>
  </Handle>
{:else if windows.length === 0}
  <p class="hint">Waiting for Thunderbird</p>
{:else if canSwitch}
  <WindowMenu {windows} />
{/if}

<style>
  /* wland owns every child; the element's size is the screen size Thunderbird sees. */
  .desktop {
    position: fixed;
    inset: 0;
    overflow: hidden;
  }

  .hint {
    position: fixed;
    inset: 0;
    margin: 0;
    display: grid;
    place-items: center;
    color: var(--muted);
    font-size: 14px;
    pointer-events: none;
  }

  .status {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    padding: 0 12px;
  }

  .status:has(button) {
    padding-right: 3px;
  }

  .status button {
    height: 21px;
    padding: 0 10px;
    border: 0;
    border-radius: 6px;
    background: var(--accent);
    color: var(--on-accent);
    font-weight: 600;
  }
</style>
