(() => {
  const probability = document.querySelector('#probability');
  function updateForecast() {
    const p = probability.valueAsNumber / 100;
    // B sits over an opaque A. Its opacity determines the weight of B.
    document.querySelector('#shard-blend').setAttribute('opacity', (1 - p).toFixed(2));
    document.querySelector('#probability-out').value = probability.value + '%';
    document.querySelector('#brightness').textContent = p.toFixed(2);
  }
  probability.addEventListener('input', updateForecast);
  document.querySelector('#equiprobable').addEventListener('click', () => {
    probability.value = probability.defaultValue;
    updateForecast();
  });
  document.querySelector('.prediction-control').hidden = false;
  updateForecast();

  const split = document.querySelector('#split');
  const panorama = document.querySelector('.ridge-images');
  function rotate() {
    const yaw = split.valueAsNumber;
    const offset = -yaw / 360;
    panorama.style.backgroundPositionX = panorama.clientWidth * offset + 'px';
    // The sun lies at x = 768 in a 1280-pixel equirectangular photograph.
    panorama.firstElementChild.style.left = ((0.6 + offset) % 1) * 100 + '%';
    document.querySelector('#yaw').value = yaw + '°';
  }
  split.addEventListener('input',rotate);
  new ResizeObserver(rotate).observe(panorama);
  rotate();
  const slider = document.querySelector('#shift-c');
  const pair = document.querySelector('#shift-pair');
  const value = document.querySelector('#shift-value');
  const samples = document.querySelector('#shift-input');
  const share = document.querySelector('#shift-share');

  // The two points are c ± 1, so the centered energy stays equal to 2.
  function updateExample() {
    const c = slider.valueAsNumber;
    pair.setAttribute('transform', 'translate(' + 32 * c + ' 0)');
    value.value = c.toFixed(1);
    samples.textContent = (c - 1).toFixed(1) + ', ' + (c + 1).toFixed(1);
    share.textContent = (100 / (1 + c * c)).toFixed(2) + '%';
  }
  slider.addEventListener('input', updateExample);
  document.querySelector('.shift-controls').hidden = false;
  updateExample();

  const links = Array.from(document.querySelectorAll('.notes-rail ol a'));
  const sections = links.map(link => document.querySelector(link.hash));
  let active = -1;
  function markChapter() {
    let current = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= innerHeight * 0.3) current = index;
    });
    if (active === current) return;
    if (active >= 0) links[active].removeAttribute('aria-current');
    links[current].setAttribute('aria-current', 'location');
    active = current;
  }
  window.addEventListener('scroll', markChapter, { passive: true });
  window.addEventListener('resize', markChapter);
  window.addEventListener('pageshow', () => {
    markChapter();
    updateForecast();
    updateExample();
  });
  markChapter();
})();
