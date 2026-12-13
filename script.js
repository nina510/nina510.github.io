const root = document.documentElement;
const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
const navigationLinks = [...document.querySelectorAll(".site-nav a")];
const themeButton = document.querySelector(".theme-toggle");
const sections = document.querySelectorAll("main section[id]");
const themeColor = document.querySelector('meta[name="theme-color"]');

let storedTheme;
try {
  storedTheme = localStorage.getItem("theme");
} catch {
  // Storage may be unavailable in private browsing or local previews.
}
const prefersDarkTheme = window.matchMedia("(prefers-color-scheme: dark)").matches;

function setTheme(theme) {
  root.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // The selected theme still applies to this page.
  }
  const isDark = theme === "dark";
  themeButton.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
  themeColor.setAttribute("content", isDark ? "#191a18" : "#fbfaf7");
}

function closeMenu() {
  navigation.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
  document.body.classList.remove("menu-open");
}

setTheme(storedTheme || (prefersDarkTheme ? "dark" : "light"));

themeButton.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
});

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  navigation.classList.toggle("open", !isOpen);
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  document.body.classList.toggle("menu-open", !isOpen);
});

navigationLinks.forEach((link) => link.addEventListener("click", closeMenu));

function updatePageNavigation() {
  const scrollRange = root.scrollHeight - window.innerHeight;
  const progress = scrollRange > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollRange)) : 0;
  header.style.setProperty("--reading-progress", progress);
  header.classList.toggle("scrolled", window.scrollY > 8);

  const readingLine = header.offsetHeight + 48;
  let currentSection = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top > readingLine) break;
    currentSection = section;
  }
  for (const link of navigationLinks) {
    const isCurrent = link.hash === `#${currentSection.id}`;
    link.classList.toggle("active", isCurrent);
    if (isCurrent) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

let navigationFrame = 0;
function scheduleNavigationUpdate() {
  if (navigationFrame) return;
  navigationFrame = window.requestAnimationFrame(() => {
    navigationFrame = 0;
    updatePageNavigation();
  });
}

window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
window.addEventListener("load", scheduleNavigationUpdate);
window.addEventListener("resize", () => {
  if (window.innerWidth > 720) closeMenu();
  scheduleNavigationUpdate();
});
updatePageNavigation();

const book = document.querySelector(".research-book");
const pages = [...book.querySelectorAll(".project-item")];
const controls = book.querySelector(".book-controls");
const previousPage = controls.querySelector('[data-turn="-1"]');
const nextPage = controls.querySelector('[data-turn="1"]');
const pageNumber = controls.querySelector(".book-page-number");
const pageStatus = controls.querySelector('[role="status"]');
let currentPage = 0;

function showPage(index, direction = 0) {
  pages.forEach((page, pageIndex) => {
    page.inert = pageIndex !== index;
    page.classList.remove("turn-forward", "turn-backward");
  });
  if (direction) {
    pages[index].classList.add(direction > 0 ? "turn-forward" : "turn-backward");
  }
  currentPage = index;
  previousPage.setAttribute("aria-disabled", String(index === 0));
  nextPage.setAttribute("aria-disabled", String(index === pages.length - 1));
  pageNumber.textContent = `${index + 1} / ${pages.length}`;
  const title = pages[index].querySelector("h3").textContent.trim();
  pageStatus.textContent = `Page ${index + 1} of ${pages.length}: ${title}`;
}

function turnPage(direction) {
  const index = currentPage + direction;
  if (index < 0 || index >= pages.length) return;
  if (pages[currentPage].contains(document.activeElement)) {
    (direction > 0 ? nextPage : previousPage).focus({ preventScroll: true });
  }
  showPage(index, direction);
}

if (pages.length > 1) {
  book.classList.add("is-ready");
  controls.hidden = false;
  showPage(0);
  previousPage.addEventListener("click", () => turnPage(-1));
  nextPage.addEventListener("click", () => turnPage(1));
  book.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    turnPage(event.key === "ArrowRight" ? 1 : -1);
  });
}

document.querySelector("#current-year").textContent = new Date().getFullYear();
