"use strict";
function setupPlayback(screen) {
  const film = screen.querySelector("video");
  const paths = {
    play: '<use href="#tri"/>',
    pause: '<path d="M10 7v18M22 7v18" stroke-width="6"/>',
    audio: '<use href="#sound"/>',
    mute: '<path d="M3 12h5l6-6v20l-6-6H3ZM21 13l6 6m0-6-6 6"/>',
    full: '<path d="M5 12V5h7m8 0h7v7m0 8v7h-7m-8 0H5v-7"/>',
    exit: '<path d="M4 11h7V4m10 0v7h7m0 10h-7v7m-10 0v-7H4"/>',
    mini: '<rect x="3" y="6" width="26" height="20" rx="4"/><rect x="15" y="15" width="10" height="7" rx="1" fill="currentColor"/>'
  };
  const controls = document.createElement("div");
  controls.className="transport";
  controls.setAttribute("role","group");
  controls.setAttribute("aria-label","Video controls");
  screen.append(controls);
  function label(button,text,icon) {
    button.title=text;
    button.setAttribute("aria-label",text);
    button.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+paths[icon]+'</svg>';
  }
  function action(name,icon,fn) {
    const button=document.createElement("button");
    label(button,name,icon);
    button.addEventListener("click",fn);
    controls.append(button);
    return button;
  }
  function slider(name,max,step,fn) {
    const el=document.createElement("input");
    el.type="range";
    el.setAttribute("aria-label",name);
    el.max=max;
    el.step=step;
    el.value=0;
    el.addEventListener("input",()=>fn(el.valueAsNumber));
    controls.append(el);
    return el;
  }
  const stamp = sec => Math.floor(sec/60)+":"+String(Math.floor(sec%60)).padStart(2,"0");
  function toggle() {
    if(film.paused) film.play().catch(()=>{});
    else film.pause();
  }
  const play=action("Play","play",toggle);
  play.className="player-play";
  const elapsed=document.createElement("span");
  elapsed.className="elapsed";
  controls.append(elapsed);
  const seek=slider("Seek",1,.1,value=>{ if(film.readyState) film.currentTime=value; });
  seek.className="seek";
  const mute=action("Mute","audio",()=>{
    if(!film.volume) film.volume=1;
    film.muted=!film.muted;
  });
  const volume=slider("Volume",1,.05,value=>{film.muted=false;film.volume=value;});
  volume.className="volume";
  function level() {
    const silent=film.muted || !film.volume;
    label(mute,silent?"Unmute":"Mute",silent?"mute":"audio");
    volume.value=silent?0:film.volume;
  }
  function progress() {
    const end=Number.isFinite(film.duration)?film.duration:0;
    const at=film.currentTime || 0;
    seek.max=end||1;
    seek.disabled=!end;
    seek.value=at;
    elapsed.textContent=stamp(at)+" / "+stamp(Math.round(end));
    seek.setAttribute("aria-valuetext",elapsed.textContent);
  }
  function state() {
    if(film.paused) label(play,"Play","play");
    else label(play,"Pause","pause");
  }
  const speed=document.createElement("select");
  speed.setAttribute("aria-label","Playback speed");
  for(const rate of [.5,.75,1,1.25,1.5,2])speed.add(new Option(rate+"×",rate));
  speed.value="1";
  speed.onchange=()=>{film.playbackRate=film.defaultPlaybackRate=Number(speed.value)};
  controls.append(speed);
  if(document.pictureInPictureEnabled && film.requestPictureInPicture) {
    const pip=action("Picture in picture","mini",async()=>{
      try {
        if(document.pictureInPictureElement) await document.exitPictureInPicture();
        else await film.requestPictureInPicture();
      } catch { pip.hidden=true; }
    });
    pip.className="mini";
  }
  if(document.fullscreenEnabled || film.webkitEnterFullscreen){
    const full=action("Full screen","full",async()=>{
      if(document.fullscreenElement) return document.exitFullscreen();
      if(!document.fullscreenEnabled) return film.webkitEnterFullscreen();
      try { await screen.requestFullscreen(); }
      catch { film.controls=true; controls.hidden=true; }
    });
    document.addEventListener("fullscreenchange",()=> {
      if(document.fullscreenElement) label(full,"Exit full screen","exit");
      else label(full,"Full screen","full");
    });
  }
  for(const type of ["timeupdate","loadedmetadata","durationchange","emptied"])film.addEventListener(type,progress);
  for(const type of ["play","pause","ended","emptied"])film.addEventListener(type,state);
  film.addEventListener("volumechange",level);
  film.addEventListener("click",toggle);
  film.tabIndex=0;
  film.addEventListener("keydown",e=>{
    if([" ","Enter","k"].includes(e.key))toggle();
    else if(e.key==="m")mute.click();
    else if(["ArrowLeft","ArrowRight"].includes(e.key) && film.readyState)
      film.currentTime=Math.max(0,film.currentTime+(e.key==="ArrowLeft"?-5:5));
    else return;
    e.preventDefault();
  });
  progress();level();state();
  film.controls=false;
}
for (const screen of document.querySelectorAll(".screen")) setupPlayback(screen);
