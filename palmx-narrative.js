(() => {
  'use strict';
  const overviewName = 'palmx.html';
  const caseName = 'palmx-case-preflight.html';
  const routeName = path => path.replace(/\/+$/, '').split('/').at(-1).replace(/\.html$/, '') + '.html';
  const isOverview = routeName(location.pathname) === overviewName;
  const isCase = routeName(location.pathname) === caseName;
  if (!isOverview && !isCase) return;
  const stateKey = name => 'palmx-reading-v2:' + name;
  const readState = name => {
    try { const saved=JSON.parse(sessionStorage.getItem(stateKey(name)));return saved && Date.now()-saved.time<86400000?saved:null; } catch { return null; }
  };
  function saveState() {
    const sections = [...document.querySelectorAll('section[id], article[id]')];
    const anchor = sections.filter(el=>el.getBoundingClientRect().top<=innerHeight*.4).at(-1);
    const state = {url:location.pathname+location.search+location.hash,y:scrollY,anchor:anchor?.id,offset:anchor?.getBoundingClientRect().top,time:Date.now()};
    try {sessionStorage.setItem(stateKey(isOverview?overviewName:caseName),JSON.stringify(state));} catch {}
  }
  function resumeHref(name,fallback) {
    const saved=readState(name);
    const url=new URL(saved?.url || fallback,location.href);
    if(saved)url.searchParams.set('resume','1');
    return url.pathname+url.search+url.hash;
  }
  document.querySelectorAll('[data-case-return]').forEach(link=>{
    link.href=resumeHref(overviewName,'palmx.html#pain-loop-cases');
  });
  document.querySelectorAll('[data-resume-case]').forEach(link=>{
    link.href=resumeHref(caseName,link.getAttribute('href') || caseName);
  });
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href]');
    if(!link || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target==='_blank')return;
    const url=new URL(link.href,location.href);
    if(url.origin===location.origin && [overviewName,caseName].includes(routeName(url.pathname))) {
      url.searchParams.set('lang',document.documentElement.lang==='en'?'en':'zh');
      link.href=url.pathname+url.search+url.hash;
      if(routeName(url.pathname)!==routeName(location.pathname))saveState();
    }
  });
  const params=new URLSearchParams(location.search);
  if(params.get('resume')==='1') {
    const saved=readState(isOverview?overviewName:caseName);
    const url=new URL(location.href);url.searchParams.delete('resume');history.replaceState(history.state,'',url);
    if(saved) {
      history.scrollRestoration='manual';
      document.documentElement.classList.add('is-restoring');
      let stopped=false;
      const stop=()=>{stopped=true;document.documentElement.classList.remove('is-restoring');history.scrollRestoration='auto';};
      ['wheel','touchstart','keydown','pointerdown'].forEach(type=>addEventListener(type,stop,{once:true,passive:true}));
      const restore=()=>{
        if(stopped)return;
        const anchor=saved.anchor && document.getElementById(saved.anchor);
        const top=anchor?scrollY+anchor.getBoundingClientRect().top-saved.offset:saved.y;
        scrollTo({top,behavior:'instant'});
      };
      const start=()=>{restore();requestAnimationFrame(restore);setTimeout(restore,100);setTimeout(restore,300);setTimeout(stop,650);};
      if(document.readyState==='complete')start();else addEventListener('load',start,{once:true});
    }
  }
  const chapterLinks=[...document.querySelectorAll('.loop-toc a[href^="#"]')];
  if(chapterLinks.length) {
    const sections=chapterLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
    const update=()=>{
      const active=sections.filter(section=>section.getBoundingClientRect().top<=innerHeight*.36).at(-1) || sections[0];
      chapterLinks.forEach(a=>{if(a.hash==='#'+active.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
    };
    addEventListener('scroll',update,{passive:true});update();
  }
  const viewer=document.querySelector('.loop-viewer');
  if(viewer) {
    const image=viewer.querySelector('img'),caption=viewer.querySelector('[data-loop-caption]');let opener;
    document.querySelectorAll('[data-loop-image]').forEach(button=>button.addEventListener('click',()=>{
      opener=button;const original=button.querySelector('img');
      image.src=original.dataset.fullSrc || original.getAttribute('src');image.alt=original.alt;caption.textContent=original.alt;
      viewer.showModal();document.body.style.overflow='hidden';viewer.querySelector('button').focus();
    }));
    viewer.querySelector('button').addEventListener('click',()=>viewer.close());
    viewer.addEventListener('click',event=>{if(event.target!==viewer)return;const r=viewer.getBoundingClientRect();if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)viewer.close();});
    viewer.addEventListener('close',()=>{document.body.style.overflow='';opener?.focus({preventScroll:true});});
  }
})();
