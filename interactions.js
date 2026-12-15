"use strict";
(() => {
  // The sticky section spends one pixel of vertical travel per pixel of filmstrip.
  const runway=document.querySelector(".runway");
  const section=runway.firstElementChild;
  const strip=section.querySelector(".strip");
  const header=document.querySelector(".mast");
  let span=0,top=0,frame;
  const clamp=(v,max)=>Math.min(max,Math.max(0,v));
  const touch=matchMedia("(hover:none)");
  let peeking=null;
  function sync(){
    frame=0;
    if(!span){peeking?.classList.remove("show-buddy");peeking=null;return;}
    const offset=top-runway.getBoundingClientRect().top;
    strip.scrollLeft=clamp(offset,span);
    if(touch.matches) {
      const step=strip.children[1].offsetLeft-strip.firstElementChild.offsetLeft;
      const card=strip.children[Math.round(strip.scrollLeft/step)];
      if(card!==peeking){
        peeking?.classList.remove("show-buddy");
        card?.classList.add("show-buddy");
        peeking=card;
      }
    }
  }
  function schedule(){frame ||= requestAnimationFrame(sync);}
  function size(){
    const head=header.offsetHeight;
    document.documentElement.style.setProperty("--bar",head+"px");
    top=Math.min(head,innerHeight-section.offsetHeight);
    span=Maple.reduce.matches ? 0 : Math.max(0,strip.scrollWidth-strip.clientWidth);
    runway.classList.toggle("pinned",span>0);
    section.style.top=span?top+"px":"";
    runway.style.height=span?section.offsetHeight+span+"px":"";
    schedule();
    Maple.lenis?.resize();
  }
  Maple.slideTo=(value,instant=false)=>{
    if(!span){
      strip.scrollTo({left:value,behavior:"instant"});
      return;
    }
    const target=scrollY+runway.getBoundingClientRect().top-top+clamp(value,span);
    if(Maple.lenis) Maple.lenis.scrollTo(target,{immediate:instant,duration:.55});
    else scrollTo(0,target);
  };
  strip.addEventListener("focusin",event=>{
    if(!span || !event.target.matches(":focus-visible"))return;
    const card=event.target.closest("article");
    if(card)Maple.slideTo(card.offsetLeft-strip.firstElementChild.offsetLeft,true);
  });
  strip.addEventListener("wheel",e=>{
    if(span && Math.abs(e.deltaX)>Math.abs(e.deltaY) && !e.ctrlKey){
      e.preventDefault();
      Maple.slideTo(strip.scrollLeft+e.deltaX,true);
    }
  },{passive:false});
  let start;
  strip.addEventListener("pointerdown",e=>{
    if(span && e.pointerType==="touch")start={x:e.clientX,y:e.clientY,offset:strip.scrollLeft};
  });
  strip.addEventListener("pointermove",e=>{
    if(!start)return;
    const dx=start.x-e.clientX;
    if(Math.abs(dx)>10 && Math.abs(dx)>Math.abs(e.clientY-start.y))Maple.slideTo(start.offset+dx,true);
  });
  for(const type of ["pointerup","pointercancel"])window.addEventListener(type,()=>start=null);
  const resize=new ResizeObserver(size);
  for(const el of [header,section,strip,strip.firstElementChild])resize.observe(el);
  addEventListener("resize",size);
  addEventListener("scroll",schedule,{passive:true});
  Maple.reduce.addEventListener("change",size);
  size();

  // Both faces keep the same label and share the same link or button.
  document.querySelectorAll(".categories a,.choices button").forEach(el=>{
    const front=document.createElement("span");
    front.className="face";
    front.append(...el.childNodes);
    const back=front.cloneNode(true);
    back.setAttribute("aria-hidden","true");
    el.classList.add("flip");
    el.append(front,back);
  });

  const sounds=document.querySelector(".chime");
  const small=sounds.cloneNode(true);
  small.classList.add("quick-sound");
  small.querySelector("span").remove();
  header.querySelector("nav").after(small);
  function reflect(){
    const state=sounds.getAttribute("aria-pressed");
    small.setAttribute("aria-pressed",state);
    for(const toggle of [small,sounds]){
      toggle.querySelector("use").setAttribute("href",state==="true"?"#sound":"#silent");
    }
    small.title=state==="true"?"Turn off interface sounds":"Turn on interface sounds";
  }
  reflect();
  sounds.addEventListener("click",reflect);
  small.addEventListener("click",()=>sounds.click());
  let lastTone=-200;
  function pop(freq){
    if(!window.AudioContext || sounds.getAttribute("aria-pressed")!=="true" ||
        !navigator.userActivation?.hasBeenActive || performance.now()-lastTone<125 ||
        document.querySelector("dialog[open]") || document.querySelector(".inline-screen video")?.paused===false)return;
    lastTone=performance.now();
    const ctx=Maple.audio();
    if(ctx.state==="suspended")ctx.resume().catch(()=>{});
    const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.frequency.setValueAtTime(freq,t);
    osc.frequency.exponentialRampToValueAtTime(freq*1.55,t+.065);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(.032,t+.01);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.12);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);osc.stop(t+.13);
  }
  document.querySelectorAll(".actor,.playground button,.color-in [data-cast],.baby,.lurk").forEach(el=>{
    el.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")pop(425);});
    el.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")pop(490);});
  });

  // Stamp only bare paper and the hand-lettered wordmark. Ignore drags and links.
  const shapes=[
    "M17 32Q-2 19 3 10Q9 1 17 10Q24 0 31 9Q38 18 17 32",
    "M17 9C22 -6 36 7 25 14C42 15 31 32 22 23C26 39 7 36 12 23C1 33 -5 14 9 14C-4 5 13 -5 17 9",
    "M3 18L5 3L14 10Q17 8 21 10L30 3L32 19Q33 32 17 32Q1 32 3 18M10 17v5h3v-5ZM21 17v5h3v-5Z",
    "M3 31V16C3 -2 31 -2 31 16V31L24 27L17 32L10 27ZM10 13v6h3v-6ZM21 13v6h3v-6Z",
    "M17 1L22 11L34 12L25 21L27 33L17 27L6 33L9 21L0 12L12 11Z"
  ];
  const inks=["#ff649f","#ff742f","#1eb983","#9465ed","#ffd526","#294fe8"];
  const prints=[];
  function stamp(parent,x,y){
    const print=document.createElement("span");
    const rect=parent.getBoundingClientRect();
    const choose=items=>items[Math.floor(Math.random()*items.length)];
    print.className="imprint";
    print.setAttribute("aria-hidden","true");
    print.style.cssText="left:"+(x-rect.left)+"px;top:"+(y-rect.top)+"px;color:"+
      choose(parent.matches("h1,.edits")?inks.slice(0,-1):inks)+";rotate:"+(Math.random()*60-30)+"deg";
    print.innerHTML='<svg viewBox="0 0 35 35"><path fill="currentColor" fill-rule="evenodd" d="'+choose(shapes)+'"/></svg>';
    parent.append(print);
    prints.push(print);
    if(prints.length>24)prints.shift().remove();
    setTimeout(()=>print.remove(),6000);

  }
  const letters=document.querySelector(".letters");
  letters.querySelectorAll("path").forEach((path,i)=>{
    path.tabIndex=0;
    path.setAttribute("role","button");
    path.setAttribute("aria-label","Stamp "+"Maple"[i]);
    path.addEventListener("keydown",e=>{
      if(!["Enter"," "].includes(e.key))return;
      e.preventDefault();
      const b=path.getBoundingClientRect();
      stamp(letters.parentElement,b.left+b.width*.22,b.top+b.height*.5);
    });
  });
  letters.removeAttribute("aria-hidden");
  let press;
  document.addEventListener("pointerdown",e=>press=[e.clientX,e.clientY]);
  document.addEventListener("click",e=>{
    if(!press || !e.detail || Math.hypot(e.clientX-press[0],e.clientY-press[1])>8)return;
    const el=e.target;
    const parent=el.closest(".letters")?.parentElement ||
      (el.matches(".opening,.chapter,.wrap,.work-heading,.cues,.playground,.split,footer,.strip") && el.closest("section.chapter,.opening,footer"));
    if(parent)stamp(parent,e.clientX,e.clientY);
  });
  const stage=document.querySelector(".playground");
  new IntersectionObserver(([entry])=>stage.classList.toggle("awake",entry.isIntersecting)).observe(stage);
})();
