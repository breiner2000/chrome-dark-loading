// Paints the page dark from its very first frame and steps aside as soon as the page paints
// content of its own. Chrome's "Auto Dark Mode for Web Contents" flag darkens the final page.
(() => {
  const BACKGROUND = '#1f1f1f'
  const GRACE_AFTER_LOAD_MS = 2000
  // Content that never triggers a "first contentful paint" of the top document.
  const EMBEDDED_CONTENT = 'iframe, frame, embed, object, canvas, video'

  // No `color-scheme: dark` here: Chrome would take the page for a dark one and skip its
  // automatic dark mode, showing the white page for some frames.
  const sheet = new CSSStyleSheet()
  sheet.replaceSync(`html, body { background: ${BACKGROUND} !important; }`)
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]

  const release = () => {
    observer.disconnect()
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((other) => other !== sheet)
  }

  const observer = new PerformanceObserver((list) => {
    if (list.getEntriesByName('first-contentful-paint').length > 0) release()
  })
  observer.observe({ type: 'paint', buffered: true })

  // A page that is still blank stays dark; one made only of embedded content is released.
  window.addEventListener('load', () => {
    setTimeout(() => {
      if (document.querySelector(EMBEDDED_CONTENT)) release()
    }, GRACE_AFTER_LOAD_MS)
  })
})()
