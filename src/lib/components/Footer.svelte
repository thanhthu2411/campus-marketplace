
<script lang="ts">
  import '../../css/Footer.css';

  // Get the current year
  const currentYear = new Date().getFullYear();
</script>

<footer class="campus-footer">
  <div class="footer-container">

    <!-- CampusMarket logo -->
    <a href="/" class="footer-logo">
      <span class="footer-logo-placeholder">CM</span>
      <span>
        Campus <span class="footer-logo-orange">Marketplace</span>
      </span>
    </a>

    <!-- Social media links -->
    <div class="footer-socials">

      <!-- Discord -->
      <a
        href="https://discord.com/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Discord"
        title="Discord"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M19.73 5.33A17.5 17.5 0 0 0 15.4 4l-.53 1.1a16 16 0 0 0-5.74 0L8.6 4a17.5 17.5 0 0 0-4.33 1.33C1.53 9.4.8 13.37 1.17 17.29a17.5 17.5 0 0 0 5.3 2.7l1.14-1.86c-.63-.24-1.23-.54-1.8-.9l.44-.34c3.47 1.63 7.99 1.63 11.46 0l.44.34c-.57.36-1.17.66-1.8.9l1.14 1.86a17.5 17.5 0 0 0 5.3-2.7c.43-4.55-.74-8.48-3.06-11.96ZM8.52 14.88c-1.03 0-1.88-.94-1.88-2.08s.83-2.08 1.88-2.08c1.06 0 1.9.94 1.88 2.08 0 1.14-.83 2.08-1.88 2.08Zm6.96 0c-1.03 0-1.88-.94-1.88-2.08s.83-2.08 1.88-2.08 1.9.94 1.88 2.08c0 1.14-.83 2.08-1.88 2.08Z" />
        </svg>
      </a>

      <!-- Instagram -->
      <a
        href="https://instagram.com/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
        title="Instagram"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle
            cx="17.5"
            cy="6.5"
            r="1"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      </a>

      <!-- YouTube -->
      <a
        href="https://youtube.com/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="YouTube"
        title="YouTube"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.79 12 4.79 12 4.79s-5.93 0-7.64.46a2.75 2.75 0 0 0-1.94 1.94A28.6 28.6 0 0 0 2 12a28.6 28.6 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.94c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.94A28.6 28.6 0 0 0 22 12a28.6 28.6 0 0 0-.42-4.81ZM10 15.5v-7l6 3.5-6 3.5Z" />
        </svg>
      </a>

    </div>

    <!-- Copyright -->
    <p class="footer-copyright">
      © {currentYear} CampusMarketplace. All rights reserved.
    </p>

  </div>
</footer>
