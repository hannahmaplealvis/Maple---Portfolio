"use strict";

const Maple = {
  reduce: matchMedia("(prefers-reduced-motion: reduce)"),
  lenis: null,
  refresh() {
    this.lenis?.resize();
    window.ScrollTrigger?.refresh();
  }
};

(() => {
  const find = (selector, root = document) => root.querySelector(selector);
  const list = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const modified = e => e.ctrlKey || e.metaKey || e.altKey || e.shiftKey;
  const menu = find("#nav");
  const toggle = find(".toggle");
  const back = find(".return");
  const dialog = find("dialog");
  const films = list("[data-film]");
  const features = list(".feature");
  const cues = list(".choices button");
  const strip = find(".strip");
  const [prev, next] = list("[data-slide]");
  const player = find(".screen video");
  const close = find(".close");
  const failure = find(".screen [role=alert]");
  const steps = list("[data-step]");
  const isSmall = matchMedia("(max-width:810px)");
  const routeFor = film => "#watch/" + film.dataset.film;
  const titleFor = film => find(".title", film.closest("article") || film)?.textContent || "Maple’s showreel";
  let feature = 0;
  let playing = -1;

  function menuState(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("open", open);
    if (open) find("a", menu).focus({preventScroll:true});
  }
  toggle.addEventListener("click", () => menuState(!menu.classList.contains("open")));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      menuState(false);
      toggle.focus({preventScroll:true});
    }
  });
  document.addEventListener("click", e => {
    if (menu.classList.contains("open") && !toggle.contains(e.target)) menuState(false);
  });
  find(".mast").addEventListener("focusout", e => {
    if (!e.currentTarget.contains(e.relatedTarget)) menuState(false);
  });
  isSmall.addEventListener("change", () => menuState(false));

  function jumpTo(node, immediate = false) {
    if (Maple.lenis) Maple.lenis.scrollTo(node, {offset:node.id==="home"?0:-document.querySelector(".mast").offsetHeight,immediate, duration:.8});
    else node.scrollIntoView({behavior:"instant"});
  }
  for (const link of list('a[href^="#"]')) {
    link.addEventListener("click", event => {
      if (modified(event)) return;
      const destination = document.getElementById(link.hash.substring(1));
      if (!destination) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      if (!destination.hasAttribute("tabindex")) destination.tabIndex = -1;
      destination.focus({preventScroll:true});
      movie.pause();
      jumpTo(destination);
    });
  }
  function topVisibility() {
    document.querySelector(".mast").classList.toggle("fixed",scrollY>24);
    back.hidden = scrollY < innerHeight * .86 || scrollY + innerHeight > document.documentElement.scrollHeight - 140;
  }
  addEventListener("scroll", topVisibility, {passive:true});
  addEventListener("resize", topVisibility);
  topVisibility();

  // One muted clip at a time. Full video sources only enter the player on demand.
  const teaser = document.createElement("video");
  teaser.muted = teaser.loop = teaser.playsInline = teaser.disablePictureInPicture = true;
  teaser.setAttribute("aria-hidden", "true");
  let previewing, pending;
  function stopClip() {
    clearTimeout(pending);
    previewing = null;
    if (!teaser.isConnected) return;
    teaser.pause();
    teaser.remove();
    teaser.removeAttribute("src");
    teaser.classList.remove("playing");
    teaser.load();
  }
  function preview(link) {
    if (Maple.reduce.matches || navigator.connection?.saveData || document.hidden || dialog.open || previewing === link) return;
    stopClip();
    previewing = link;
    pending = setTimeout(() => {
      find(".frame", link).append(teaser);
      teaser.src = "previews/" + link.dataset.clip + ".mp4";
      teaser.play().catch(() => {});
    }, 220);
  }
  teaser.addEventListener("playing", () => teaser.classList.add("playing"));
  const visibility = new IntersectionObserver(entries => {
    if (entries.some(e => e.target === previewing && !e.isIntersecting)) stopClip();
  });
  for (const link of films.slice(1)) {
    visibility.observe(link);
    link.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") preview(link); });
    link.addEventListener("focus", () => { if (link.matches(":focus-visible")) preview(link); });
    for (const type of ["pointerleave","pointercancel","blur"]) {
      link.addEventListener(type, () => { if (previewing === link) stopClip(); });
    }
  }
  document.addEventListener("visibilitychange", stopClip);
  Maple.reduce.addEventListener("change", stopClip);

  // Reuse one inline player across the four featured projects.
  const inline = find(".screen", dialog).cloneNode(true);
  inline.classList.add("inline-screen");
  inline.hidden = true;
  features[0].prepend(inline);
  const movie = find("video",inline);
  const error = find("[role=alert]",inline);
  let activeLink;
  movie.addEventListener("error",()=>{ if(movie.error && activeLink) error.hidden=false; });
  function resetInline(){
    if(!activeLink)return;
    activeLink.hidden=false;
    activeLink=null;
    movie.pause();
    movie.removeAttribute("src");
    movie.removeAttribute("poster");
    movie.load();
    inline.hidden=true;
  }
  function playHere(link,autoplay){
    const slide=link.closest(".feature");
    const index=features.indexOf(slide);
    if(dialog.open)dialog.close();
    if(feature!==index)select(index,false);
    stopClip();
    if(activeLink!==link){
      resetInline();
      activeLink=link;
      link.before(inline);
      link.hidden=true;
      inline.hidden=false;
      error.hidden=true;
      find("a",error).href=link.href;
      movie.setAttribute("aria-label",titleFor(link));
      movie.poster=find("img",link).src;
      movie.src=link.href;
    }
    if(autoplay)movie.play().catch(()=>{});
    movie.focus({preventScroll:true});
    Maple.refresh();
    if(!autoplay)requestAnimationFrame(()=>{
      if(activeLink===link)jumpTo(find("#more-works"),true);
    });
  }
  function select(index, animate = true) {
    if(activeLink && index===feature)return;
    if(activeLink && location.hash===routeFor(activeLink))history.replaceState(null,"","#more-works");
    resetInline();
    stopClip();
    feature = (index + features.length) % features.length;
    features.forEach((slide, i) => {
      slide.hidden = i !== feature;
      cues[i].setAttribute("aria-pressed", String(i === feature));
    });
    const slide = features[feature];
    if (animate && !Maple.reduce.matches) {
      slide.animate([{clipPath:"inset(0 90% 0 0)"},{clipPath:"inset(0)"}], {duration:370,easing:"cubic-bezier(.16,1,.3,1)"});
      preview(find("[data-film]",slide));
    }
    if (animate) {
      Maple.refresh();
      if (matchMedia("(max-width:910px)").matches) jumpTo(find("#more-works"));
    }
  }
  cues.forEach((cue, i) => cue.addEventListener("click", () => select(i)));
  for (const button of list("[data-move]")) {
    button.addEventListener("click", () => select(feature + Number(button.dataset.move)));
  }
  function ends() {
    prev.disabled = strip.scrollLeft <= 1;
    next.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1;
  }
  for (const button of [prev,next]) {
    button.addEventListener("click", () => {
      const distance = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
      Maple.slideTo(strip.scrollLeft + Number(button.dataset.slide)*distance);
    });
  }
  new ResizeObserver(ends).observe(strip);
  strip.addEventListener("scroll", ends, {passive:true});

  const modalFilms=films.filter(link=>!link.closest(".feature"));
  function neighbor(direction){
    return modalFilms[modalFilms.indexOf(films[playing])+Number(direction)];
  }
  // A manual popover can cover both the native dialog and the page beneath it.
  const wipe = document.createElement("div");
  wipe.className = "film-wipe";
  wipe.popover = "manual";
  wipe.setAttribute("aria-hidden", "true");
  document.body.append(wipe);
  // Hand-drawn sticker heads, shuffled without consecutive repeats.
  const eye = (x,y,r) => `<g transform="translate(${x} ${y}) scale(${r/20})">
    <ellipse rx="20" ry="24" fill="#fffef5"/>
    <ellipse rx="10" ry="14" cy="2"/><circle cx="4" cy="-4" r="3.5" fill="white"/>
  </g>`;
  const grin = `<path d="M61 122 Q100 134 139 122 C132 167 68 167 61 122"/>
    <path fill="white" d="M72 125l8 14 7-12M112 127l8 12 7-14"/>
    <path fill="#ff7396" d="M82 152Q97 136 118 152Q100 160 82 152"/>`;
  const faces = [
    ["#ff79b3","M35 76Q16 63 24 21L65 47Q100 29 135 47L176 21Q184 63 165 76C211 208 -11 208 35 76Z",
      eye(100,85,30)+grin],
    ["#62d9bc","M29 95Q4 55 45 52Q42 12 83 35Q107 -2 131 39Q183 24 166 74Q212 110 167 132Q164 182 118 165Q78 197 57 159Q-1 162 29 95Z",
      eye(67,94,16)+eye(100,68,19)+eye(133,94,16)+grin],
    ["#ffbc34","M29 139Q4 101 43 69Q17 8 72 47L93 19L119 44Q177 5 154 69Q203 112 164 148Q114 196 29 139Z",
      eye(75,91,22)+eye(124,88,19)+'<path d="M68 128Q102 156 135 123" fill="none" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/><path fill="white" d="M106 139l10 15 5-20"/>'],
    ["#a79bff","M35 88L13 52L55 62Q55 20 87 41L115 14L128 54L178 35L164 83C232 203 -29 203 35 88Z",
      eye(72,90,23)+'<path d="M111 98Q124 74 140 93" stroke="var(--ink)" stroke-width="8" fill="none" stroke-linecap="round"/>'+grin]
  ];
  let lastFace = -1;
  function monster() {
    let pick = Math.floor(Math.random() * (faces.length - (lastFace >= 0 ? 1 : 0)));
    if (lastFace >= 0 && pick >= lastFace) pick++;
    lastFace = pick;
    const [color, outline, features] = faces[pick];
    const head = document.createElement("div");
    head.className = "wipe-monster";
    head.innerHTML = `<svg viewBox="0 0 200 200" fill="var(--ink)" stroke-linejoin="round">
      <path d="${outline}" stroke="var(--paper)" stroke-width="15"/>
      <path d="${outline}" stroke="var(--ink)" stroke-width="5" fill="${color}"/>
      <path d="M44 117l4-6m3 9 4-6m90 0 4 6m3-9 4 6" stroke="#d84252" stroke-width="4" stroke-linecap="round"/>
      ${features}</svg>`;
    return head;
  }

  function circleOut() {
    const layers = ["#62688d","#373d60"].map(color => {
      const disk = document.createElement("div");
      disk.className = "wipe-disk";
      disk.style.background = color;
      return disk;
    });
    wipe.replaceChildren(...layers);
    wipe.showPopover();
    const radius = Math.hypot(innerWidth,innerHeight)/2 + 2;
    const circle = r => ({clipPath:"circle("+r+"px at center)"});
    return layers.map((disk,i) => disk.animate([
      circle(0),
      {...circle(0),offset:i*.055,easing:"ease-in-out"},
      {...circle(radius),offset:.42+i*.055},
      {...circle(radius),offset:.58-i*.055,easing:"ease-in-out"},
      {...circle(0),offset:1-i*.055},circle(0)
    ], {duration:840,fill:"both"}));
  }

  function bandsIn() {

    const count = isSmall.matches ? 5 : 9;
    const bands = Array.from({length:count}, () => document.createElement("i"));
    const head = monster();
    wipe.replaceChildren(...bands, head);
    wipe.showPopover();

    const travel = offset => ({transform:"translateY(" + offset + "%)"});
    const animations = bands.map((band, i) => band.animate([
      {...travel(100), easing:"cubic-bezier(.55,0,.22,1)"},
      {...travel(0), offset:.38},
      {...travel(0), offset:.62, easing:"cubic-bezier(.7,0,.32,1)"},
      travel(-100)
    ], {duration:780, delay:125 * i/(count-1), fill:"both"}));
    animations.push(head.animate([
      {transform:"scale(0) rotate(-14deg)"},
      {transform:"scale(1.06) rotate(5deg)",offset:.32},
      {transform:"scale(1) rotate(-3deg)",offset:.7},
      {transform:"scale(0) rotate(9deg)"}
    ], {duration:680,delay:112,fill:"both",easing:"ease-in-out"}));
    return animations;
  }
  let wipeId = 0;
  async function sweep(closing, covered) {
    const id = ++wipeId;
    if (wipe.showPopover && wipe.matches(":popover-open")) wipe.hidePopover();
    if (Maple.reduce.matches || !wipe.showPopover || !wipe.animate) {
      covered();
      return;
    }
    const animations = closing ? circleOut() : bandsIn();
    const midpoint = wipe.animate([{opacity:1},{opacity:1}],closing ? 420 : 452);
    await midpoint.finished;
    if (id !== wipeId) return;
    covered();
    await Promise.all(animations.map(a => a.finished));
    if (id === wipeId) {
      wipe.hidePopover();
      wipe.replaceChildren();
    }
  }
  let closing = false;
  // Keep history to one entry per viewing session, including previous and next.
  // Remember sections only for this page load. Next/previous stays in the same popup.
  const viewedSections = new Set();
  let animatePopup = false;
  function show(index, autoplay, opener = films[index]) {
    const link = films[index];
    if (!link) return;
    stopClip();
    if(link.closest(".feature"))return playHere(link,autoplay);
    movie.pause();
    playing = index;
    const article = link.closest("article") || link;
    const title = titleFor(link);
    const kind = find(".kind", article)?.textContent || (index ? "Typography Edit" : "Showreel");
    const year = find("time", article)?.textContent;
    find(".viewer-top span").textContent = [kind, year].filter(Boolean).join(" / ");
    find("#now").textContent = title;
    const content = list(".story,.tools,.skills,.post", article).map(item => {
      const copy = item.cloneNode(true);
      copy.hidden = false;
      return copy;
    });
    find(".details").replaceChildren(...content);
    steps.forEach(button => {
      const destination = neighbor(button.dataset.step);
      button.hidden = !destination;
      find("strong", button).textContent = destination ? titleFor(destination) : "";
    });
    player.setAttribute("aria-label", title);
    player.poster = find("img",link)?.src || "previews/showreel.webp";
    player.src = link.href;
    failure.hidden = true;
    find("a",failure).href = link.href;
    if (!dialog.open) {
      closing = false;
      Maple.lenis?.stop();
      const section = opener.closest("section[id]");
      animatePopup = autoplay && !viewedSections.has(section);
      if (autoplay) viewedSections.add(section);
      dialog.classList.toggle("waiting-for-wipe", animatePopup);
      dialog.showModal();
      if (animatePopup) sweep(false, () => dialog.classList.remove("waiting-for-wipe"));
    }
    close.focus({preventScroll:true});
    dialog.scrollTop = 0;
    if (autoplay) player.play().catch(() => {});
  }
  function restore(link) {
    const choice = features.indexOf(link.closest(".feature"));
    if (choice >= 0) select(choice, false);
    const section = link.closest("section[id]");
    history.replaceState(null, "", "#" + section.id);
    jumpTo(section, true);
    if (strip.contains(link)) Maple.slideTo(link.parentElement.offsetLeft - strip.firstElementChild.offsetLeft,true);
    link.focus({preventScroll:true});
  }
  function leave() {
    if (closing || !dialog.open) return;
    const link = films[playing];
    if (!animatePopup) return dismiss(link);
    closing = true;
    player.pause();
    sweep(true, () => {
      if (dialog.open && films[playing] === link) dismiss(link);
      closing = false;
    });
  }
  function dismiss(link) {
    dialog.close();
    if (history.state?.watch) history.back();
    else {
      Maple.lenis?.start();
      restore(link);
    }
  }
  function route() {
    const index = films.findIndex(link => routeFor(link) === location.hash);
    if (index >= 0) {
      if (!dialog.open || playing !== index) show(index, false);
      return;
    }
    if (dialog.open) dialog.close();
    resetInline();
    const oldAnchor = features.findIndex(el => "#" + find(".title", el).id === location.hash);
    if (oldAnchor >= 0) {
      select(oldAnchor,false);
      jumpTo(find("#more-works"),true);
    }
  }
  for (const link of [...films,find(".hatch-play")]) {
    link.addEventListener("click", event => {
      if (modified(event)) return;
      event.preventDefault();
      const index = Math.max(0,films.indexOf(link));
      if(link.closest(".feature") && location.hash.startsWith("#watch/"))history.replaceState(null,"",routeFor(link));
      else history.pushState({watch:true}, "", routeFor(films[index]));
      show(index,true,link);
    });
  }
  steps.forEach(button => button.addEventListener("click", () => {
    if (closing) return;
    const index = films.indexOf(neighbor(button.dataset.step));
    if (!films[index]) return;
    history.replaceState(history.state, "", routeFor(films[index]));
    show(index,true);
  }));
  player.addEventListener("error", () => { if (player.error && dialog.open) failure.hidden = false; });
  close.addEventListener("click",leave);
  dialog.addEventListener("cancel", e => { e.preventDefault(); leave(); });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const {left,top,right,bottom} = dialog.getBoundingClientRect();
    if (event.clientX<left || event.clientX>right || event.clientY<top || event.clientY>bottom) leave();
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    closing = false;
    dialog.classList.remove("waiting-for-wipe");
    player.pause();
    player.removeAttribute("src");
    player.removeAttribute("poster");
    player.load();
    playing = -1;
    Maple.lenis?.start();
    stopClip();
  });
  addEventListener("hashchange", route);
  document.documentElement.classList.add("enhanced");
  select(0,false);
  ends();
  route();
  // Restore a shared feature after the browser has restored its saved scroll offset.
  addEventListener("pageshow",()=>requestAnimationFrame(()=>{
    if(activeLink && location.hash===routeFor(activeLink))jumpTo(find("#more-works"),true);
  }));

  // The hatching order depends only on the number checked.
  const garden = find(".garden");
  const checks = list("input",garden);
  const sound = find(".chime");
  let audio;
  Maple.audio = () => audio ||= new AudioContext();
  function sing(stage) {
    if (!window.AudioContext) return;
    audio ||= new AudioContext();
    if (audio.state === "suspended") audio.resume();
    [[523],[659],[784,988,1047]][stage-1].forEach((frequency,i) => {
      const start = audio.currentTime + i*.105;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.frequency.setValueAtTime(frequency*.85,start);
      oscillator.frequency.exponentialRampToValueAtTime(frequency,start+.04);
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(.065,start+.018);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.5);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start+.55);
    });
  }
  function hatch(e) {
    const stage = checks.filter(box => box.checked).length;
    garden.dataset.stage = stage;
    find(".hatch-play").hidden = stage !== 3;
    find("[role=status]",garden).textContent = ["","A tiny crack!","Someone’s peeking out…","Maple hatched! Tap to play the showreel."][stage];
    if (e?.target.checked && sound.getAttribute("aria-pressed") === "true") sing(stage);
  }
  garden.addEventListener("change",hatch);
  addEventListener("pageshow",() => hatch());
  sound.addEventListener("click", () => {
    const enabled = sound.getAttribute("aria-pressed") !== "true";
    sound.setAttribute("aria-pressed",String(enabled));
    find("span",sound).textContent = enabled ? "Sound on" : "Sound off";
  });
  hatch();
  let messageTimer;
  find(".copy").addEventListener("click", async () => {
    const status = find(".email [role=status]");
    const email = find(".email a");
    try {
      await navigator.clipboard.writeText(email.textContent);
      status.textContent = "Email copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      status.textContent = "Email selected for copying";
    }
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => { status.textContent = ""; },3000);
  });
  for (const details of list(".services details")) details.addEventListener("toggle", () => Maple.refresh());

  const paint = find(".color-in");
  let color = 0;
  function recolor(offset) {
    list("span",paint).forEach((item,index) => {
      item.style.filter = "hue-rotate(" + (index ? -offset : offset) + "deg)";
    });
  }
  paint.addEventListener("pointermove",event => {
    if (Maple.reduce.matches) return;
    const rect = paint.getBoundingClientRect();
    recolor(color + (event.clientX - rect.left) / rect.width * 270);
  });
  paint.addEventListener("click",() => { color += 85; recolor(color); });
})();
