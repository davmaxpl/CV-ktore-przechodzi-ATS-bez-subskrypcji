(function () {
      try {
        var pref = localStorage.getItem("theme-mode") || "auto";
        if (pref !== "light" && pref !== "dark" && pref !== "auto") pref = "auto";
        var sysDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
        var resolved = pref === "auto" ? (sysDark ? "dark" : "light") : pref;
        document.documentElement.setAttribute("data-theme", resolved);
        document.documentElement.setAttribute("data-theme-pref", pref);
      } catch (e) {}
    })();
