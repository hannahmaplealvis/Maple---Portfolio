"use strict";
(() => {
  const hero = document.querySelector(".opening");
  const actors = [...hero.querySelectorAll(".actor")];
  const puppets = actors.map(a => a.firstElementChild);
  const reduced = Maple.reduce;
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // Tap gestures use the inner wrapper, independent from the entrance and scroll.
  actors.forEach((button, i) => {
    const puppet = puppets[i];
    const arm = button.querySelector(".arm");
    let move;
    button.addEventListener("click", () => {
      if (reduced.matches) {
        button.classList.toggle("alternate");
        return;
      }
      move?.revert();
      move = gsap.timeline();
      move.to(puppet,{scaleX:1.08,scaleY:.86,duration:.13,ease:"power2.out"});
      if (i === 0) {
        move.to(puppet,{yPercent:-68,duration:.26,scale:1,ease:"power2.in"})
          .to(puppet,{yPercent:12,rotation:-8,duration:.36,ease:"back.out(2)"},">.09");
      } else if (i === 2) {
        move.to(puppet,{xPercent:-6,rotation:-8,scale:1,duration:.28})
          .to(arm,{rotation:15,svgOrigin:"119 288",duration:.1,yoyo:true,repeat:3},"<.08");
      } else if (i === 3) {
        move.to(puppet,{scale:1,yPercent:-12,rotation:13,duration:.2})
          .to(puppet,{rotation:-12,duration:.24,repeat:2,yoyo:true});
      } else {
        move.to(puppet,{scaleX:.96,scaleY:1.07,rotation:i === 1 ? -16 : 13,
          xPercent:i === 1 ? 9 : 0,yPercent:i === 1 ? -9 : -22,duration:.25,ease:"power2.out"});
      }
      move.to(puppet,{scaleX:1,scaleY:1,xPercent:0,yPercent:0,rotation:0,duration:.75,ease:"elastic.out(1,.44)"});
    });
    reduced.addEventListener("change", () => move?.revert());
  });

  let entered = false;
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    const update = seconds => Maple.lenis?.raf(seconds * 1000);
    if (window.Lenis) {
      Maple.lenis = new Lenis({lerp:.12,syncTouch:false,smoothWheel:true});
      Maple.lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(update);
      if (document.querySelector("dialog").open) Maple.lenis.stop();
    }

    // Two beats per character, a cautious peek and an elastic landing.
    if (!entered && scrollY < hero.offsetHeight && !location.hash.startsWith("#watch/")) {
      const opening = gsap.timeline({defaults:{ease:"power3.out"}});
      const entries = [
        {yPercent:-130, rotation:-12}, {xPercent:-115,rotation:-18},
        {xPercent:115,rotation:15}, {yPercent:128,rotation:14}, {yPercent:135,rotation:-10}
      ];
      opening.from(".letters",{scale:.8,rotation:-5,duration:.78,ease:"back.out(1.7)"},0)
        .from(".role",{clipPath:"inset(0 100% 0 0)",duration:.64},.16)
        .from(".reel",{scale:.65,duration:.55,ease:"back.out(2)"},.38);
      actors.forEach((node,i) => {
        const offset = entries[i];
        const time = [.06,.34,.62,.96,1.28][i];
        const peek = Object.fromEntries(Object.entries(offset).map(([k,v])=>[k,v*.32]));
        opening.fromTo(node,offset,{...peek,duration:.39},time)
          .to(node,{xPercent:0,yPercent:0,rotation:0,ease:"elastic.out(1,.49)",duration:1.18},time+.52)
          .to(node.querySelectorAll(".lid"),{scaleY:.075,duration:.085,yoyo:true,repeat:1},time+1.03);
      });
      opening.from(".accent",{scale:0,rotation:-40,duration:.53,stagger:.105,ease:"back.out(2.4)"},.76);
    }
    entered = true;

    const scroll = gsap.timeline({scrollTrigger:{trigger:hero,start:"top top",end:"bottom top",scrub:.45},defaults:{ease:"none"}});
    scroll.to(".identity",{yPercent:-14},0)
      .to(".puppet svg",{yPercent:i=>[20,30,14,11,10][i],rotation:i=>i%2 ? 8 : -6},0)
      .to(".decor",{yPercent:14},0)
      .to(".petal,.petal2",{rotation:150},0);
    gsap.from(".lurk",{yPercent:86,rotation:20,ease:"back.out(1.6)",duration:.9,
      scrollTrigger:{trigger:".archive",start:"top 80%",toggleActions:"play none none reverse"}});
    gsap.from(".color-in span",{xPercent:i=>i?25:-25,rotation:i=>i?24:-24,ease:"none",
      scrollTrigger:{trigger:".color-in",start:"top bottom",end:"center 55%",scrub:.45}});
    for (const title of document.querySelectorAll(".chapter h2")) {
      gsap.from(title,{clipPath:"inset(0 -15% 105% -15%)",y:18,duration:.68,ease:"power3.out",
        clearProps:"clipPath,transform",scrollTrigger:{trigger:title,start:"top 95%",once:true}});
    }

    // Convert the pointer to each local eye space, accounting for tilted heads.
    const eyes = [...document.querySelectorAll(".pupil")];
    const visible = new Set();
    const visibility = new IntersectionObserver(entries => {
      for(const entry of entries) {
        if(entry.isIntersecting)visible.add(entry.target);
        else visible.delete(entry.target);
      }
      queue({type:"visibility"});
    });
    const follow = eyes.map(eye => ({
      eye, head:eye.ownerSVGElement, x:gsap.quickTo(eye,"x",{duration:.27}), y:gsap.quickTo(eye,"y",{duration:.27})
    }));
    for(const head of new Set(follow.map(item=>item.head)))visibility.observe(head);
    let x = innerWidth / 2, y = innerHeight / 2, frame;
    function gaze() {
      frame = null;
      if (document.querySelector("dialog").open) return;
      const point = new DOMPoint(x,y);
      for (const item of follow) {
        if(!visible.has(item.head))continue;
        const matrix = item.eye.parentNode.getScreenCTM();
        if (!matrix || matrix.f < -100 || matrix.f > innerHeight + 100 || matrix.a * matrix.d === matrix.b * matrix.c) continue;
        const local = point.matrixTransform(matrix.inverse());
        const length = Math.max(85,Math.hypot(local.x,local.y));
        item.x(8*local.x/length);
        item.y(11*local.y/length);
      }
    }
    function queue(event) {
      if (event.type.startsWith("pointer")) {
        x = event.clientX;
        y = event.clientY;
      }
      frame ||= requestAnimationFrame(gaze);
    }
    const events = ["pointermove","pointerdown","scroll"];
    for (const name of events) addEventListener(name,queue,{passive:true});
    queue({type:"initial"});
    return () => {
      for (const name of events) removeEventListener(name,queue);
      visibility.disconnect();
      cancelAnimationFrame(frame);
      gsap.ticker.remove(update);
      Maple.lenis?.destroy();
      Maple.lenis = null;
    };
  });
  document.fonts.ready.then(() => Maple.refresh());
})();
