// A slow-motion illustration. All times below are playback times, not measurements.
(() => {
  const canvas = document.getElementById('glass-scene');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W=750, H=450, dpr=2;
  const TAU=Math.PI*2, {sin,cos,abs} = Math;
  let seed=6484;
  const rand=() => ((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const between=(a,b)=>a+rand()*(b-a);
  const clamp=v=>Math.min(1,Math.max(0,v));

  function gradient(g,...colors) {
    colors.forEach((stop,i)=>{
      if(Array.isArray(stop)) g.addColorStop(...stop);
      else g.addColorStop(i/(colors.length-1),stop);
    });
    return g;
  }
  function lineFill(x1,y1,x2,y2,...colors) {
    return gradient(ctx.createLinearGradient(x1,y1,x2,y2),...colors);
  }
  function glow(x,y,r,color) {
    return gradient(ctx.createRadialGradient(x,y,0,x,y,r),color,color.slice(0,7)+'00');
  }
  function finish(fill,ink,weight) {
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(ink){ctx.lineWidth=weight;ctx.strokeStyle=ink;ctx.stroke()}
  }
  function path(points,fill,ink,weight=1) {
    ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    if(fill)ctx.closePath();
    finish(fill,ink,weight);
  }
  function oval(x,y,w,h,fill,ink,weight=1) {
    ctx.beginPath();
    ctx.ellipse(x,y,w,h,0,0,TAU);
    finish(fill,ink,weight);
  }
  function rect(x,y,w,h,fill) {ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
  function streak(x,y,w,h,colour) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(w,h);
    rect(-1,-1,2,2,glow(0,0,1,colour));
    ctx.restore();
  }

  // Bake the wood grain, slate, and light cast by a window just outside the scene.
  function room() {
    rect(0,0,W,H,lineFill(0,260,660,0,'#0b242a','#15474a','#286361','#4f8580'));
    rect(0,0,W,H,glow(510,240,350,'#49be9c59'));
    ctx.save();
    ctx.filter='blur(9px)';
    ctx.transform(1,-.11,-.93,1,0,0);
    for(const x of [555,775,995]){
      for(const y of [-115,114,343]){
        rect(x,y,190,205,lineFill(x,y,x+10,y+205,'#f2f9c28c','#caecbd3f'));
      }
    }
    ctx.restore();
    // Stone floor and baseboard.
    rect(0,277,W,28,lineFill(0,277,0,305,'#a4bd9d80',[.09,'#31625d'],[.16,'#174342'],'#07272d'));
    rect(0,305,W,145,lineFill(0,305,0,450,'#6b9991','#497e78','#254c52'));
    for (let i=-4;i<5;i++){
      const x=500+i*167;
      path([[x,305],[x+(x-478)*1.26,450]],null,'#244f5260',1.2);
    }
    for(const y of [325,366,429]) {
      path([[0,y],[W,y]],null,'#0e3b3f66');
      path([[0,y+1],[W,y+1]],null,'#c0dfca55');
    }
    path([[0,305],[169,305],[530,450],[0,450]],'#0a343bc2');
    for(const x of [238,477,716]) {
      path([[x,305],[x+198,305],[x+120,450],[x-171,450]],lineFill(x,305,x,433,'#f0fcc838','#fffac100'));
    }
    for (let i=0; i<3200; i++){
      const x=rand()*W, y=305+145*rand();
      rect(x,y,between(1,15),between(.2,.8),rand()<.5?'#cff4d91c':'#002e3621');
    }
    // The table edge at x=286 intersects the glass at y=164.
    for(const [x,y,len] of [[116,149,191],[238,214,226]]){
      streak(x,y+len,88,10,'#03181dc2');
      path([[x-24,y],[x+21,y],[x+13,y+len],[x-10,y+len]],
        lineFill(x-19,y,x+12,y+len,'#1d201f','#6a4129','#322625'));
      path([[x+19,y],[x+36,y-8],[x+20,y+len-6],[x+12,y+len]],
        lineFill(x,y,x+3,y+len,'#302520','#ad7644','#614332'));
    }
    path([[0,210],[274,210],[274,260],[0,263]],lineFill(0,210,0,267,'#221d1b','#583521','#925631'));
    path([[246,122],[326,206],[324,231],[246,148]],
      lineFill(250,121,318,229,'#d39b69','#efbf7a','#be7645'));
    path([[0,122],[246,122],[326,206],[0,206]],
      lineFill(185,130,1,204,'#f7d092','#ce9658','#ab633a'));
    ctx.save();ctx.clip();
    for(let i=0;i<440;i++){
      const x=rand()*500,y=between(120,209);
      path([[x,y],[x-85,y+rand()],[x-between(92,330),y]],null,
        rand()<.5?'#ffeead38':'#7b371317',between(.2,1.35));
    }
    path([[245,122],[500,122],[500,215],[65,215]],'#fff6bf88');
    ctx.restore();
    path([[0,206],[326,206],[324,231],[0,231]],lineFill(0,206,0,232,
      '#f8cb84',[.075,'#b6753e'],[.17,'#94502c'],[.93,'#75422b'],'#3a231b'));
    path([[245,122],[326,206],[322,206]],'#fff6d28c');
    for (let i=0;i<65;i++){
      const x=rand()*324,y=between(209,230);
      rect(x,y,-rand()*175,.8,rand()<.45?'#d6a4642b':'#41201040');
    }
    for(let i=0;i<41000;i++){
      rect(rand()*W,rand()*H,1,1,rand()<.5?'#fffff015':'#00253111');
    }
    for(let i=0;i<106;i++){
      const x=between(248,750),y=rand()*295;
      oval(x,y,.35+rand(),.35+rand(),'#fff9b45b');
    }
    rect(0,0,W,H,gradient(ctx.createRadialGradient(354,220,100,354,220,466),'#02293400','#02232d63'));
    const bg=document.createElement('canvas');
    bg.width=canvas.width;
    bg.height=canvas.height;
    bg.getContext('2d').drawImage(canvas,0,0);
    return bg;
  }

  // Resting pose -> slide -> rotate about the supporting edge -> free flight.
  const edge=286, top=164, floor=383, half=48, speed=100, slide=1.66;
  const departure=.30, tip=(half*sin(departure)+32*cos(departure))/speed;
  const release=slide+tip, spin=2*departure/tip;
  const launchY=top-half/cos(departure)+speed*tip*Math.tan(departure);
  const launchV=speed*Math.tan(departure)+32*spin/cos(departure);
  const flight=1.32, impact=release+flight, end=impact+2.44;
  const impactAngle=departure+spin*flight;
  const impactY=floor-40*sin(impactAngle)+half*cos(impactAngle);
  const gravity=2*(impactY-launchY-launchV*flight)/(flight**2);
  function pose(t){
    if(t<slide) {
      const s=Math.max(0,t-.16);
      const distance=s<.24?s*s/.48:s-.12;
      return {x:148+distance*speed,y:top-half,a:0};
    }
    const x=edge+(t-slide)*speed;
    if(t<release){
      const a=departure*((t-slide)/tip)**2;
      return {x,y:top-half/cos(a)+(x-edge)*Math.tan(a),a};
    }
    const dt=t-release;
    return {x,y:launchY+dt*(launchV+.5*gravity*dt),a:departure+dt*spin};
  }
  const hit=pose(impact);

  function tumbler(p,background) {
    const {x,y,a}=p;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(a);
    const white='#f7ffe8', aqua='#a4ffff';
    // The curved wall inverts and compresses the transmitted background.
    ctx.beginPath();
    ctx.moveTo(-40,-48);
    ctx.lineTo(-32,48);
    ctx.bezierCurveTo(-31,61,31,61,32,48);
    ctx.lineTo(40,-48);
    ctx.bezierCurveTo(39,-59,-39,-59,-40,-48);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    ctx.save();
    ctx.scale(-.69,1.08);
    ctx.rotate(-a);
    ctx.drawImage(background,-x,-y,W,H);
    ctx.restore();
    rect(-41,-59,82,120,lineFill(-35,0,35,0,'#0c3c45cd',[.04,'#8cf4edb2'],[.16,'#1a5b62c2'],
      [.32,'#63b9c084'],[.49,'#6ba59950'],[.76,'#11494996'],[.91,'#acdaceb0'],'#235959d9'));
    for(let i=0;i<12;i++){
      const lx=-40*cos(i*Math.PI/12), dx=-40*cos((i+1)*Math.PI/12);
      const b=lx*.8, r=dx*.8;
      path([[lx,-23],[dx,-23],[r,48],[b,48]],
        lineFill(lx,1,dx,1,'#fffbd62e','#b4fffd00','#17485230'));
      path([[lx,-26],[b,44]],null,'#c6f5e040',.65);
    }
    path([[-33,-48],[-23,-45],[-17,39],[-26,43]],lineFill(0,-44,0,38,'#eaffffd3','#dbfff832','#b9f8e1a1'));
    path([[16,-36],[28,-39],[21,12],[14,18]],lineFill(0,-36,0,17,'#f2ffff96','#cdfce906'));
    path([[29,-40],[35,-43],[28,39],[25,33]],'#f4ffeba2');
    path([[0,-36],[-5,-35],[-4,37],[-2,37]],'#b3faf180');
    path([[-32,35],[-2,41],[20,31],[37,35],[37,62],[-36,62]],lineFill(-20,30,-21,56,
      '#2f8788','#eafeeb','#24575c','#11323b','#bdebdc'));
    oval(0,36,31,6.6,'#1f7d7857','#d0ffddbc',1.4);
    oval(0,45,31.5,7.6,null,'#def8ccb5',1.5);
    path([[-31,41],[-24,46],[-18,51],[-27,49]],'#fff');
    path([[29,39],[24,44],[26,50],[30,46]],'#fffce6');
    ctx.restore();
    ctx.strokeStyle='#d5fff4e3';
    ctx.lineWidth=1.5;
    ctx.beginPath();
    ctx.moveTo(-40,-48);ctx.lineTo(-32,48);
    ctx.bezierCurveTo(-31,61,31,61,32,48);
    ctx.lineTo(40,-48);ctx.stroke();
    oval(0,-48,40,8.8,'#2254577d',white,2.2);
    oval(0,-47.4,37,7.2,null,'#9afff1ad',.95);
    path([[-39,-41],[-36,1]],null,white,2.1);
    path([[39,-40],[36,-8]],null,aqua,1.8);
    path([[-28,-40],[-27,-22]],null,white,2.3);
    const shine=Math.sin(a*8+1)*.5+.5;
    streak(31,-43,18+shine*7,12,'#fff8cf96');
    streak(-21,46,12,7,'#c6ffff9c');
    path([[19,-44],[43,-50]],null,'#fffcebda',1.25);
    ctx.restore();
  }

  // Break the outline into adjoining irregular triangles. Precompute the bounce
  // times so that playing, rewinding and scrubbing give exactly the same pose.
  function fracture(){
    const pieces=[];
    function piece(vertices,chip=false) {
      const cx=vertices.reduce((s,v)=>s+v[0]/3,0);
      const cy=vertices.reduce((s,v)=>s+v[1]/3,0);
      const start=hit.x+cx*cos(hit.a)-cy*sin(hit.a);
      const height=Math.max(0,floor-hit.y-cx*sin(hit.a)-cy*cos(hit.a));
      const local=vertices.map(([x,y])=>[x-cx,y-cy]);
      const runs=[];
      const boost=chip?1.3:1;
      let velocity=boost*between(-132,184)+(start-hit.x)*.6;
      let vz=between(-117,117);
      // Limit travel toward the near table leg.
      velocity=Math.max(velocity,-.61*(start-226));
      let upward=height<15?between(25,93)*boost:between(-227,-53);
      let h=height,x=start,z=0,begin=0;
      let a=hit.a,spinRate=between(-6,6);
      for (let i=0;i<6;i++) {
        const dt=(upward+Math.sqrt(upward*upward+2*gravity*h))/gravity;
        runs.push({x,h,z,velocity,vz,upward,a,spinRate,begin,dt});
        x+=velocity*dt;z+=vz*dt;a+=spinRate*dt;begin+=dt;
        h=0;upward=(gravity*dt-upward)*between(.22,.38);
        velocity*=.58;vz*=.58;spinRate*=.65;
      }
      pieces.push({local,chip,runs,tilt:between(.35,1.1),phase:rand()*TAU});
    }
    let last;
    for(let j=0;j<7;j++){
      const row=[];
      for(let i=0;i<=5;i++){
        const x=(i/5-.5)*(80-16*j/6)+(i===0||i===5?0:between(-5,5));
        const y=-48+j*16+(j===0||j===6?0:between(-5,5));
        row.push([x,y]);
        if(i&&j){
          const [a,b,c,d]=[last[i-1],last[i],row[i],row[i-1]];
          if(rand()>.5){piece([a,b,c]);piece([a,c,d])}
          else {piece([a,b,d]);piece([b,c,d])}
        }
      }
      last=row;
    }
    for(let i=0;i<74;i++){
      const x=between(24,40), y=between(-47,-31), size=between(1,7);
      piece([[x,y],[x-size,y],[x,y+size*.65]],true);
    }
    return pieces;
  }
  const pieces=fracture();
  function fragments(elapsed) {
    for(const {local,chip,runs,tilt,phase} of pieces){
      const r=runs.find(s=>s.begin+s.dt>elapsed)||runs[runs.length-1];
      const u=Math.min(r.dt,elapsed-r.begin);
      const x=r.x+r.velocity*u, ground=floor+(r.z+r.vz*u)*.24;
      const h=r.h+(r.upward-.5*gravity*u)*u;
      const a=r.a+u*r.spinRate;
      const squash=.31+.69*Math.min(1,h/14)*cos(tilt*(a-hit.a));
      const vertices=local.map(([l,m])=>[
        x+l*cos(a)-m*sin(a), ground-h+(l*sin(a)+m*cos(a))*squash
      ]);
      if(!chip)streak(x-h*.25,ground+2,15,3,'#031f3190');
      const glare=cos(a*3+phase);
      const fill=glare>.55?'#f3ffeed2':glare<-.4?'#124853ad':'#82d4c89c';
      path(vertices,fill,glare>.6?'#ffffed':'#adf6ec',chip?.7:1.1);
      if(!chip){
        path(vertices.slice(0,2),null,glare>0?'#fffce3':'#1d4953',1.35);
        if(glare>.9)streak(x,ground-h,12,6,'#fff8cba8');
      }
    }
    if(elapsed<.18) {
      ctx.save();
      ctx.globalAlpha=1-elapsed/.18;
      streak(hit.x+24,floor,78,27,'#fffdd87c');
      ctx.restore();
    }
  }

  function schematic(t,p){
    rect(0,0,W,H,lineFill(0,0,W,H,'#0b3136','#174f4f'));
    for(let x=15;x<W;x+=36)rect(x,0,1,H,'#adf5d611');
    for(let y=23;y<H;y+=36)rect(0,y,W,1,'#adf5d611');
    rect(0,top,edge,floor-top,'#1e5050');
    path([[0,top],[edge,top],[edge,floor]],null,'#bbdfd2',2.5);
    path([[0,floor],[W,floor]],null,'#bbdfd2',2.5);
    const gold='#f0c67f';
    const trail=[];
    for(let step=0;step<Math.min(t,impact);step+=.1) {
      const {x,y}=pose(step);
      trail.push([x,y]);
    }
    ctx.save();
    ctx.setLineDash([6,6]);
    path(trail,null,gold,2);
    ctx.restore();
    if(t<impact){
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);
      path([[-40,-48],[40,-48],[32,48],[-32,48]],'#ffe4a729',gold,3);
      oval(0,0,6,6,gold);
      ctx.restore();
    } else {
      // Keep the fact of breakage and omit every individual shard's path.
      const spread=1-(1-clamp((t-impact)/1.35))**3;
      for(let i=-3;i<=3;i++){
        const x=hit.x+16+i*(6+spread*25);
        const y=floor-1-(1-spread)*(36+(i%2)*8);
        const size=9+4*cos(i*5);
        path([[x-size,y],[x+size,y],[x+6*sin(i*3),y-size*1.5]],gold);
      }
    }
    ctx.fillStyle=gold;
    ctx.font='500 23px "DM Sans", sans-serif';
    ctx.fillText(t<impact?'Intact':'Broken',37,224);
    ctx.fillStyle='#d3eade';
    ctx.font='400 22px "DM Sans", sans-serif';
    ctx.fillText(t<release?'On the table':t<impact?'In free fall':t<impact+1.35?'Scattering':'On the floor',37,259);
  }
  ctx.scale(dpr,dpr);
  ctx.lineJoin='round';
  const background=room();
  const controls=document.createElement('div');
  controls.className='glass-controls';
  controls.innerHTML=`
    <button type="button" class="glass-play">Play</button>
    <input type="range" class="glass-seek" min="0" max="1000" step="1" value="0" aria-label="Scrub through the falling glass animation">
    <span class="glass-phase" aria-live="polite"></span>
    <div class="glass-views" role="group" aria-label="Glass illustration view">
      <button type="button" aria-pressed="true">Scene</button>
      <button type="button" aria-pressed="false">State</button>
    </div>`;
  canvas.after(controls);
  const play=controls.querySelector('.glass-play');
  const seek=controls.querySelector('.glass-seek');
  const phase=controls.querySelector('.glass-phase');
  const views=controls.querySelectorAll('.glass-views button');
  let time=0, diagram=false;
  function draw(){
    const t=time;
    const p=pose(Math.min(t,impact));
    if(diagram)schematic(t,p);
    else{
      ctx.drawImage(background,0,0,W,H);
      if(t<impact){
        const support=clamp((release-t)*3.5);
        ctx.save();
        ctx.globalAlpha=support;
        streak(p.x-40,top+1,104,15,'#392516c2');
        streak(p.x-17,top,44,9,'#041b28ac');
        streak(p.x-26,top+1,24,5,'#fffcd8cc');
        ctx.restore();
        const altitude=floor-p.y;
        ctx.save();
        ctx.globalAlpha=clamp((t-slide)*2);
        streak(p.x-altitude*.24,floor,29+altitude*.21,7+altitude*.026,'#082328a6');
        ctx.restore();
        tumbler(p,background);
      } else fragments(t-impact);
    }
    const label=t<.16?'At rest':t<slide?'Sliding':t<release?'Tipping':t<impact?'Falling':t<impact+.23?'Impact':'Broken';
    if(phase.textContent!==label)phase.textContent=label;
    seek.value=Math.round(1000*t/end);
    seek.setAttribute('aria-valuetext',label+', '+Math.round(100*t/end)+' percent');
  }

  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let requested=!reduced.matches, visible=false, frame=0, lastTime;
  function tick(now){
    if(lastTime!==undefined) time=Math.min(end,time+(now-lastTime)/1000);
    lastTime=now;
    draw();
    if(time===end){requested=false;sync()}
    else frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    lastTime=undefined;
    play.textContent=requested?'Pause':time===end?'Replay':'Play';
    if(requested&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  play.addEventListener('click',()=>{
    if(time===end)time=0;
    requested=!requested;
    sync();
  });
  seek.addEventListener('input',()=>{
    requested=false;
    time=Number(seek.value)/1000*end;
    sync();draw();
  });
  views.forEach((button,i)=>button.addEventListener('click',()=>{
    diagram=i===1;
    views.forEach(b=>b.setAttribute('aria-pressed',String(button===b)));
    draw();
  }));
  reduced.addEventListener('change',()=>{if(reduced.matches){requested=false;sync()}});
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.42;
    sync();
  },{threshold:[0,.42]}).observe(canvas);
  draw();sync();
})();
