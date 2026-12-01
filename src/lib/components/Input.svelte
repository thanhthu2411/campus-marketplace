<script lang="ts">
  import type { HTMLInputAttributes } from "svelte/elements";

  interface InputProps extends HTMLInputAttributes {
    class?: string;
  }

  let {
    type: inputType = 'text',
    class: className = '',
    ...inputProps
  }: InputProps = $props();

</script>

<input
  class={`input ${className}`}
  {...inputProps}
  type={inputType}
  {...inputProps}
/>

<style>
</style>
