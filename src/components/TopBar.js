import React, { useCallback, useEffect, useRef, useState } from "react"
import styled from "styled-components"
import { Link } from "gatsby"
import { useLocation } from "@gatsbyjs/reach-router"
import AccountControls from "./AccountControls"
import SearchDialog from "./SearchDialog"
import withSimpleErrorBoundary from "../util/withSimpleErrorBoundary"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faBars,
  faMagnifyingGlass,
  faMoon,
  faSun,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons"
import CourseSettings from "../../course-settings"
import { SMALL_MEDIUM_BREAKPOINT } from "../util/constants"
import useCourse from "../hooks/useCourse"
import useTheme from "../hooks/useTheme"
import { normalizePath } from "../util/progress"

const TopBarContainer = styled.header`
  position: sticky;
  top: 0;
  z-index: 1000;
  height: var(--header-height);
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0 clamp(0.75rem, 2vw, 1.5rem);
  background: var(--color-header-bg);
  backdrop-filter: saturate(180%) blur(12px);
  -webkit-backdrop-filter: saturate(180%) blur(12px);
  border-bottom: 1px solid var(--color-border);
`

// How far down the page the reader is
const ReadingProgress = styled.div`
  position: absolute;
  left: 0;
  bottom: -1px;
  height: 3px;
  width: 100%;
  transform-origin: left;
  background: var(--color-primary);
  pointer-events: none;
`

const IconButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-width: 2.75rem;
  min-height: 2.75rem;
  padding: 0 0.8rem;
  border-radius: 999px;
  border: 1px solid var(--color-border-strong);
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
  font-weight: 600;
  font-size: 0.92rem;
  cursor: pointer;
  flex-shrink: 0;

  &:hover {
    background: var(--color-surface-muted);
  }
`

const MenuButton = styled(IconButton)`
  display: none;
  @media only screen and (max-width: ${SMALL_MEDIUM_BREAKPOINT}) {
    display: inline-flex;
  }
  @media only screen and (max-width: 480px) {
    padding: 0;
    span {
      display: none;
    }
  }
`

const SearchButton = styled(IconButton)`
  justify-content: flex-start;
  min-width: 14rem;
  color: var(--color-text-muted);
  font-weight: 500;

  kbd {
    margin-left: auto;
    padding: 0.05rem 0.4rem;
    border: 1px solid var(--color-border-strong);
    border-radius: 6px;
    font-family: inherit;
    font-size: 0.75rem;
  }

  @media only screen and (max-width: 1100px) {
    min-width: 2.75rem;
    padding: 0;
    justify-content: center;
    span,
    kbd {
      display: none;
    }
  }
`

const ThemeButton = styled(IconButton)`
  padding: 0;
`

// Where you are: "Part 2 › If, elif and else"
const Crumbs = styled.nav`
  flex: 1;
  min-width: 0;

  ol {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
    white-space: nowrap;
  }
  li {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    min-width: 0;
  }
  li:first-child:not(:last-child) {
    flex-shrink: 0;
  }
  a,
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 0.95rem;
  }
  a {
    color: var(--color-text-muted);
    font-weight: 600;
    text-decoration: none;
  }
  a:hover {
    color: var(--color-primary);
    text-decoration: underline;
  }
  [aria-current="page"] {
    color: var(--color-text);
    font-weight: 700;
  }
  svg {
    flex-shrink: 0;
    font-size: 0.65rem;
    color: var(--color-text-muted);
  }

  @media only screen and (max-width: 640px) {
    li:not(:last-child) {
      display: none;
    }
    li:last-child svg {
      display: none;
    }
  }

  /* On phones the page's own heading says where you are */
  @media only screen and (max-width: 520px) {
    visibility: hidden;
  }
`

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-shrink: 0;
`

