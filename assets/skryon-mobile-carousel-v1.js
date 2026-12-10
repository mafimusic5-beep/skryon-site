/* SKRYON_MOBILE_TARIFF_CAROUSEL_JS_V1 — no autoplay, native scrolling. */
(function(){
  function init(){
    const track=document.querySelector('.sk-pricing__cards');
    if(!track || track.dataset.skCarouselInit==='1')return;
    const original=Array.from(track.querySelectorAll(':scope > .sk-price-card'));
    const featured=track.querySelector('.sk-price-card--featured');
    if(original.length!==3 || !featured)return;
    track.dataset.skCarouselInit='1';
    const mq=window.matchMedia('(max-width:600px)');
    const ordered=[featured,...original.filter(el=>el!==featured)];
    const labels=ordered.map(el=>el.querySelector('h3')?.textContent.trim()||'тариф');
    const pager=document.createElement('nav');
    pager.className='sk-pricing__pager';
    pager.setAttribute('aria-label','Выбор тарифа');
    const counter=document.createElement('span');
    counter.className='sk-pricing__count';
    counter.innerHTML='<span class="sk-pricing__count-current">01</span><span class="sk-pricing__count-total"> / 03</span>';
    const current=counter.querySelector('.sk-pricing__count-current');
    const controls=document.createElement('div');
    controls.className='sk-pricing__pager-controls';
    const buttons=ordered.map((card,i)=>{
      const btn=document.createElement('button');
      btn.type='button';
      btn.className='sk-pricing__page';
      btn.setAttribute('aria-label','Показать '+labels[i]);
      btn.addEventListener('click',()=>{
        const left=card.getBoundingClientRect().left-track.getBoundingClientRect().left+track.scrollLeft;
        track.scrollTo({left,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
      });
      controls.appendChild(btn);return btn;
    });
    pager.append(counter,controls);
    track.after(pager);
    let frame=0;
    function update(){
      frame=0;
      if(!mq.matches)return;
      const rect=track.getBoundingClientRect();
      let best=0,delta=Infinity;
      ordered.forEach((card,i)=>{
        const distance=Math.abs(card.getBoundingClientRect().left-rect.left);
        if(distance<delta){delta=distance;best=i;}
      });
      current.textContent=String(best+1).padStart(2,'0');
      buttons.forEach((b,i)=>{
        if(i===best)b.setAttribute('aria-current','true');
        else b.removeAttribute('aria-current');
      });
    }
    track.addEventListener('scroll',()=>{if(frame===0)frame=requestAnimationFrame(update);},{passive:true});
    track.addEventListener('keydown',(e)=>{
      if(!mq.matches || !['ArrowLeft','ArrowRight'].includes(e.key))return;
      if(e.target!==track)return;
      e.preventDefault();
      const selected=buttons.findIndex(btn=>btn.getAttribute('aria-current')==='true');
      const next=Math.max(0,Math.min(ordered.length-1,selected+(e.key==='ArrowRight'?1:-1)));
      buttons[next].click();
    });
    function configure(){
      if(mq.matches){
        ordered.forEach(el=>track.appendChild(el));
        track.setAttribute('tabindex','0');
        track.setAttribute('role','region');
        track.setAttribute('aria-roledescription','карусель');
        track.setAttribute('aria-label','Тарифы Skryon. Листайте влево или вправо');
        track.scrollLeft=0;
        update();
      }else{
        original.forEach(el=>track.appendChild(el));
        track.removeAttribute('tabindex');
        track.removeAttribute('role');
        track.removeAttribute('aria-roledescription');
        track.removeAttribute('aria-label');
        track.scrollLeft=0;
      }
    }
    if(mq.addEventListener)mq.addEventListener('change',configure);
    else if(mq.addListener)mq.addListener(configure);
    configure();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
