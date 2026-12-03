(() => {
  const $ = id => document.getElementById(id);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scenes = [...document.querySelectorAll('.sc')], LAST = scenes.length - 1;
  const names = ['Begin','The blessing','Our families','The royal letter','Our story','The venue','The feast','RSVP','With gratitude'];
  let cur = 0, busy = false, letterDone = false;

  // Compact menu opens a discreet section list; clicking outside or Escape closes it.
  const menu = $('pageMenu'), menuToggle = $('menuToggle');
  function closeMenu(){menu.hidden=true;menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Open invitation menu');}
  menuToggle.addEventListener('click',()=>{const opening=menu.hidden;menu.hidden=!opening;menuToggle.setAttribute('aria-expanded',String(opening));menuToggle.setAttribute('aria-label',opening?'Close invitation menu':'Open invitation menu');});
  document.addEventListener('click',e=>{if(!e.target.closest('.top-controls'))closeMenu();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});

  function updateUI(){
    $('progress').style.width=`${cur/LAST*100}%`;
    $('back').classList.toggle('show',cur>1);
    $('next').querySelector('.next-label').textContent=cur===LAST?'Begin again':names[cur+1];
    $('next').hidden=cur===0;
    if(cur===3&&!letterDone)$('next').querySelector('.next-label').textContent='Unroll the letter';
    document.body.dataset.scene=String(cur);
  }
  function backgroundFor(scene){return matchMedia('(orientation: landscape)').matches&&scene.dataset.bgLandscape?scene.dataset.bgLandscape:scene.dataset.bg;}
  function prepareScene(scene){
    const file=backgroundFor(scene);if(!file||scene.dataset.loaded===file)return Promise.resolve();
    return new Promise(resolve=>{const image=new Image();image.onload=()=>{scene.style.backgroundImage=`url("./${file}")`;scene.dataset.loaded=file;resolve();};image.onerror=()=>{scene.style.backgroundImage='none';scene.dataset.loaded=file;resolve();};image.src=`./${file}`;});
  }
  async function show(n,opts={}){
    if(busy||n===cur||n<0||n>LAST)return;
    if(!opts.menu&&cur===3&&!letterDone&&n>cur){$('next').classList.add('nudge');setTimeout(()=>$('next').classList.remove('nudge'),400);return;}
    busy=true;const old=scenes[cur],next=scenes[n];closeMenu();if(cur===3)$('roses').replaceChildren();
    await prepareScene(next);next.classList.add('on','entering');void next.offsetWidth;old.classList.add('leaving');next.classList.remove('entering');
    setTimeout(()=>{old.classList.remove('on','leaving');cur=n;busy=false;updateUI();if(n===4){placeGallery();loadGalleryImages();}},RM?40:850);
  }
  $('next').addEventListener('click',()=>{if(cur===0){openEnvelope();return;}if(cur===3&&!letterDone){$('scr').focus();return;}show(cur===LAST?1:cur+1);});
  $('back').addEventListener('click',()=>show(cur-1));
  menu.querySelectorAll('[data-go]').forEach(button=>button.addEventListener('click',()=>show(Number(button.dataset.go),{menu:true})));
  addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&cur>0&&cur<LAST&&!e.target.closest('input,textarea,select,.gallery,.scroll'))$('next').click();if(e.key==='ArrowLeft'&&cur>1&&!e.target.closest('input,textarea,select,.gallery,.scroll'))show(cur-1);});
  updateUI();

  // Only request the opening artwork immediately; scene backgrounds load on demand.
  const loader=$('loadingScreen'),critical=['./env-base-p.webp','./env-flap-p.webp','./env-seal-p.webp','./ap-logo.png'];
  Promise.all(critical.map(src=>new Promise(resolve=>{const im=new Image();im.onload=im.onerror=resolve;im.src=src;}))).then(()=>loader.classList.add('done'));
  setTimeout(()=>loader.classList.add('done'),5000);
  function openEnvelope(){const env=$('env');if(env.classList.contains('lift'))return;$('hint').innerHTML='A wedding invitation <span>Pull your card from the envelope</span>';env.classList.add('lift');setTimeout(()=>env.classList.add('open'),RM?0:350);setTimeout(()=>env.classList.add('ready'),RM?0:1350);}
  const env=$('env'),card=$('card');let pull=0,draggingCard=false,startY=0,cardOut=false;
  function setPull(value){pull=value;card.style.setProperty('--pull',value);}
  function pullOut(){if(cardOut||!env.classList.contains('ready'))return;cardOut=true;setPull(-env.offsetHeight*(innerWidth>innerHeight?.42:.36));setTimeout(()=>{const rect=card.getBoundingClientRect(),scale=Math.max(innerWidth/rect.width,innerHeight/rect.height)*1.03;env.classList.add('free');card.classList.add('fly');card.style.setProperty('--dx',innerWidth/2-(rect.left+rect.width/2));setPull(pull+innerHeight/2-(rect.top+rect.height/2));card.style.setProperty('--sc',scale);show(1);},RM?0:560);}
  $('seal').addEventListener('click',openEnvelope);
  card.addEventListener('pointerdown',e=>{if(cardOut)return;draggingCard=true;startY=e.clientY;card.classList.add('drag');card.setPointerCapture(e.pointerId);});
  card.addEventListener('pointermove',e=>{if(draggingCard)setPull(Math.min(0,e.clientY-startY));});
  function releaseCard(){if(!draggingCard)return;draggingCard=false;card.classList.remove('drag');if(pull<-env.offsetHeight*.14||Math.abs(pull)<6)pullOut();else setPull(0);}
  card.addEventListener('pointerup',releaseCard);card.addEventListener('pointercancel',releaseCard);card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pullOut();}});

  // Royal letter unfolds accessibly with a reduced-motion option.
  const paper=$('paper'),letterText=$('stext'),scroll=$('scr');let roll=0,armed=true,rollFrame=0;
  function petals(){if(RM)return;for(let i=0;i<34;i++){const petal=document.createElement('i'),size=11+Math.random()*11;petal.style.cssText=`left:${Math.random()*100}%;width:${size}px;height:${size*1.15}px;animation-duration:${4+Math.random()*3}s;animation-delay:${Math.random()*1.7}s;--x:${Math.random()*120-60}px;--r:${Math.random()*500-250}deg`;$('roses').append(petal);setTimeout(()=>petal.remove(),8500);}}
  function setRoll(value){roll=Math.max(0,Math.min(100,value));paper.style.height=`${letterText.offsetHeight*roll/100}px`;if(roll>=98&&armed){armed=false;letterDone=true;petals();$('lhint').textContent='';updateUI();}if(roll<60)armed=true;}
  function animateRoll(target){cancelAnimationFrame(rollFrame);const start=roll,time=performance.now();const step=now=>{const t=Math.min(1,(now-time)/(RM?10:1150));setRoll(start+(target-start)*(1-Math.pow(1-t,3)));if(t<1)rollFrame=requestAnimationFrame(step);};rollFrame=requestAnimationFrame(step);}
  scroll.addEventListener('click',()=>animateRoll(roll<50?100:0));scroll.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();animateRoll(roll<50?100:0);}});

  // The optional gallery photos are not requested until its scene is opened.
  const ring=$('br'),gallery=$('bw'),PHOTO_COUNT=8,STEP=360/PHOTO_COUNT;let radius=0,angle=0,velocity=0,dragging=false,moved=false,tween=null,lastTime=0,lastX=0,lastMove=0,galleryLoaded=false;const AUTO=RM?0:5;
  function placeGallery(){if(!ring)return;const width=ring.clientWidth;if(!width)return;radius=Math.round(width/2/Math.tan(Math.PI/PHOTO_COUNT)*1.12);[...ring.children].forEach((frame,i)=>frame.style.transform=`rotateY(${i*STEP}deg) translateZ(${radius}px)`);}
  function loadGalleryImages(){if(galleryLoaded)return;galleryLoaded=true;for(let i=0;i<PHOTO_COUNT;i++){const frame=document.createElement('label');frame.className='photo-card';frame.innerHTML=`<span>Moment ${String(i+1).padStart(2,'0')}<br><small>tap to add a photo</small></span><input type="file" accept="image/*" aria-label="Add photo ${i+1}">`;frame.querySelector('input').addEventListener('change',e=>{const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{frame.style.backgroundImage=`url("${reader.result}")`;frame.classList.add('has-image');};reader.readAsDataURL(file);});const image=new Image();image.onload=()=>{frame.style.backgroundImage=`url("${image.src}")`;frame.classList.add('has-image');};image.onerror=()=>{};image.src=`./photos/${i+1}.jpg`;ring.append(frame);}placeGallery();}
  function goGallery(direction){tween={from:angle,to:Math.round(angle/STEP)*STEP+direction*STEP,time:performance.now()};}
  $('nx').addEventListener('click',()=>goGallery(1));$('pv').addEventListener('click',()=>goGallery(-1));
  gallery.addEventListener('keydown',e=>{if(e.key==='ArrowRight')goGallery(1);else if(e.key==='ArrowLeft')goGallery(-1);else return;e.preventDefault();e.stopPropagation();});
  gallery.addEventListener('pointerdown',e=>{dragging=true;moved=false;tween=null;lastX=e.clientX;lastMove=performance.now();gallery.setPointerCapture(e.pointerId);});
  gallery.addEventListener('pointermove',e=>{if(!dragging)return;const now=performance.now(),dx=e.clientX-lastX;if(Math.abs(dx)>2)moved=true;angle-=dx*.42;velocity=Math.max(-260,Math.min(260,-dx*.42/Math.max(.008,(now-lastMove)/1000)));lastX=e.clientX;lastMove=now;});
  gallery.addEventListener('pointerup',()=>{dragging=false;setTimeout(()=>moved=false,70);});gallery.addEventListener('pointercancel',()=>dragging=false);gallery.addEventListener('click',e=>{if(moved)e.preventDefault();});
  function galleryLoop(now){const dt=Math.min(.05,(now-lastTime)/1000||0);lastTime=now;if(cur===4||busy&&scenes[4].classList.contains('on')){if(!radius&&galleryLoaded)placeGallery();if(tween){const t=Math.min(1,(now-tween.time)/650);angle=tween.from+(tween.to-tween.from)*(1-Math.pow(1-t,3));if(t>=1){tween=null;velocity=0;}}else if(!dragging){velocity+=(AUTO-velocity)*(1-Math.pow(.03,dt));angle+=velocity*dt;}ring.style.transform=`translateZ(-${radius}px) rotateY(${-angle}deg)`;[...ring.children].forEach((frame,i)=>frame.style.filter=`brightness(${(.58+.42*Math.max(0,Math.cos((i*STEP-angle)*Math.PI/180))).toFixed(2)})`);}requestAnimationFrame(galleryLoop);}
  requestAnimationFrame(galleryLoop);addEventListener('resize',()=>{setRoll(roll);placeGallery();});

  const encode=encodeURIComponent,venue='[Venue Name], [City]';$('mp').href='https://www.google.com/maps/search/?api=1&query='+encode(venue);$('cal').href='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encode('Wedding of Arun & Sara')+'&dates=20261211/20261212&location='+encode(venue);
  const target=new Date('2026-12-11T09:00:00+05:30').getTime(),units=['days','hours','minutes','seconds'].map($),previous=[];
  function tick(){const remaining=target-Date.now();if(remaining<=0){$('countdown').innerHTML='<p class="today-note">Today is the day! With love, Arun &amp; Sara.</p>';return;}[Math.floor(remaining/864e5),Math.floor(remaining%864e5/36e5),Math.floor(remaining%36e5/6e4),Math.floor(remaining%6e4/1e3)].forEach((value,i)=>{if(previous[i]===value)return;previous[i]=value;units[i].textContent=value;});}
  tick();setInterval(tick,1000);
  const audio=$('ambience'),sound=$('soundToggle');sound.addEventListener('click',async()=>{if(audio.paused){try{await audio.play();sound.setAttribute('aria-pressed','true');sound.setAttribute('aria-label','Turn music off');sound.title='Sound on';}catch{sound.title='Music file not available';sound.setAttribute('aria-label','Music file not available');setTimeout(()=>{sound.title='Sound off';sound.setAttribute('aria-label','Turn music on');},1800);}}else{audio.pause();sound.setAttribute('aria-pressed','false');sound.setAttribute('aria-label','Turn music on');sound.title='Sound off';}});
  const form=document.querySelector('.rsvp');form.addEventListener('submit',async e=>{e.preventDefault();const status=$('formStatus');status.textContent='Sending your reply…';try{const response=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(form)).toString()});if(!response.ok)throw new Error('Request failed');status.textContent='Thank you! Your reply has been received.';form.reset();}catch{status.textContent='Your reply can be sent once this site is hosted on Netlify.';}});
})();
