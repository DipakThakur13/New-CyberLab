// Runs before first paint so the page never flashes the wrong theme.
(function () {
  try {
    var stored = localStorage.getItem("cyberlab-theme");
    var dark =
      stored === "dark" ||
      (stored !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
  } catch (e) {
    /* storage blocked: stay on the light theme */
  }
})();
