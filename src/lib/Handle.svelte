<!-- A small tab hanging from the top edge, over the empty middle of Thunderbird's toolbar. -->
<script lang="ts">
  import type { Snippet } from "svelte";

  type Props = { tone?: "plain" | "warning" | "info"; children: Snippet };
  const { tone = "plain", children }: Props = $props();
</script>

<!-- No mousedown focus: DOM focus here would take the keyboard from Thunderbird. -->
<div class="handle {tone}" role="presentation" onmousedown={(event) => event.preventDefault()}>
  {@render children()}
</div>

<style>
  .handle {
    position: fixed;
    top: 0;
    left: 50%;
    z-index: 10;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    height: 24px;
    box-sizing: border-box;
    border: 1px solid var(--line);
    border-top: 0;
    border-radius: 0 0 8px 8px;
    background: var(--handle);
    font-size: 12.5px;
    white-space: nowrap;
    user-select: none;
  }

  .warning {
    height: 26px;
    border-color: var(--warn-line);
    background: var(--warn);
    color: var(--warn-text);
  }

  .info {
    height: 28px;
    border-color: var(--info-line);
    background: var(--info);
    color: var(--info-text);
  }

  @media (forced-colors: active) {
    .handle {
      border: 1px solid CanvasText;
    }
  }
</style>
