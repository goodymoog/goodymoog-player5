// Two self-contained games; simulation runs only while its screen is visible.
export function createGames() {
  let active = null, running = false, frame = 0, last = 0, elapsed = 0, state;
  const W=240,H=112;
  const panels = {};
  for (const id of ['snake','breakout']) {
    const panel = document.getElementById(id);
    const snake = id === 'snake';
    panel.innerHTML = `<div class="game-info"><span class="game-status">Ready</span><span class="game-score">Score: 0</span></div><canvas width="${W}" height="${H}" aria-label="${snake?'Snake':'Brick Breaker'} game area"></canvas><div class="game-controls"><button type="button" data-action="toggle">Start</button></div>`;
    const canvas=panel.querySelector('canvas');
    panels[id]={canvas, ctx:canvas.getContext('2d'), status:panel.querySelector('.game-status'), score:panel.querySelector('.game-score'), toggle:panel.querySelector('[data-action=toggle]')};
    panel.querySelector('[data-action=toggle]').onclick=()=>toggle();
    if (snake) { panel.tabIndex = -1; continue; }
    let start=null;
    canvas.addEventListener('pointerdown',e=>{start=true;canvas.setPointerCapture(e.pointerId);paddle(e);});
    canvas.addEventListener('pointermove',e=>{if(start)paddle(e);});
    canvas.addEventListener('pointercancel',()=>{start=null;});
    canvas.addEventListener('pointerup',()=>{start=null;});
    function paddle(e){if(active!==id||!state)return;const r=canvas.getBoundingClientRect();const scale=Math.min(r.width/W,r.height/H);const left=r.left+(r.width-W*scale)/2;state.paddle=Math.max(0,Math.min(W-44,(e.clientX-left)/scale-22));draw();}
  }
  function food(){const empty=[];for(let y=0;y<14;y++)for(let x=0;x<30;x++)if(!state.body.some(p=>p.x===x&&p.y===y))empty.push({x,y});return empty.length?empty[Math.floor(Math.random()*empty.length)]:null;}
  function reset(){
    if(active==='snake'){state={body:[{x:12,y:7},{x:11,y:7},{x:10,y:7}],dir:0,queued:0,score:0,over:false};state.food=food();}
    else {state={paddle:98,x:120,y:88,vx:78,vy:-95,score:0,over:false,bricks:Array.from({length:24},(_,i)=>({x:6+(i%8)*29,y:6+Math.floor(i/8)*10,on:true}))};}
    elapsed=0;last=0;panels[active].status.textContent='Ready';if(panels[active].toggle)panels[active].toggle.textContent='Start';draw();
  }
  function enter(id){if(!panels[id])return;active=id;reset();if(id==='snake')document.getElementById(id).focus({preventScroll:true});}
  function leave(){running=false;cancelAnimationFrame(frame);active=null;}
  function stop(message,over=false){running=false;cancelAnimationFrame(frame);state.over=over;panels[active].status.textContent=message;if(panels[active].toggle)panels[active].toggle.textContent=over?'Restart':'Resume';draw();}
  function toggle(){if(!active)return;if(running){stop('Paused');return;}if(state.over)reset();running=true;last=0;panels[active].status.textContent='Playing';if(panels[active].toggle)panels[active].toggle.textContent='Pause';frame=requestAnimationFrame(tick);}
  function move(d){if(!active)return;if(active==='snake')return;else{state.paddle=Math.max(0,Math.min(W-44,state.paddle+d*21));}draw();}
  function key(k){if(!active)return;if(active==='snake'){const next=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(k);if(next<0)return;if(!running){if(state.over)reset();if((next+2)%4===state.dir){state.body=[{x:12,y:7},{x:13,y:7},{x:14,y:7}];state.dir=next;state.food=food();}state.queued=next;toggle();}else if((next+2)%4!==state.dir)state.queued=next;}else if(k==='ArrowLeft'||k==='ArrowRight')move(k==='ArrowLeft'?-1:1);}
  function tick(t){if(!active||!running)return;const dt=last?Math.min((t-last)/1000,.035):0;last=t;
    if(active==='snake'){elapsed+=dt;if(elapsed>=.13){elapsed-=.13;state.dir=state.queued;const dx=[1,0,-1,0],dy=[0,1,0,-1];const head={x:state.body[0].x+dx[state.dir],y:state.body[0].y+dy[state.dir]};const eat=state.food&&head.x===state.food.x&&head.y===state.food.y;const collision=(eat?state.body:state.body.slice(0,-1)).some(p=>p.x===head.x&&p.y===head.y);if(head.x<0||head.x>=30||head.y<0||head.y>=14||collision){stop('Game over',true);return;}state.body.unshift(head);if(eat){state.score++;state.food=food();if(!state.food){stop('You win',true);return;}}else state.body.pop();}}
    else {const s=state;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.x<3||s.x>W-3){s.x=Math.max(3,Math.min(W-3,s.x));s.vx*=-1;}if(s.y<3){s.y=3;s.vy=Math.abs(s.vy);}if(s.vy>0&&s.y>=101&&s.y<=109&&s.x>=s.paddle-3&&s.x<=s.paddle+47){s.y=100;s.vy=-Math.abs(s.vy);s.vx=140*(s.x-s.paddle-22)/22;}for(const b of s.bricks){if(b.on&&s.x+3>=b.x&&s.x-3<=b.x+25&&s.y+3>=b.y&&s.y-3<=b.y+7){b.on=false;s.vy*=-1;s.score++;break;}}if(s.y>H+3){stop('Game over',true);return;}if(s.bricks.every(b=>!b.on)){stop('You win',true);return;}}
    draw();frame=requestAnimationFrame(tick);
  }
  function draw(){if(!active)return;const p=panels[active],c=p.ctx;if(!c)return;c.fillStyle='#dce5ec';c.fillRect(0,0,W,H);c.fillStyle='#344d5c';if(active==='snake'){for(const b of state.body)c.fillRect(b.x*8+1,b.y*8+1,7,7);if(state.food){c.fillStyle='#007aff';c.fillRect(state.food.x*8+1,state.food.y*8+1,6,6);}}else{for(const b of state.bricks)if(b.on){c.fillStyle='#7299b4';c.fillRect(b.x,b.y,25,7);}c.fillStyle='#344d5c';c.fillRect(state.paddle,105,44,5);c.beginPath();c.arc(state.x,state.y,3,0,Math.PI*2);c.fill();}p.score.textContent='Score: '+state.score;}
  return {get active(){return !!active;},enter,leave,move,key,toggle};
}
