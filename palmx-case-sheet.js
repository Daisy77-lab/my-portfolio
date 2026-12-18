(() => {
  'use strict';
  const routeName=path=>path.replace(/\/+$/,'').split('/').at(-1).replace(/\.html$/,'');
  const route=routeName(location.pathname);
  if(!['palmx','palmx-case-preflight'].includes(route))return;
  const key='palmx-case-context-v1';
  const contexts={
    evidence:{origin:'来自需求调研',heading:'反复确认了，为什么还是不踏实？',hash:'#case-problem',back:'返回调研中的这条发现',start:'从痛点证据开始阅读',image:'assets/research/industrial-alignment-preview-af7219e424.webp',alt:'工业 CNC 工件找正实操现场',caption:'一手实操观察 · 研究起点，非 PalmX 测试结果',points:[['一手实操记录','“确认完了心里还是不踏实，因为没有任何反馈告诉我‘你做对了’。”'],['案例怎样承接','聚焦任务要求、机台现状与用户确认之间的交接。'],['验证边界','已有连续原型；减少漏检与独立完成的效果仍待实测。']]},
    decision:{origin:'来自三端架构',heading:'减少跨页记忆，同时承担同屏信息更多的代价。',hash:'#case-decisions',back:'返回架构中的这项取舍',start:'从关键取舍开始阅读',image:'assets/palmx-hmi-tool-review.webp',alt:'原始 HMI：左侧机台刀具，右侧所需刀具，右上角启动入口',caption:'原始 HMI · 机台刀具与任务要求并排核对',points:[['现有方案','把机台刀具与所需刀具放在同一视野中比较。'],['收益与代价','预期减少跨页记忆，但 7 英寸屏幕上的信息密度更高。'],['验证边界','取舍解读基于现有原型；历史决策记录与实测结果待补充。']]},
    validation:{origin:'来自机台交互',heading:'流程原型可以演示，用户效果还不能下结论。',hash:'#case-validation',back:'返回机台交互与验证材料',start:'从验证结果开始阅读',image:'assets/palmx-hmi-workflow-poster.webp',alt:'HMI 加工引导原型演示',caption:'连续原型演示 · 不作为用户测试录像',points:[['已经具备','原型覆盖刀具准备、装夹确认、加工进度与完成取件。'],['尚不能下的结论','暂无对应的漏检率、独立完成率与复测结果。'],['下一轮验证','围绕同一任务，记录漏检、求助、完成时长与修改后的复测。']]}
  };
  contexts.overview={origin:'来自项目总览',heading:'开工前，用户凭什么确认已经准备好？',hash:'#case-top',back:'返回总览中的案例入口',start:'从案例开头开始阅读',image:'assets/palmx-hmi-project.webp',alt:'HMI 项目详情：桌面支架、材料与所需刀具',caption:'桌面支架任务 · 现有交互原型',points:[['案例问题','文件准备完成之后，怎样知道机台已经具备开工条件？'],['核心取舍','把任务需求与机台现状并排核对，并保留现场确认。'],['当前结果','已有连续原型；用户效果与复测结论仍待补充。']]};
  const read=()=>{try{const value=JSON.parse(sessionStorage.getItem(key));return value && contexts[value.context] && Date.now()-value.time<86400000?value:null;}catch{return null;}};
  const write=value=>{try{sessionStorage.setItem(key,JSON.stringify(value));}catch{}};
  const caseHref=context=>{
    const file=/\.html$/.test(location.pathname)?'palmx-case-preflight.html':'palmx-case-preflight';
    const base=new URL(location.href);base.pathname=base.pathname.replace(/\/+$/,'');
    const url=new URL(file,base);url.searchParams.set('lang',document.documentElement.lang==='en'?'en':'zh');url.searchParams.set('entry',context);url.hash=contexts[context].hash;return url.pathname+url.search+url.hash;
  };
  if(route==='palmx-case-preflight'){
    const previous=read();
    if(previous?.navigated && new URLSearchParams(location.search).get('entry')===previous.context){
      document.documentElement.dataset.caseTransition=previous.context;
      document.querySelectorAll('[data-case-return]').forEach(link=>{
        const url=new URL(link.href,location.href);url.searchParams.set('sheet','1');link.href=url.pathname+url.search+url.hash;
        link.textContent='← '+contexts[previous.context].back;
      });
    }
    return;
  }
  const dialog=document.getElementById('palmx-case-sheet');
  if(!dialog || typeof dialog.showModal!=='function')return;
  const body=dialog.querySelector('.case-sheet-body');
  const close=dialog.querySelector('[data-sheet-close]');
  const full=dialog.querySelector('[data-sheet-full]');
  const image=dialog.querySelector('[data-sheet-image]');
  let opener=null,current='evidence',navigating=false,locked=null;
  // Write source copy; the existing bilingual observer translates dynamic nodes.
  const setText=(selector,value)=>{dialog.querySelector(selector).textContent=value;};
  function unlock(){
    if(!locked)return;
    document.body.style.overflow=locked.overflow;document.body.style.paddingRight=locked.paddingRight;locked=null;
  }
  function remember(paneOpen=true,navigated=false){
    const value={context:current,opener:opener?.id || '',paneOpen,navigated,paneScroll:body.scrollTop,time:Date.now()};
    write(value);return value;
  }
  function fill(context){
    const value=contexts[context];current=context;
    document.documentElement.dataset.caseTransition=context;
    setText('[data-sheet-origin]',value.origin);setText('[data-sheet-focus-title]',value.heading);setText('[data-sheet-caption]',value.caption);setText('[data-sheet-start]',value.start);
    image.src=value.image;image.alt=value.alt;
    dialog.querySelectorAll('[data-sheet-point]').forEach((row,index)=>{
      row.querySelector('dt').textContent=value.points[index][0];row.querySelector('dd').textContent=value.points[index][1];row.querySelector('dd').classList.toggle('case-sheet-quote',context==='evidence' && index===0);
    });
    full.href=caseHref(context);
  }
  function open(context,trigger,restored=null){
    if(!contexts[context])context='evidence';
    const alreadyOpen=dialog.open;
    if(alreadyOpen)opener?.setAttribute('aria-expanded','false');
    opener=trigger;fill(context);navigating=false;
    if(!locked){
      locked={overflow:document.body.style.overflow,paddingRight:document.body.style.paddingRight};
      const gap=innerWidth-document.documentElement.clientWidth;
      if(gap>0)document.body.style.paddingRight=gap+'px';
      document.body.style.overflow='hidden';
    }
    trigger?.setAttribute('aria-expanded','true');
    if(!alreadyOpen)dialog.showModal();close.focus({preventScroll:true});
    body.scrollTop=restored?.paneScroll || 0;
    if(!restored)remember();
  }
  document.querySelectorAll('[data-case-peek]').forEach(link=>{
    link.setAttribute('aria-haspopup','dialog');link.setAttribute('aria-controls',dialog.id);link.setAttribute('aria-expanded','false');
    link.addEventListener('click',event=>{
      if(event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
      event.preventDefault();open(link.dataset.casePeek,link);
    });
  });
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const bounds=dialog.getBoundingClientRect();
    if(event.clientX<bounds.left || event.clientX>bounds.right || event.clientY<bounds.top || event.clientY>bounds.bottom)dialog.close();
  });
  dialog.addEventListener('close',()=>{
    unlock();opener?.setAttribute('aria-expanded','false');
    if(!navigating){
      remember(false,false);
      if(history.state?.palmxCasePane)history.replaceState({...history.state,palmxCasePane:null},'',location.href);
      opener?.focus({preventScroll:true});
    }
  });
  full.addEventListener('click',event=>{
    if(event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
    navigating=true;const value=remember(true,true);
    history.replaceState({...history.state,palmxCasePane:value},'',location.href);
    full.href=caseHref(current);
  });
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href]');
    if(!link || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.hasAttribute('data-sheet-full') || link.hasAttribute('data-case-peek'))return;
    const url=new URL(link.href,location.href);
    if(url.origin===location.origin && routeName(url.pathname)==='palmx-case-preflight'){
      try{sessionStorage.removeItem(key);}catch{}
      history.replaceState({...history.state,palmxCasePane:null},'',location.href);
    }
  });
  const restore=()=>{
    const previous=read();
    if(!previous?.paneOpen || !previous.navigated || dialog.open)return;
    const params=new URLSearchParams(location.search);
    if(params.get('sheet')!=='1' && !history.state?.palmxCasePane)return;
    const trigger=document.getElementById(previous.opener) || document.getElementById('case-intro-entry');
    open(previous.context,trigger,previous);
    if(params.get('sheet')==='1'){
      const url=new URL(location.href);url.searchParams.delete('sheet');history.replaceState({...history.state,palmxCasePane:previous},'',url);
    }
  };
  restore();addEventListener('pageshow',()=>{navigating=false;restore();});
})();
