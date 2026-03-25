/* ===========================
   Theme Management
   =========================== */

class ThemeManager {
  constructor() {
    this.theme = localStorage.getItem("theme") || "light";
    this.init();
  }

  init() {
    document.documentElement.setAttribute("data-theme", this.theme);
    this.updateThemeButton();
  }

  toggle() {
    this.theme = this.theme === "light" ? "dark" : "light";
    localStorage.setItem("theme", this.theme);
    document.documentElement.setAttribute("data-theme", this.theme);
    this.updateThemeButton();
  }

  updateThemeButton() {
    const btn = document.getElementById("themeToggle");
    if (btn) {
      btn.setAttribute("aria-pressed", this.theme === "dark");
    }
  }
}

/* ===========================
   Navigation Manager
   =========================== */

class NavigationManager {
  constructor() {
    this.navLinks = document.querySelectorAll(".nav-link");
    this.sections = document.querySelectorAll(".content-section");
    this.init();
  }

  init() {
    this.navLinks.forEach((link) => {
      link.addEventListener("click", (e) => this.handleNavClick(e));
    });
  }

  handleNavClick(e) {
    const button = e.currentTarget;
    const sectionId = button.getAttribute("data-section");
    this.showSection(sectionId, button);
  }

  showSection(sectionId, button) {
    // Hide all sections
    this.sections.forEach((section) => {
      section.classList.remove("active");
    });

    // Deactivate all nav links
    this.navLinks.forEach((link) => {
      link.classList.remove("active");
    });

    // Show selected section
    const section = document.getElementById(sectionId);
    if (section) {
      section.classList.add("active");
      button.classList.add("active");

      // Scroll to top
      window.scrollTo({ top: 0, behavior: "smooth" });

      // Highlight code blocks in the section
      setTimeout(() => {
        if (window.Prism) {
          section.querySelectorAll("pre code").forEach((block) => {
            window.Prism.highlightElement(block);
          });
        }
      }, 100);
    }
  }
}

/* ===========================
   Copy to Clipboard Manager
   =========================== */

class CopyManager {
  constructor() {
    this.copyButtons = document.querySelectorAll(".copy-btn");
    this.init();
  }

  init() {
    this.copyButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => this.handleCopy(e));
    });
  }

  handleCopy(e) {
    e.preventDefault();
    const button = e.currentTarget;
    let textToCopy = button.getAttribute("data-code");

    // If no data-code, try to get from adjacent code block
    if (!textToCopy) {
      const codeBlock = button.closest(".code-block");
      if (codeBlock) {
        const codeElement = codeBlock.querySelector("code");
        if (codeElement) {
          textToCopy = codeElement.textContent;
        }
      }
    }

    if (textToCopy) {
      this.copyToClipboard(textToCopy, button);
    }
  }

  copyToClipboard(text, button) {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        this.showCopyFeedback(button);
        Toast.show("Copied to clipboard!", "success");
      })
      .catch(() => {
        // Fallback for older browsers
        const textarea = document.createElement("textarea");
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
        this.showCopyFeedback(button);
        Toast.show("Copied to clipboard!", "success");
      });
  }

  showCopyFeedback(button) {
    const originalText = button.textContent;
    button.textContent = "✓ Copied";
    button.classList.add("copied");

    setTimeout(() => {
      button.textContent = originalText;
      button.classList.remove("copied");
    }, 2000);
  }
}

/* ===========================
   Toast Notification System
   =========================== */

class Toast {
  static show(message, type = "success", duration = 3000) {
    const toast = document.getElementById("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.remove("show");
    void toast.offsetWidth; // Trigger reflow
    toast.classList.add("show");

    setTimeout(() => {
      toast.classList.remove("show");
    }, duration);
  }
}

/* ===========================
   Initialization
   =========================== */

document.addEventListener("DOMContentLoaded", () => {
  // Initialize managers
  const themeManager = new ThemeManager();
  const navigationManager = new NavigationManager();
  const copyManager = new CopyManager();

  // Theme toggle
  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      themeManager.toggle();
    });
  }

  // Highlight initial code blocks
  if (window.Prism) {
    document.querySelectorAll("pre code").forEach((block) => {
      window.Prism.highlightElement(block);
    });
  }

  // Handle keyboard navigation
  document.addEventListener("keydown", (e) => {
    // Alt + S: Focus section navigation
    if (e.altKey && e.key === "s") {
      e.preventDefault();
      const firstNavLink = document.querySelector(".nav-link");
      if (firstNavLink) firstNavLink.focus();
    }

    // Alt + T: Toggle theme
    if (e.altKey && e.key === "t") {
      e.preventDefault();
      themeManager.toggle();
    }
  });

  // Service Worker registration for offline support (optional)
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Service worker registration failed, app will still work
    });
  }

  console.log(
    "%cMongoDB CRUD Guide",
    "font-size: 16px; font-weight: bold; color: #2563eb;",
  );
  console.log(
    "%cWelcome! Use Alt+S to focus navigation or Alt+T to toggle theme",
    "font-size: 12px;",
  );
});

/* ===========================
   Utility Functions
   =========================== */

// Debounce function for search/filter operations
function debounce(func, delay) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), delay);
  };
}

// Format JSON with proper indentation
function formatJSON(json) {
  try {
    return JSON.stringify(JSON.parse(json), null, 2);
  } catch {
    return json;
  }
}

// Check if element is in viewport
function isInViewport(element) {
  const rect = element.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <=
      (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

// Smooth scroll to element
function smoothScrollTo(element) {
  element.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}
