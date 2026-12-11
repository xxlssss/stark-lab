(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{const v=target.querySelector('video');if(v&&target.classList.contains('media-ready')){if(isIntersecting&&!reduced.matches)v.play().catch(()=>{});else v.pause();}}),{threshold:.1}):null;
 document.querySelectorAll('.ai-production-art[data-media-loading]').forEach(box=>{
 const media=box.querySelector('img,video'), meter=box.querySelector('.ai-media-loader'), value=meter.querySelector('.ai-media-value'),fill=meter.querySelector('.ai-media-fill');
 const video=media.tagName==='VIDEO';let ready=false,fallback=false;
 const paint=n=>{value.textContent=String(n).padStart(3,'0')+'%';fill.style.transform='scaleX('+n/100+')';meter.setAttribute('aria-valuenow',String(n));};
 const reveal=()=>{if(ready)return;ready=true;paint(100);box.classList.add('media-ready');box.removeAttribute('aria-busy');meter.hidden=true;if(video){if(observer)observer.observe(box);else if(!reduced.matches)media.play().catch(()=>{});}};
 const fail=()=>{if(!fallback&&media.dataset.fallback){fallback=true;paint(0);media.src=media.dataset.fallback;media.load();return;}value.textContent='RETRY';meter.removeAttribute('aria-valuenow');box.removeAttribute('aria-busy');meter.style.cursor='pointer';meter.onclick=()=>{fallback=false;meter.onclick=null;paint(0);media.src=media.dataset.src;if(video)media.load();};};
 media.addEventListener('error',fail);
 if(video){media.muted=true;media.preload='auto';media.addEventListener('loadeddata',reveal);media.addEventListener('canplay',reveal);media.addEventListener('progress',()=>{if(ready)return;let n=99;if(Number.isFinite(media.duration)&&media.duration>0&&media.buffered.length){let sum=0;for(let i=0;i<media.buffered.length;i++)sum+=media.buffered.end(i)-media.buffered.start(i);n=Math.min(99,Math.floor(sum/media.duration*100));}paint(n);});media.src=media.dataset.src;media.load();if(media.readyState>=2)reveal();}
 else{media.loading='eager';media.addEventListener('load',reveal);paint(99);media.src=media.dataset.src;if(media.complete&&media.naturalWidth)reveal();}
 });
})();