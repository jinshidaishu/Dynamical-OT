const sidebar=document.querySelector('.site-sidebar');
sidebar.id='site-sidebar';
const toggle=document.querySelector('.toc-toggle');
const nav=open=>{
 document.body.classList.toggle('sidebar-open',open);
 toggle.setAttribute('aria-expanded',String(open));
 sidebar.toggleAttribute('inert',!open&&matchMedia('(max-width:900px)').matches);
};
toggle.onclick=()=>nav(!document.body.classList.contains('sidebar-open'));
nav(false);
matchMedia('(max-width:900px)').addEventListener('change',()=>nav(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav(false); toggle.focus()}});
document.addEventListener('click',e=>{
 if(!e.target.closest('.toc-toggle')&&(!e.target.closest('.site-sidebar')||e.target.closest('a')))nav(false);
});
for(const btn of sidebar.querySelectorAll('.expand')){
 const child=document.getElementById(btn.getAttribute('aria-controls'));
 btn.onclick=()=>{
  child.hidden=!child.hidden;
  btn.setAttribute('aria-expanded',String(!child.hidden));
 };
}
for(const a of sidebar.querySelectorAll('.toc-link')){
 if(a.dataset.page!==document.body.dataset.page)continue;
 a.classList.add('is-active');
 a.setAttribute('aria-current','page');
 if(a.parentElement.hidden)a.parentElement.previousElementSibling.querySelector('.expand').click();
 if(a.offsetTop>sidebar.clientHeight-80)sidebar.scrollTop=a.offsetTop-sidebar.clientHeight/2;
}
const position=()=>{
 if(!location.hash)return;
 const el=document.getElementById(decodeURIComponent(location.hash.slice(1)));
 if(el)el.scrollIntoView({block:el.classList.contains('eq-target')?'center':'start'});
};
window.addEventListener('hashchange',position);
window.addEventListener('load',async()=>{
 await window.MathJax?.startup?.promise;
 await document.fonts.ready;
 const fitInline=()=>{
  document.querySelectorAll('.site-main mjx-container:not([display])').forEach(el=>{
   const width=el.parentElement.getBoundingClientRect().width;
   el.classList.toggle('math-wide',Math.max(el.scrollWidth,el.getBoundingClientRect().width)>width+1);
  });
 };
 fitInline();
 window.addEventListener('resize',fitInline);
 position();
});
