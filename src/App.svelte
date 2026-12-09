<script lang="ts">
  import { Desktop, isFront, shortTitle } from "./desktop.svelte.ts";
  import WindowMenu from "./WindowMenu.svelte";

  const desktop = new Desktop();
  const windows = $derived(desktop.windows);
  const front = $derived(windows.find(isFront));
  const canSwitch = $derived(windows.length > 1 || windows.some((w) => w.minimized));
  /** What the handle reports instead of the windows, if the link has a problem. */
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

  // The handle never takes DOM focus: that would take the keyboard from Thunderbird.
  const keepFocus = (event: MouseEvent) => event.preventDefault();
</script>

<svelte:head>
  <title>{front ? `${shortTitle(front.title)} — Thunderbird` : "Thunderbird"}</title>
</svelte:head>

<!-- wland draws Thunderbird's windows in here and owns everything inside. -->
<div id="desktop" {@attach desktop.attach}></div>

<!-- The handle hangs from the top edge only when there is something to pull down:
     a connection problem, another window or a minimized one. -->
{#if problem}
  <div id="handle" data-state={desktop.connection} role="presentation" onmousedown={keepFocus}>
    <p id="status" role="status">
      {problem}
      {#if desktop.connection === "elsewhere"}
        <!-- No reload on its own: that would take the session straight back from the other tab. -->
        <button type="button" onclick={() => location.reload()}>Use here</button>
      {/if}
    </p>
  </div>
{:else if windows.length === 0}
  <p id="hint">Waiting for Thunderbird</p>
{:else if canSwitch}
  <WindowMenu {windows} {keepFocus} />
{/if}
