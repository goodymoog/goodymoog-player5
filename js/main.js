import { TRACKS } from './tracks.js';
import { createGames } from './games.js';

const byId = id => document.getElementById(id);
const audio = byId('audio');
const selections = new Map();
let view = 'main-menu';
let playing = -1;
const parent = { snake:'extras', breakout:'extras' };
const games = createGames();
const menuItems = () => [...byId(view).querySelectorAll('.menu-item')];
const selected = () => selections.get(view) ?? 0;
function choose(index, scroll = true) {
  const items = menuItems();
  if (!items.length) return;
  index = (index + items.length) % items.length;
  selections.set(view,index);
  items.forEach((item,i) => item.classList.toggle('selected', i === index));
  if (scroll) items[index].scrollIntoView({block:'nearest', inline:'nearest'});
}
function show(id) {
  if (!byId(id) || view === id) return;
  games.leave();
  byId(view).classList.remove('active');
  view = id;
  byId(view).classList.add('active');
  byId('title').textContent = byId(view).dataset.title;
  choose(selected(), false);
  games.enter(view);
}
function back() { show(parent[view] || 'main-menu'); }
function activate() { menuItems()[selected()]?.querySelector('a,button')?.click(); }
function move(delta) {
  if (games.active) { games.move(delta); return; }
  choose(selected() + delta);
}
function playTrack(i) {
  if (!TRACKS[i]) return;
  if (playing !== i) { playing = i; audio.src = TRACKS[i].file; }
  byId('track-now').textContent = TRACKS[i].title;
  audio.play().catch(() => { byId('track-now').textContent = 'Unable to play demo'; });
}
function toggleAudio() {
  if (games.active) { if(view!=='snake')games.toggle(); return; }
  if (playing < 0) { show('now-playing-1'); playTrack(selected()); }
  else if (audio.paused) playTrack(playing);
  else audio.pause();
}
const tracks = byId('track-list');
TRACKS.forEach((track,i) => {
  const li = document.createElement('li'); li.className = 'menu-item';
  const button = document.createElement('button'); button.type = 'button'; button.dataset.track = i;
  button.textContent = track.title;
  const arrow = document.createElement('span'); arrow.className = 'chevron'; arrow.textContent = '›';
  li.append(button,arrow); tracks.append(li);
});
// Every row works with mouse, touch, or keyboard; anchors retain native link behavior.
document.querySelector('.screen-content').addEventListener('click',e => {
  const row = e.target.closest('.menu-item');
  if (!row || !byId(view).contains(row)) return;
  choose(menuItems().indexOf(row),false);
  const control = row.querySelector('a,button');
  if (!e.target.closest('a,button')) { control?.click(); return; }
  if (control?.dataset.view) show(control.dataset.view);
  else if (control?.dataset.track !== undefined) playTrack(Number(control.dataset.track));
});
const seek = byId('demo-seek');
let scrubbing = false;
function progress() {
  const valid = Number.isFinite(audio.duration) && audio.duration > 0;
  seek.disabled = !valid;
  if (!scrubbing) seek.value = valid ? 100 * audio.currentTime / audio.duration : 0;
}
for (const event of ['timeupdate','loadedmetadata','durationchange','emptied','seeked']) audio.addEventListener(event,progress);
function scrub() {
  if (seek.disabled || !Number.isFinite(audio.duration)) return;
  audio.currentTime = audio.duration * Number(seek.value) / 100;
}
seek.addEventListener('pointerdown', () => { scrubbing = true; });
seek.addEventListener('input', scrub);
seek.addEventListener('change', () => { scrub(); scrubbing = false; });
window.addEventListener('pointerup', () => { if (scrubbing) { scrub(); scrubbing = false; } });
window.addEventListener('pointercancel', () => { scrubbing = false; progress(); });
audio.addEventListener('ended',() => {
  if (playing + 1 < TRACKS.length) { const next = playing+1; if (view === 'now-playing-1') choose(next); playTrack(next); }
});
const wheel = document.querySelector('.clickwheel');
let pressTimer;
function press(name) {
  wheel.classList.remove('press-menu','press-play','press-rw','press-fw');
  wheel.classList.add('press-'+name);
  clearTimeout(pressTimer); pressTimer=setTimeout(()=>wheel.classList.remove('press-'+name),120);
}
for (const [name,action] of Object.entries({menu:back,rw:()=>move(-1),fw:()=>move(1),play:toggleAudio})) {
  for (const el of document.querySelectorAll(`.btn-label.${name}, .hit-${name}`)) {
    el.addEventListener('pointerdown',()=>press(name));
    el.addEventListener('click',()=>{press(name);action();});
  }
}
document.querySelector('.center-btn').addEventListener('click',()=>view==='snake' ? undefined : games.active ? games.toggle() : activate());
wheel.addEventListener('wheel',e=>{if(!games.active){e.preventDefault();move(e.deltaY > 0 ? 1:-1);}}, {passive:false});
document.addEventListener('keydown',e=>{
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select,[contenteditable=true]')) return;
  if (view === 'snake' && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) { e.preventDefault(); if(!e.repeat)games.key(e.key); return; }
  if (view === 'snake' && ['Enter',' ','p'].includes(e.key)) {
    if (['Enter',' '].includes(e.key) && e.target.closest('#snake [data-action=toggle]')) return;
    e.preventDefault(); return;
  }
  if (['Enter',' '].includes(e.key) && e.target.closest('a,button')) return;
  let action;
  if (games.active && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) action=()=>games.key(e.key);
  else if (['ArrowDown','ArrowRight'].includes(e.key)) action=()=>move(1);
  else if (['ArrowUp','ArrowLeft'].includes(e.key)) action=()=>move(-1);
  else if (e.key === 'Enter') action=()=>view==='snake' ? undefined : games.active ? games.toggle() : activate();
  else if (['Escape','m','Backspace'].includes(e.key)) action=back;
  else if ([' ','p'].includes(e.key)) action=toggleAudio;
  if(action){e.preventDefault();action();}
});
choose(0,false);
