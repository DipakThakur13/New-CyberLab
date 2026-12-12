import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "cyberlab-theme";

/** The icon is chosen by CSS, so the button looks right before JavaScript loads. */
export function ThemeToggle() {
  const toggle = () => {
    const dark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light");
    } catch {
      /* storage blocked: the choice lasts for this page only */
    }
  };
  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-200 transition hover:bg-white/10 hover:text-white"
      aria-label="Switch between light and dark theme"
      title="Switch theme"
    >
      <Sun className="hidden h-[1.15rem] w-[1.15rem] dark:block" aria-hidden="true" />
      <Moon className="h-[1.15rem] w-[1.15rem] dark:hidden" aria-hidden="true" />
    </button>
  );
}
