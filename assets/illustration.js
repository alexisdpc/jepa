// A schematic surface, independent of any network weights or training data.
(() => {
  const diagram = document.querySelector('#diagram');
  const streams = document.querySelector('#streams');
  const field = document.querySelector('#field');
  const signals = document.querySelector('#signals');
  const svg = (parent, name, attrs) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    parent.append(el);
    return el;
  };
  function point(u,v) {
    const bump = (x,y,w,d) => Math.exp(-((u-x)**2/w + (v-y)**2/d));
    const z = 142*bump(.17,-.34,.19,.21) + 84*bump(-.56,.45,.19,.17)
      + 60*bump(.84,.52,.12,.23) - 37*bump(.2,.65,.18,.14)
      + 14*Math.sin(u*3+v*2) * Math.cos(v*3.5-u);
    return [438 + u*112 + v*42, 232 + v*77 - u*33 - z, z];
  }
  const xy = ([x,y]) => x.toFixed(1)+','+y.toFixed(1);
  const stroke = (g,d,color,opacity,width) => svg(g,'path',{d,fill:'none',stroke:color,opacity,'stroke-width':width});
  const gold = '#ffcf7a';
  const blue = '#85ebdc';
  // Smoothly route light from the context plane to the feature surface.
  const paths = [];
  for (let i=0; i<23; i++) {
    const t = i/22;
    const a = [244,98+t*227];
    const b = point(-.74 + .88*t, -.95+1.45*t);
    const d = 'M'+xy(a)+' C'+xy([305,a[1]+15])+' '+xy([291,b[1]-40])+' '+xy(b);
    stroke(streams,d,blue,.24,.85);
    if(i%3===0) paths.push([d,blue]);
  }
  // Draw rows back to front. Filled strips hide the back of the mesh at the ridges.
  const rows=66,cols=70;
  let last;
  for (let i=0;i<=rows;i++){
    const v=i*2/rows-1;
    const row=Array.from({length:cols+1},(_,j)=>point(j*2/cols-1,v));
    const line='M'+row.map(xy).join('L');
    if(last){
      svg(field,'path',{d:line+'L'+last.slice().reverse().map(xy).join('L')+'Z',fill:'#0d3b3d','fill-opacity':.86});
      const cross = row.map((p,j)=> j%2 ? '' : 'M'+xy(last[j])+'L'+xy(p)).join('');
      stroke(field,cross,blue,.31,.64);
    }
    stroke(field,line,blue,i%6===0?.76:.46,i%6===0?.85:.53);
    row.forEach(([x,y,z],j)=>{
      if(i%2||j%2) return;
      const lit=z>89 || (v>.29 && z>58);
      svg(field,'circle',{cx:x.toFixed(1),cy:y.toFixed(1),r:lit?1.24:.93,fill:lit?gold:'#b1fff0',opacity:lit?.98:.81});
    });
    last=row;
  }
  for(const [from,to,bend] of [[[214,154],point(.14,-.28),-18],[[126,242],point(-.56,.44),70]]) {
    const d='M'+xy(from)+' C'+xy([from[0]+96,from[1]+bend])+' '+xy([to[0]-125,to[1]+bend])+' '+xy(to);
    const path=stroke(signals,d,gold,.93,1.55);
    path.setAttribute('stroke-dasharray','4 4');
    paths.push([d,gold]);
    for(const [cx,cy] of [from,to]){
      svg(signals,'circle',{cx,cy,r:8,fill:gold,'fill-opacity':.15,stroke:gold,'stroke-width':.9});
      svg(signals,'circle',{cx,cy,r:3,fill:'#ffdc94'});
    }
  }
  paths.forEach(([path,fill],i)=>{
    const duration = 3.8 + i%4*.45;
    const dot=svg(signals,'g',{fill});
    svg(dot,'circle',{r:6,opacity:.18});
    svg(dot,'circle',{r:2.5});
    svg(dot,'animateMotion',{path,dur:duration+'s',begin:(-(i*.73)%duration)+'s',repeatCount:'indefinite'});
  });
  const control=document.querySelector('.motion');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  let visible = true;
  function update(){
    if (paused || !visible || document.hidden) diagram.pauseAnimations();
    else diagram.unpauseAnimations();
    control.classList.toggle('paused',paused);
    const label = paused ? 'Play motion' : 'Pause motion';
    control.lastElementChild.textContent=label;
    control.setAttribute('aria-label',label);
  }
  control.addEventListener('click',()=>{paused=!paused;update()});
  reduced.addEventListener('change',()=>{paused=reduced.matches;update()});
  document.addEventListener('visibilitychange',update);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(diagram);
  update();
})();
