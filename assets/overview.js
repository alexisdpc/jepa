(() => {
  function bindChoices(selector, select) {
    const buttons = document.querySelectorAll(selector);
    for (const button of buttons) button.addEventListener('click', () => {
      for (const other of buttons) other.setAttribute('aria-pressed',String(other===button));
      select(button.dataset);
    });
  }
  const captions = {
    semantic:'The chair stands out in turquoise. Each color marks a category of object or surface.',
    depth:'The foreground chair is yellow-green. The doorway behind it is purple. Color here represents distance from the viewer.',
    normal:'The floor is green, and the walls change color as they turn. Each color encodes the direction a surface faces.'
  };
  bindChoices('[data-view]', ({view}) => {
    const image=document.getElementById('library-output');
    image.src='assets/diagrams/library-'+view+'.svg';
    image.alt=captions[view];
    document.getElementById('library-caption').textContent=captions[view];
  });

  // Contraction about the origin scales all pairwise distances linearly.
  const cloud = document.querySelector('#cloud');
  const colors=['#28796f','#bf7935','#536499'];
  const points=[];
  for (const [group,[x,y]] of [[-161,32],[30,-77],[139,50]].entries()) {
    for(let n=0;n<32;n++) {
      const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
      const angle=n*2.39996+group, radius=Math.sqrt(n)*9*(1+.2*Math.sin(n*7.53));
      dot.setAttribute('fill',colors[group]);
      dot.setAttribute('r',4.1);
      dot.setAttribute('opacity',.83);
      cloud.append(dot);
      points.push([dot, x+radius*1.35*Math.cos(angle), y+radius*.73*Math.sin(angle)]);
    }
  }
  const slider=document.getElementById('amount');
  const demo=document.getElementById('collapse-demo');
  const percent=n=>Number(n.toFixed(2))+'%';
  function updateCloud(){
    const width=100-slider.valueAsNumber;
    for (const [dot,x,y] of points) {
      dot.setAttribute('cx',260+x*width/100);
      dot.setAttribute('cy',123+y*width/100);
    }
    document.getElementById('amount-out').value=percent(slider.valueAsNumber);
    document.getElementById('distance').value=percent(width);
    document.getElementById('error').value=percent(width*width/100);
    demo.textContent=width?'Show full collapse →':'Restore separation →';
  }
  slider.addEventListener('input',updateCloud);
  demo.addEventListener('click',()=>{slider.value=slider.value==='100'?0:100;updateCloud()});
  updateCloud();

  // SADL/RESULTS.md multi-task means and changes in successes for seeds 3072–3074.
  const tasks=[
    ['PushT','Push the T into place.',[85.67,88.11,64.67],[8,7,7]],
    ['Cube','Move the cube to its goal.',[100,99.56,59.56],[0,-2,-2]],
    ['Reacher','Rotate the arm to reach the target.',[93.44,93.11,46.67],[-2,-6,5]],
    ['TwoRoom','Navigate through the doorway.',[100,99.78,94.44],[-2,0,0]]
  ];
  const taskDescriptions=[
    ['A tilted T-shaped block sits above and left of its dashed outline.', 'The T-shaped block fits the target outline.'],
    ['A gripper holds a cube just above the table.', 'The arm has moved the cube to the marked spot on the right.'],
    ['A two-link arm points to the right of its target.', 'The tip of the arm reaches the target.'],
    ['A gold marker lies in the left room.', 'The marker has passed through the doorway into the right room.']
  ];
  bindChoices('[data-task]',({task})=>{
    const [name,title,scores,deltas]=tasks[task];
    const path='assets/diagrams/'+name.toLowerCase()+'-';
    const obs=document.getElementById('obs'), goal=document.getElementById('goal');
    obs.src=path+'observation.svg';
    obs.alt=taskDescriptions[task][0];
    goal.src=path+(name==='Cube'?'target':'goal')+'.svg';
    goal.alt=taskDescriptions[task][1];
    document.getElementById('task-title').textContent=title;
    document.querySelectorAll('.task-deltas strong').forEach((count,i)=>{
      const delta=deltas[i];
      count.textContent=delta>0 ? '+'+delta : String(delta).replace('-', '−');
    });
    document.querySelectorAll('.metric').forEach((row,i)=>{
      row.querySelector('strong').textContent=scores[i].toFixed(2)+'%';
      row.querySelector('.track span').style.width=scores[i]+'%';
    });
  });
})();
