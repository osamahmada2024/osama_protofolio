const nav = document.getElementById("nav");
const links = document.querySelectorAll(".nav-links a[data-nav]");
const menuToggle = document.getElementById("menuToggle");

const closeMenu = () => {
  if (!menuToggle || !nav) return;
  nav.classList.remove("menu-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open section menu");
};

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    nav.classList.toggle("menu-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close section menu" : "Open section menu");
  });
  links.forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  document.addEventListener("click", (event) => {
    if (nav.classList.contains("menu-open") && !nav.contains(event.target)) closeMenu();
  });
  window.matchMedia("(min-width: 861px)").addEventListener("change", (event) => {
    if (event.matches) closeMenu();
  });
}

const updateActiveSection = () => {
  let activeSection = "";
  const offset = nav ? nav.offsetHeight + 48 : 100;
  links.forEach((link) => {
    const section = document.getElementById(link.dataset.nav);
    if (section && section.getBoundingClientRect().top <= offset) {
      activeSection = section.id;
    }
  });
  links.forEach((link) =>
    link.classList.toggle("active", link.dataset.nav === activeSection)
  );
};
updateActiveSection();
window.addEventListener("scroll", updateActiveSection, { passive: true });

document.getElementById("year").textContent = new Date().getFullYear();

const fillLoopTrack = (track, groupSelector) => {
  const firstGroup = track.querySelector(groupSelector);
  if (!firstGroup) return;
  if (!track.dataset.baseHtml) {
    track.dataset.baseHtml = firstGroup.innerHTML;
  }
  const minHalfWidth = Math.max(screen.width, window.innerWidth, 1600) * 1.15;
  while (firstGroup.scrollWidth < minHalfWidth) {
    const temp = document.createElement("div");
    temp.innerHTML = track.dataset.baseHtml;
    [...temp.children].forEach((node) => {
      node.setAttribute("aria-hidden", "true");
      firstGroup.appendChild(node);
    });
  }
  const existingClone = track.querySelector(`${groupSelector}[data-loop-clone="true"]`);
  if (existingClone) existingClone.remove();
  const clone = firstGroup.cloneNode(true);
  clone.dataset.loopClone = "true";
  clone.setAttribute("aria-hidden", "true");
  track.appendChild(clone);
};

const syncLoopTracks = () => {
  const deg = -Math.min(1.45, 2000 / Math.max(window.innerWidth, 1200));
  document.documentElement.style.setProperty("--band-deg", `${deg.toFixed(3)}deg`);
  document.querySelectorAll(".marquee-track").forEach((t) => fillLoopTrack(t, ".marquee-group"));
  document.querySelectorAll(".hero-band .track").forEach((t) => {
    const extra = t.querySelectorAll(".band-group");
    for (let i = 1; i < extra.length; i++) {
      if (!extra[i].dataset.loopClone) extra[i].remove();
    }
    fillLoopTrack(t, ".band-group");
  });
};
syncLoopTracks();
window.addEventListener("resize", syncLoopTracks, { passive: true });

const root = document.documentElement;
const toggle = document.getElementById("themeToggle");
const soundToggle = document.getElementById("soundToggle");

const audio={playBubble(){},playScrollTick(){},playHoverPop(){},playToggle(){}};

function spawnBubble(x, y) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const b = document.createElement("div");
  b.className = "micro-bubble";
  const size = Math.floor(12 + Math.random() * 14);
  b.style.width = size + "px";
  b.style.height = size + "px";
  b.style.left = x + "px";
  b.style.top = y + "px";
  document.body.appendChild(b);
  setTimeout(() => b.remove(), 750);
}

let lastScrollSoundY = window.scrollY;
let lastScrollSoundTime = 0;
window.addEventListener("scroll", () => {
  const currentY = window.scrollY;
  const delta = Math.abs(currentY - lastScrollSoundY);
  const now = performance.now();
  if (delta >= 65 && now - lastScrollSoundTime > 65) {
    audio.playScrollTick(currentY >= lastScrollSoundY ? 1 : -1);
    lastScrollSoundY = currentY;
    lastScrollSoundTime = now;
  }
}, { passive: true });

