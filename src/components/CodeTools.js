import { useEffect } from "react"

// Adds a language label and a "Copy" button to every code block on the page.
// The Python panel adds its "Try it" button to the same row.

const LANGUAGE_NAMES = {
  python: "Python",
  py: "Python",
  bash: "Terminal",
  shell: "Terminal",
  sh: "Terminal",
  console: "Terminal",
  text: "",
  js: "JavaScript",
  javascript: "JavaScript",
  json: "JSON",
  html: "HTML",
  css: "CSS",
}

// The row of buttons in the top right corner of a code block
export const codeActions = (block) => {
  let row = block.querySelector(":scope > .code-actions")
  if (!row) {
    row = document.createElement("div")
    row.className = "code-actions"
    block.appendChild(row)
  }
  return row
}

// Screen readers hear the result through a shared live region
const announce = (message) => {
  let region = document.getElementById("code-tools-status")
  if (!region) {
    region = document.createElement("div")
    region.id = "code-tools-status"
    region.className = "visually-hidden"
    region.setAttribute("role", "status")
    document.body.appendChild(region)
  }
  region.textContent = ""
  setTimeout(() => (region.textContent = message), 50)
}

const copyText = async (text) => {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text)
    return
  }
  // Older browsers, and pages served without https
  const area = document.createElement("textarea")
  area.value = text
  area.setAttribute("readonly", "")
  area.style.position = "fixed"
  area.style.opacity = "0"
  document.body.appendChild(area)
  area.select()
  document.execCommand("copy")
  area.remove()
}

const CodeTools = () => {
  useEffect(() => {
    const blocks = document.querySelectorAll(".content-area .gatsby-highlight")
    const added = []
    blocks.forEach((block) => {
      if (block.querySelector(".copy-code")) return

      const language = (block.getAttribute("data-language") || "").toLowerCase()
      const name =
        language in LANGUAGE_NAMES ? LANGUAGE_NAMES[language] : language
      if (name) {
        const label = document.createElement("span")
        label.className = "code-language"
        label.textContent = name
        label.setAttribute("aria-hidden", "true")
        block.prepend(label)
        added.push(label)
      }

      const button = document.createElement("button")
      button.type = "button"
      button.className = "copy-code"
      button.textContent = "Copy"
      let timer = null
      button.addEventListener("click", async () => {
        const pre = block.querySelector("pre")
        try {
          await copyText(pre ? pre.innerText.replace(/\n$/, "") : "")
          button.textContent = "Copied ✓"
          announce("Code copied")
        } catch (e) {
          button.textContent = "Copy failed"
          announce("The code could not be copied")
        }
        clearTimeout(timer)
        timer = setTimeout(() => (button.textContent = "Copy"), 2000)
      })
      codeActions(block).appendChild(button)
      added.push(button)
    })

    return () => added.forEach((el) => el.remove())
  }, [])
  return null
}

export default CodeTools
