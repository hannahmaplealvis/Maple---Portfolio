"use strict";
// A small fixed-step circle simulation, confined to the space under the links.
(() => {
  const stage = document.querySelector(".playground");
  const cast = Array.from(stage.children,node => ({node,x:0,y:0,vx:0,vy:0,angle:0,spin:0}));
  const gravity = 1740;
  const dt = 1/120;
  const clamp = (n,min,max) => Math.max(min,Math.min(n,max));
  let width, height, r, visible, raf, last, still, started = false;
  function draw() {
    for (const body of cast) {
      const {node,x,y,angle} = body;
      node.style.transform = `translate3d(${x-r}px,${y-r}px,0) rotate(${angle}deg)`;
    }
  }
  function arrange() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    r = Math.min(cast[0].node.offsetWidth/2,width/(2*cast.length+.35));
    stage.classList.add("live");
    cast.forEach((b,i) => {
      b.node.style.width = 2*r + "px";
      b.x = (i+.5)*width/cast.length;
      b.y = started || Maple.reduce.matches ? height-r : -r*(1+i*.64);
      b.angle = i%2 ? 8 : -8;
      b.spin = started ? 0 : (i%2 ? 95 : -95);
      b.vy = b.vx = 0;
    });
    draw();
    wake();
  }
  function walls(b) {
    if (b.x < r || b.x > width-r) {
      b.x = clamp(b.x,r,width-r);
      b.vx *= -.57;
    }
    if (b.y >= height-r) {
      b.y = height-r;
      b.vy = b.vy > 65 ? -b.vy*.49 : 0;
      b.vx *= .87;
      b.spin *= .73;
    }
  }
  function collide(a,b) {
    const dx=b.x-a.x, dy=b.y-a.y;
    const d=Math.hypot(dx,dy);
    if (d >= 2*r || !d || (a.drag && b.drag)) return;
    const nx=dx/d, ny=dy/d;
    const force=Math.max(0,(a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*1.45;
    const shift=2*r-d;
    const share=a.drag || b.drag ? 1 : .5;
    for (const [body,direction] of [[a,-1],[b,1]]) {
      if (body.drag) continue;
      const ratio=direction*share;
      body.x+=nx*shift*ratio;
      body.y+=ny*shift*ratio;
      body.vx+=nx*force*ratio;
      body.vy+=ny*force*ratio;
      body.spin+=ny*force*ratio*.22;
      walls(body);
    }
  }
  function step() {
    for (const b of cast) {
      if (b.drag) continue;
      b.vy+=gravity*dt;
      b.x+=b.vx*dt;
      b.y+=b.vy*dt;
      b.spin+=(-b.angle*14-b.spin*2.1)*dt;
      b.angle+=b.spin*dt;
      walls(b);
    }
    for (let i=0;i<cast.length;i++) {
      for (let j=i+1;j<cast.length;j++) collide(cast[i],cast[j]);
    }
  }
  function tick(now) {
    raf = null;
    if (!visible || Maple.reduce.matches) return;
    const count = clamp(Math.round((now-last)/(1000*dt)),1,6);
    last=now;
    for (let i=0;i<count;i++) step();
    draw();
    const active=cast.some(b=>b.drag || Math.abs(b.vx)+Math.abs(b.vy)+Math.abs(b.spin)>3);
    still = active ? 0 : still+1;
    if (still < 8) raf=requestAnimationFrame(tick);
  }
  function wake() {
    if (!visible || Maple.reduce.matches || raf) return;
    last=performance.now();
    still=0;
    raf=requestAnimationFrame(tick);
  }
  function toss(b) {
    if (Maple.reduce.matches) {
      b.node.classList.toggle("alternate");
      return;
    }
    b.vy=-Math.sqrt(2*gravity*Math.max(40,b.y-r)*.94);
    b.vx=(b.x>width/2?-1:1)*Math.min(310,width*.46);
    b.spin=b.vx*1.85;
    wake();
  }
  for (const b of cast) {
    const node=b.node;
    node.addEventListener("click",e=>{if(!e.detail || !b.moved)toss(b);});
    node.addEventListener("pointerdown",e=>{
      b.moved=false;
      if (Maple.reduce.matches || e.button!==0) return;
      node.setPointerCapture(e.pointerId);
      b.drag={id:e.pointerId,x:e.clientX,y:e.clientY,at:e.timeStamp};
      b.vx=b.vy=0;
    });
    node.addEventListener("pointermove",e=>{
      const start=b.drag;
      if (!start || start.id!==e.pointerId) return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;
      if (!b.moved && Math.hypot(dx,dy)<4) return;
      b.moved=true;
      const rate=1000/Math.max(16,e.timeStamp-start.at);
      b.x=clamp(b.x+dx,r,width-r);
      b.y=clamp(b.y+dy,r,height-r);
      b.vx=clamp(dx*rate,-540,540);
      b.vy=clamp(dy*rate,-600,600);
      b.angle=b.vx*.045;
      b.drag={id:e.pointerId,x:e.clientX,y:e.clientY,at:e.timeStamp};
      wake();
    });
    node.addEventListener("lostpointercapture",e=>{
      if (!b.drag) return;
      if (e.timeStamp-b.drag.at>90) b.vx=b.vy=0;
      b.drag=null;
      wake();
    });
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (visible) {
      if (!started) arrange();
      started=true;
      wake();
    }
  },{threshold:.12}).observe(stage);
  function resize() {
    for (const b of cast) b.node.style.width="";
    arrange();
  }
  new ResizeObserver(resize).observe(stage);
  Maple.reduce.addEventListener("change",resize);
})();
