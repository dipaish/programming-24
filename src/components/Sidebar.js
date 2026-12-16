import React from "react"
import styled from "styled-components"
import { Link } from "gatsby"
import CourseSettings from "../../course-settings"

import CourseNav from "./CourseNav"
import withSimpleErrorBoundary from "../util/withSimpleErrorBoundary"

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"

import { faXmark } from "@fortawesome/free-solid-svg-icons"
import {
  MEDIUM_LARGE_BREAKPOINT,
  SMALL_MEDIUM_BREAKPOINT,
  MEDIUM_SIDEBAR_WIDTH,
  LARGE_SIDEBAR_WIDTH,
} from "../util/constants"

const SidebarContainer = styled.div`
  display: flex;
  flex-direction: column;
  background-color: var(--color-surface);
  height: 100%;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1200;
  width: ${LARGE_SIDEBAR_WIDTH};
  border-right: 1px solid var(--color-border);
  overflow-y: auto;
  overscroll-behavior: contain;

  @media only screen and (max-width: ${MEDIUM_LARGE_BREAKPOINT}) {
    width: ${MEDIUM_SIDEBAR_WIDTH};
    font-size: 0.95rem;
  }

  @media only screen and (max-width: ${SMALL_MEDIUM_BREAKPOINT}) {
    /* Above the Python button while open */
    z-index: 1400;
    width: min(85vw, 340px);
    box-shadow: var(--shadow);
    transform: translateX(${(props) => (props.mobileMenuOpen ? "0" : "-105%")});
    visibility: ${(props) => (props.mobileMenuOpen ? "visible" : "hidden")};
    transition: transform 0.25s ease,
      visibility 0s linear ${(props) => (props.mobileMenuOpen ? "0s" : "0.25s")};
  }
`

const Backdrop = styled.div`
  display: none;
  @media only screen and (max-width: ${SMALL_MEDIUM_BREAKPOINT}) {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 1350;
    background: var(--color-backdrop);
  }
`

const NavContainer = styled.nav`
  flex: 1;
  padding: 0 0.75rem 1.5rem;
`

const BrandRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1.25rem 1rem 1rem 1.25rem;
  position: sticky;
  top: 0;
  background: var(--color-surface);
  z-index: 1;
  border-bottom: 1px solid var(--color-border);
  margin-bottom: 0.5rem;
`

const Brand = styled(Link)`
  flex: 1;
  display: flex;
  flex-direction: column;
  text-decoration: none;
  color: var(--color-text);
  line-height: 1.3;

  &:hover {
    text-decoration: none;
    color: var(--color-text);
  }
`

const BrandName = styled.span`
  font-weight: 700;
  font-size: 1rem;
  color: var(--color-accent);
`

const BrandSubtitle = styled.span`
  font-size: 0.85rem;
  color: var(--color-text-muted);
`

const CloseButton = styled.button`
  display: none;
  @media only screen and (max-width: ${SMALL_MEDIUM_BREAKPOINT}) {
    display: inline-flex;
  }
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 999px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
  font-size: 1.1rem;

  &:hover {
    background: var(--color-surface-muted);
  }
`

const Sidebar = (props) => {
  const { mobileMenuOpen, closeMobileMenu } = props
  const containerRef = React.useRef(null)
  const closeRef = React.useRef(null)

  React.useEffect(() => {
    if (!mobileMenuOpen) {
      return undefined
    }
    const frame = requestAnimationFrame(() => {
      if (closeRef.current) {
        closeRef.current.focus()
      }
    })
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        closeMobileMenu()
        return
      }
      // Keep the keyboard focus inside the open menu
      if (e.key === "Tab" && containerRef.current) {
        const focusable = containerRef.current.querySelectorAll(
          "a[href], button:not([disabled])",
        )
        const visible = [...focusable].filter((el) => el.offsetParent !== null)
        if (!visible.length) return
        const first = visible[0]
        const last = visible[visible.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener("keydown", onKeyDown)
      const menuButton = document.querySelector(
        '[aria-controls="course-sidebar"]',
      )
      if (menuButton && menuButton.offsetParent !== null) {
        menuButton.focus()
      }
    }
  }, [mobileMenuOpen, closeMobileMenu])

  return (
    <>
      {mobileMenuOpen && (
        <Backdrop aria-hidden="true" onClick={closeMobileMenu} />
      )}
      <SidebarContainer
        id="course-sidebar"
        ref={containerRef}
        role={mobileMenuOpen ? "dialog" : undefined}
        aria-modal={mobileMenuOpen ? "true" : undefined}
        aria-label={mobileMenuOpen ? "Course menu" : undefined}
        mobileMenuOpen={mobileMenuOpen}
      >
        <BrandRow>
          <Brand to="/">
            <BrandName>{CourseSettings.name}</BrandName>
            <BrandSubtitle>{CourseSettings.subtitle}</BrandSubtitle>
          </Brand>
          <CloseButton
            type="button"
            ref={closeRef}
            onClick={closeMobileMenu}
            aria-label="Close menu"
          >
            <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
          </CloseButton>
        </BrandRow>
        <NavContainer
          aria-label="Course contents"
          onClick={(e) => {
            if (e.target.closest("a")) closeMobileMenu()
          }}
        >
          <CourseNav />
        </NavContainer>
      </SidebarContainer>
    </>
  )
}

export default withSimpleErrorBoundary(Sidebar)
