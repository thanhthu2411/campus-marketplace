<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";
  import type { Component } from "svelte";

  interface ButtonProps extends HTMLButtonAttributes {
    text?: string;
    icon?: Component;
  }

  let {
    text,
    icon: Icon,
    class: className = "",
    type = "button",
    ...buttonProps
  }: ButtonProps = $props();

  
</script>

<button class={`btn ${className}`} {type} {...buttonProps}>
  {#if Icon}
    <Icon class="button-icon" />
  {/if}
  {#if text}
    <span class="button-text">{text}</span>
  {/if}
</button>

<style>
  .btn {
    display: flex;
    flex-direction: row;
    gap: 2px;
  }
</style>