let lastHoverTime = 0;
let hoverToneIndex = 0;
document.addEventListener("pointerover", (e) => {
  if (e.pointerType && e.pointerType !== "mouse") return;
  const target = e.target.closest("a, button, .card, .tool, .chips span, .client");
  if (!target || target.dataset.hoverActive === "true") return;
  target.dataset.hoverActive = "true";
  target.addEventListener("mouseleave", () => { target.dataset.hoverActive = "false"; }, { once: true });
  const now = performance.now();
  if (now - lastHoverTime > 50) {
    hoverToneIndex = (hoverToneIndex + 1) % 6;
    audio.playHoverPop(0.9 + hoverToneIndex * 0.08);
    lastHoverTime = now;
  }
}, { passive: true });

window.addEventListener("click", (e) => {
  const isInteractive = e.target.closest("a, button, .card, .tool, .chips span");
  if (isInteractive) {
    spawnBubble(e.clientX, e.clientY);
    if (suppressNextClickBubble) {
      suppressNextClickBubble = false;
      return;
    }
    audio.playBubble(0.95 + Math.random() * 0.35, 0.14);
  }
}, { passive: true });

const syncToggle = () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  toggle.setAttribute("aria-label", `Switch to ${next} mode`);
};
syncToggle();
toggle.addEventListener("click", () => {
  const willBeDark = root.dataset.theme !== "dark";
  root.dataset.theme = willBeDark ? "dark" : "light";
  localStorage.setItem("theme", root.dataset.theme);
  syncToggle();
  audio.playToggle(willBeDark);
});

(function(){
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduce || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("js-rv");

  var cards = Array.prototype.slice.call(document.querySelectorAll(".card"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".panel"));
  var groups = new Map();
  cards.forEach(function(c){
    var p = c.parentElement; if(!groups.has(p)) groups.set(p, []); groups.get(p).push(c);
  });
  groups.forEach(function(list){
    list.forEach(function(c,i){
      c.classList.add("rv");
      c.style.setProperty("--d", (i*110)+"ms");
      c.style.setProperty("--r", (i%2===0 ? -7 : 7)+"deg");
      c.style.setProperty("--x", (i%2===0 ? -34 : 34)+"px");
    });
  });
  panels.forEach(function(p){ p.classList.add("rv"); });

  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){ e.target.classList.add("rv-in"); io.unobserve(e.target); }
    });
  }, {threshold:0.18, rootMargin:"0px 0px -6% 0px"});
  cards.concat(panels).forEach(function(el){ io.observe(el); });

  /* 3D tilt + glare (mouse only) */
  if(window.matchMedia("(pointer:fine)").matches){
    cards.forEach(function(c){
      c.addEventListener("pointermove", function(ev){
        var r = c.getBoundingClientRect();
        var px = (ev.clientX - r.left)/r.width, py = (ev.clientY - r.top)/r.height;
        c.style.setProperty("--ry", ((px-.5)*10).toFixed(2)+"deg");
        c.style.setProperty("--rx", ((.5-py)*8).toFixed(2)+"deg");
        c.style.setProperty("--mx", (px*100).toFixed(1)+"%");
        c.style.setProperty("--my", (py*100).toFixed(1)+"%");
      });
      c.addEventListener("pointerleave", function(){
        c.style.setProperty("--rx","0deg"); c.style.setProperty("--ry","0deg");
      });
    });
  }
})();

(function(){var s=document.getElementById("bci");if(!s)return;
function go(t){var f=document.getElementById("fig-"+t);if(!f)return;f.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});
f.classList.add("flash","open");setTimeout(function(){f.classList.remove("flash")},1400)}
s.querySelectorAll(".el").forEach(function(e){e.addEventListener("click",function(){go(e.dataset.tab)});
e.addEventListener("keydown",function(v){if(v.key==="Enter"||v.key===" "){v.preventDefault();go(e.dataset.tab)}})});
var d="M0 28";for(var x=0;x<=800;x+=4){var y=28+Math.sin(x*6.2832*6/400)*9+Math.sin(x*6.2832*19/400)*5+Math.sin(x*6.2832*47/400)*3;d+=" L"+x+" "+y.toFixed(1)}
s.querySelector(".wave path").setAttribute("d",d)})();
