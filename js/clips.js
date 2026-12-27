"use strict";
// Each picture becomes a short silent clip of the recorded run. It is loaded only when it comes
// near, plays only while it is in view, and can be paused. Without this file the pictures stay.
const phone = matchMedia("(max-width: 700px)");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>';
const PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z"/></svg>';

for (const box of document.querySelectorAll("[data-clip]")) {
  const film = document.createElement("video");
  Object.assign(film, { muted: true, loop: true, playsInline: true, preload: "none", tabIndex: -1 });
  film.setAttribute("aria-hidden", "true");
  const button = document.createElement("button");
  button.type = "button";
  const name = box.closest("article").querySelector("h3").textContent;
  let wanted = !calm.matches; // what the visitor wants, apart from what is in view
  let seen = false;

  const source = () => `assets/projects/${box.dataset.clip}${phone.matches ? "-phone" : ""}.mp4`;
  function update() {
    if (wanted && seen) {
      if (!film.src.endsWith(source())) film.src = source();
      film.play().catch(() => { if (!film.src) return; wanted = false; label(); });
    } else film.pause();
    label();
  }
  function label() {
    button.innerHTML = wanted ? PAUSE : PLAY;
    button.setAttribute("aria-label", `${wanted ? "Pause" : "Play"} the clip: ${name}`);
  }
  film.addEventListener("playing", () => box.classList.add("on"));
  button.addEventListener("click", () => { wanted = !wanted; update(); });
  phone.addEventListener("change", () => { box.classList.remove("on"); update(); });
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; update(); }, { threshold: 0.25 }).observe(box);
  box.append(film);
  box.parentElement.append(button);
  label();
}
