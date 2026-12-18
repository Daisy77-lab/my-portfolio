(() => {
  'use strict';
  const root=document.querySelector('.case-deep');
  if(!root)return;
  const disclosures=[...root.querySelectorAll('details[id]')];
  const disclosureKey='palmx-case-details-v2';
  try {
    const openIds=JSON.parse(sessionStorage.getItem(disclosureKey)) || [];
    disclosures.forEach(details=>{details.open=openIds.includes(details.id);});
  } catch {}
  disclosures.forEach(details=>details.addEventListener('toggle',()=>{
    try {sessionStorage.setItem(disclosureKey,JSON.stringify(disclosures.filter(item=>item.open).map(item=>item.id)));}catch{}
  }));
  const story=root.querySelector('[data-focus-story]');
  if(story) {
    const steps=[...story.querySelectorAll('[data-focus-step]')];
    const caption=story.querySelector('[data-focus-caption]');
    const visual=story.querySelector('.case-focus-visual');
    function activate(step,explicit=false) {
      if(!step)return;
      story.dataset.focus=step.dataset.focusStep;
      steps.forEach(item=>item.dataset.active=String(item===step));
      const value=step.dataset.caption;
      caption.textContent=window.portfolioI18n?.translate(value) || value;
      if(explicit && matchMedia('(max-width:900px)').matches) {
        const bounds=visual.getBoundingClientRect();
        if(bounds.top<0 || bounds.bottom>innerHeight)visual.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
      }
    }
    steps.forEach(step=>step.querySelector('button').addEventListener('click',()=>activate(step,true)));
    if('IntersectionObserver' in window && !matchMedia('(max-width:900px)').matches) {
      const visible=new Set();
      const observer=new IntersectionObserver(entries=>{
        entries.forEach(entry=>entry.isIntersecting?visible.add(entry.target):visible.delete(entry.target));
        const nearest=[...visible].sort((a,b)=>Math.abs(a.getBoundingClientRect().top-innerHeight*.32)-Math.abs(b.getBoundingClientRect().top-innerHeight*.32))[0];
        if(nearest)activate(nearest);
      },{rootMargin:'-18% 0px -35% 0px',threshold:0});
      steps.forEach(step=>observer.observe(step));
    }
  }
  function revealHash(initial=false) {
    let id;
    try {id=decodeURIComponent(location.hash.slice(1));}catch{return;}
    if(!id)return;
    const target=document.getElementById(id);
    if(!target)return;
    const details=target.matches('details')?target:target.closest('details');
    if(details){details.open=true;if(!initial)target.scrollIntoView({block:'start'});}
  }
  revealHash(true);
  addEventListener('hashchange',()=>revealHash(false));
})();
