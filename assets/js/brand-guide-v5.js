(() => {
  const root=document.documentElement;
  const motion=document.querySelector('#motion-toggle');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let manuallyPaused=false;
  const syncMotion=()=>{
    const paused=manuallyPaused||reduced.matches;
    root.classList.toggle('motion-paused',paused);
    motion.setAttribute('aria-pressed',String(paused));
    motion.textContent=paused?'Resume motion':'Pause motion';
    motion.disabled=reduced.matches;
  };
  motion.addEventListener('click',()=>{manuallyPaused=!manuallyPaused;syncMotion()});
  reduced.addEventListener('change',syncMotion);syncMotion();
  const links=[...document.querySelectorAll('.chapter-rail nav a')];
  const pages=[...document.querySelectorAll('.brand-page')];
  let ticking=false;
  const updateLocation=()=>{
    ticking=false;
    const current=[...pages].reverse().find(page=>page.getBoundingClientRect().top<190)||pages[0];
    links.forEach(link=>{if(link.hash==='#'+current.id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
  };
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(updateLocation)}},{passive:true});updateLocation();
  const fitArt=()=>document.querySelectorAll('.art-viewport').forEach(viewport=>{
    const art=viewport.querySelector('.marketing-art');
    if(!art)return;
    const scale=Math.min(viewport.clientWidth/art.offsetWidth,viewport.clientHeight/art.offsetHeight);
    art.style.transform=`translate(${(viewport.clientWidth-art.offsetWidth*scale)/2}px,${(viewport.clientHeight-art.offsetHeight*scale)/2}px) scale(${scale})`;
  });
  const observer=new ResizeObserver(fitArt);document.querySelectorAll('.art-viewport').forEach(viewport=>observer.observe(viewport));
  addEventListener('beforeprint',fitArt);addEventListener('afterprint',fitArt);document.fonts.ready.then(fitArt);fitArt();
  const typeInput=document.querySelector('#type-test');
  typeInput.addEventListener('input',()=>{document.querySelector('#type-output').textContent=typeInput.value||'We are a creative production company.'});
  const toast=document.querySelector('.copy-toast');let toastTimer;
  document.querySelectorAll('[data-copy]').forEach(button=>button.addEventListener('click',async()=>{
    try{
      await navigator.clipboard.writeText(button.dataset.copy);
      toast.textContent=`Copied ${button.dataset.copy}`;
    }catch{
      toast.textContent=`Hex: ${button.dataset.copy}`;
    }
    clearTimeout(toastTimer);toast.classList.add('visible');toastTimer=setTimeout(()=>toast.classList.remove('visible'),2200);
  }));
})();
