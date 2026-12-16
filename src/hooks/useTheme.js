import { useCallback, useEffect, useState } from "react"

// The colour theme: "light" or "dark". It starts from the visitor's system
// setting, and a choice made with the theme button is remembered in this
// browser. The attribute is set before the page is drawn, in html.js.

const current = () =>
  typeof document !== "undefined" &&
  document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light"

export default function useTheme() {
  const [theme, setThemeState] = useState("light")

  useEffect(() => {
    setThemeState(current())
    // Follow the system setting until the visitor picks a theme themselves
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const onChange = (e) => {
      if (localStorage.getItem("theme")) return
      const next = e.matches ? "dark" : "light"
      document.documentElement.setAttribute("data-theme", next)
      setThemeState(next)
    }
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [])

  const setTheme = useCallback((next) => {
    document.documentElement.setAttribute("data-theme", next)
    try {
      localStorage.setItem("theme", next)
    } catch (e) {
      // storage unavailable: the choice lasts until the page is closed
    }
    setThemeState(next)
  }, [])

  return [theme, setTheme]
}
