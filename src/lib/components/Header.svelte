<script lang="ts">
  import { page } from "$app/state";
  import { UserRound, ChevronDown, ChevronUp } from "@lucide/svelte";
  import "../../css/Header.css";

  // User info
  type User = {
    name: string;
  };

  let {
    user = null,
    onLogout,
  }: {
    user?: User | null;
    onLogout?: () => void | Promise<void>;
  } = $props();

  // Menu states
  let menuOpen = $state(false);
  let profileOpen = $state(false);

  // Header links
  let navLinks = $derived([
    { label: "Home", href: "/" },
    { label: "Browse", href: "/listings" },
    { label: "My Listings", href: user ? "/my-listings" : "/login" },
    // { label: 'Messages', href: '/messages' },
    // { label: 'Favorites', href: '/favorites' }
  ]);

  // Check active page
  function isActive(href: string) {
    return (
      page.url.pathname === href ||
      (href !== "/" && page.url.pathname.startsWith(href + "/"))
    );
  }

  // Close menus
  function closeMenus() {
    menuOpen = false;
    profileOpen = false;
  }
</script>

<header class="campus-header">
  <div class="header-container">
    <!-- Temporary logo -->
    <a href="/" class="header-logo" onclick={closeMenus}>
      <span class="logo-placeholder">CM</span>
      <span>
        Campus <span class="logo-orange">Marketplace</span>
      </span>
    </a>

    <!-- Desktop navigation -->
    <nav class="desktop-nav" aria-label="Main navigation">
      {#each navLinks as link}
        <a
          href={link.href}
          class:active={isActive(link.href)}
          aria-current={isActive(link.href) ? "page" : undefined}
        >
          {link.label}
        </a>
      {/each}
    </nav>

    <!-- User options -->
    <div class="header-actions">
      {#if user}
        <!-- Notifications -->
        <button
          type="button"
          class="icon-button"
          aria-label="Notifications coming soon"
          title="Notifications coming soon"
          disabled
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            aria-hidden="true"
          >
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
            <path d="M10 21h4" />
          </svg>
        </button>

        <!-- Profile menu -->
        <div class="profile-wrapper">
          <button
            type="button"
            class="btn btn-lg btn-outline"
            aria-label="Account menu"
            aria-expanded={profileOpen}
            onclick={() => (profileOpen = !profileOpen)}
          >
            <span class="avatar" aria-hidden="true">
              <UserRound />
            </span>
            <span class="profile-arrow">
              {#if profileOpen}
                <ChevronUp />
              {:else}
                <ChevronDown />
              {/if}
            </span>
          </button>

          {#if profileOpen}
            <div class="profile-dropdown">
              <span class="profile-name">{user.name}</span>
              <button
                type="button"
                disabled={!onLogout}
                onclick={() => {
                  profileOpen = false;
                  onLogout?.();
                }}
              >
                Logout
              </button>
            </div>
          {/if}
        </div>
      {:else}
        <!-- Login and signup -->
        <div class="auth-links">
          <a href="/login" class="login-link">Login</a>
          <a href="/signup" class="signup-link">Sign Up</a>
        </div>
      {/if}
    </div>

    <!-- Mobile menu button -->
    <button
      type="button"
      class="mobile-toggle"
      aria-label={menuOpen ? "Close menu" : "Open menu"}
      aria-expanded={menuOpen}
      aria-controls="campus-mobile-nav"
      onclick={() => (menuOpen = !menuOpen)}
    >
      {menuOpen ? "✕" : "☰"}
    </button>
  </div>

  <!-- Mobile navigation -->
  <nav
    id="campus-mobile-nav"
    class="mobile-nav"
    class:mobile-open={menuOpen}
    aria-label="Mobile navigation"
    hidden={!menuOpen}
  >
    {#each navLinks as link}
      <a
        href={link.href}
        class:active={isActive(link.href)}
        aria-current={isActive(link.href) ? "page" : undefined}
        onclick={closeMenus}
      >
        {link.label}
      </a>
    {/each}

    {#if user}
      <!-- Mobile account -->
      <div class="mobile-account">
        <span><UserRound /> {user.name}</span>
        <button
          type="button"
          disabled={!onLogout}
          onclick={() => {
            closeMenus();
            onLogout?.();
          }}
        >
          Logout
        </button>
      </div>
    {:else}
      <!-- Mobile login and signup -->
      <div class="mobile-account">
        <a href="/login" onclick={closeMenus}>Login</a>
        <a href="/signup" onclick={closeMenus}>Sign Up</a>
      </div>
    {/if}
  </nav>
</header>
