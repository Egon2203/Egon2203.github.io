/* Egon — personal CV. A little JavaScript: theme toggle, copy email,
   print button, gentle scroll reveal and the footer year. */
(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "theme";
  var THEME_COLORS = { light: "#fbf7f1", dark: "#1b1815" };

  /* ---------- Light / dark theme ---------- */
  var themeToggle = document.querySelector("[data-theme-toggle]");
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');
  var systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  function savedTheme() {
    try {
      var value = localStorage.getItem(THEME_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch (error) {
      return null;
    }
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
    }
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", THEME_COLORS[theme]);
    }
  }

  applyTheme(savedTheme() || (systemDark.matches ? "dark" : "light"));

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (error) {
        /* Private mode: the choice just won't be remembered. */
      }
    });
  }

  /* Follow the system setting until the visitor picks a theme themselves. */
  if (systemDark.addEventListener) {
    systemDark.addEventListener("change", function (event) {
      if (!savedTheme()) {
        applyTheme(event.matches ? "dark" : "light");
      }
    });
  }

  /* ---------- Print / save as PDF ---------- */
  var printButton = document.querySelector("[data-print]");
  if (printButton) {
    printButton.addEventListener("click", function () {
      window.print();
    });
  }

  /* ---------- Copy email ---------- */
  var copyButton = document.querySelector("[data-copy]");
  var copyStatus = document.querySelector("[data-copy-status]");
  var copyTimer;

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    /* Fallback for older browsers. */
    return new Promise(function (resolve, reject) {
      var field = document.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (error) {
        ok = false;
      }
      document.body.removeChild(field);
      if (ok) {
        resolve();
      } else {
        reject(new Error("Copy failed"));
      }
    });
  }

  if (copyButton) {
    var copyLabel = copyButton.querySelector("[data-copy-label]");
    var defaultLabel = copyLabel.textContent;

    copyButton.addEventListener("click", function () {
      copyText(copyButton.getAttribute("data-copy")).then(
        function () {
          showCopyResult("Copied!", "Email address copied.");
        },
        function () {
          showCopyResult("Couldn't copy", "Couldn't copy. Please select the address and copy it by hand.");
        }
      );
    });

    function showCopyResult(label, message) {
      copyLabel.textContent = label;
      if (copyStatus) {
        copyStatus.textContent = message;
      }
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () {
        copyLabel.textContent = defaultLabel;
        if (copyStatus) {
          copyStatus.textContent = "";
        }
      }, 2200);
    }
  }

  /* ---------- Scroll reveal ---------- */
  var revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* Printing shows everything, even sections not scrolled to yet. */
  window.addEventListener("beforeprint", function () {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  });

  /* ---------- Footer year ---------- */
  var year = document.querySelector("[data-year]");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();