const useCrumbs = () => {
  const { parts, pages } = useCourse()
  const location = useLocation()
  const prefix =
    (typeof __PATH_PREFIX__ !== "undefined" && __PATH_PREFIX__) || ""
  let path = normalizePath(location.pathname)
  if (prefix && path.startsWith(prefix)) {
    path = normalizePath(path.slice(prefix.length))
  }
  const part = parts.find(
    (p) => path === p.path || path.startsWith(`${p.path}/`),
  )
  if (part) {
    const section = part.sections.find((s) => normalizePath(s.path) === path)
    return section
      ? [
          { title: `Part ${part.number}`, path: part.path },
          { title: section.title },
        ]
      : [{ title: part.title }]
  }
  const page = pages.find((p) => normalizePath(p.path) === path)
  if (page && path !== "/") return [{ title: page.title }]
  if (path === "/my-progress") return [{ title: "My progress" }]
  return [{ title: CourseSettings.subtitle }]
}

const TopBar = ({ mobileMenuOpen, toggleMobileMenu }) => {
  const [searchOpen, setSearchOpen] = useState(false)
  const [theme, setTheme] = useTheme()
  const searchButtonRef = useRef(null)
  const progressRef = useRef(null)
  const crumbs = useCrumbs()

  const openSearch = useCallback(() => setSearchOpen(true), [])
  const closeSearch = useCallback(() => {
    setSearchOpen(false)
    requestAnimationFrame(
      () => searchButtonRef.current && searchButtonRef.current.focus(),
    )
  }, [])

  // Ctrl+K / Cmd+K, or "/" when not typing, opens the search
  useEffect(() => {
    const onKeyDown = (e) => {
      const typing =
        e.target.closest &&
        e.target.closest("input, textarea, select, [contenteditable='true']")
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setSearchOpen(true)
      } else if (e.key === "/" && !typing) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  // Reading progress, drawn without re-rendering React
  useEffect(() => {
    let frame = null
    const update = () => {
      frame = null
      const el = progressRef.current
      if (!el) return
      const max = document.documentElement.scrollHeight - window.innerHeight
      const share = max > 0 ? Math.min(window.scrollY / max, 1) : 0
      el.style.transform = `scaleX(${share})`
    }
    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (frame !== null) cancelAnimationFrame(frame)
    }
  }, [])

  const dark = theme === "dark"

  return (
    <TopBarContainer>
      <MenuButton
        type="button"
        onClick={toggleMobileMenu}
        aria-expanded={mobileMenuOpen ? "true" : "false"}
        aria-controls="course-sidebar"
        aria-label="Menu"
      >
        <FontAwesomeIcon icon={faBars} aria-hidden="true" />
        <span>Menu</span>
      </MenuButton>
      <Crumbs aria-label="You are here">
        <ol>
          {crumbs.map((c, i) => (
            <li key={i}>
              {i > 0 && (
                <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
              )}
              {c.path ? (
                <Link to={c.path}>{c.title}</Link>
              ) : (
                <span aria-current="page">{c.title}</span>
              )}
            </li>
          ))}
        </ol>
      </Crumbs>
      <Actions>
        <SearchButton
          type="button"
          ref={searchButtonRef}
          onClick={openSearch}
          aria-haspopup="dialog"
          aria-label="Search the course"
          aria-keyshortcuts="Control+K Meta+K /"
        >
          <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" />
          <span>Search</span>
          <kbd aria-hidden="true">Ctrl K</kbd>
        </SearchButton>
        <ThemeButton
          type="button"
          onClick={() => setTheme(dark ? "light" : "dark")}
          aria-label="Dark mode"
          aria-pressed={dark}
          title={dark ? "Switch to light mode" : "Switch to dark mode"}
        >
          <FontAwesomeIcon icon={dark ? faSun : faMoon} aria-hidden="true" />
        </ThemeButton>
        <AccountControls />
      </Actions>
      <ReadingProgress
        ref={progressRef}
        aria-hidden="true"
        style={{ transform: "scaleX(0)" }}
      />
      <SearchDialog open={searchOpen} onClose={closeSearch} />
    </TopBarContainer>
  )
}

export default withSimpleErrorBoundary(TopBar)
