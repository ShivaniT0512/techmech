(function(){
  var d=document,root=d.documentElement;root.classList.remove('no-js');
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // header state
  var hdr=d.querySelector('.hdr');
  function onScroll(){if(hdr)hdr.classList.toggle('s',window.scrollY>40)}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  // mobile menu
  var burger=d.querySelector('.burger'),mnav=d.querySelector('.mnav');
  if(burger&&mnav){
    burger.addEventListener('click',function(){var o=mnav.classList.toggle('o');burger.setAttribute('aria-expanded',o)});
    mnav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){mnav.classList.remove('o');burger.setAttribute('aria-expanded','false')})});
  }

  // reveal on scroll
  var rv=d.querySelectorAll('.rv');
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
    rv.forEach(function(el){io.observe(el)});
  }else{rv.forEach(function(el){el.classList.add('on')})}

  // headline words light up as the reader scrolls past them
  var fills=d.querySelectorAll('.fill');
  fills.forEach(function(el){
    var words=el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label',el.textContent.trim());
    el.innerHTML=words.map(function(w){return '<span class="w" aria-hidden="true">'+w+'</span>'}).join(' ');
  });
  function paint(){
    var vh=window.innerHeight;
    fills.forEach(function(el){
      var r=el.getBoundingClientRect();
      var p=(vh*0.85-r.top)/(r.height+vh*0.35);p=Math.max(0,Math.min(1,p));
      var ws=el.querySelectorAll('.w'),n=Math.round(p*ws.length);
      ws.forEach(function(w,i){w.classList.toggle('on',i<n)});
    });
  }
  if(!reduce&&fills.length){window.addEventListener('scroll',paint,{passive:true});window.addEventListener('resize',paint);paint()}
  else{d.querySelectorAll('.fill .w').forEach(function(w){w.classList.add('on')})}

  // product accordion
  d.querySelectorAll('.acc>button').forEach(function(b){
    b.addEventListener('click',function(){
      var acc=b.parentElement,o=acc.classList.toggle('o');b.setAttribute('aria-expanded',o);
    });
  });

  // count-up stats
  var nums=d.querySelectorAll('[data-count]');
  if('IntersectionObserver' in window&&!reduce){
    var io2=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting)return;io2.unobserve(e.target);
      var el=e.target,end=parseInt(el.dataset.count,10),suf=el.dataset.suffix||'',t0=null;
      function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/1400);p=1-Math.pow(1-p,3);el.textContent=Math.round(end*p)+suf;if(p<1)requestAnimationFrame(step)}
      requestAnimationFrame(step);
    })},{threshold:.6});
    nums.forEach(function(n){io2.observe(n)});
  }

  // YouTube: load the player only when a video is clicked
  d.querySelectorAll('.vid[data-id]').forEach(function(v){
    v.addEventListener('click',function(){
      if(v.querySelector('iframe'))return;
      var f=d.createElement('iframe');
      f.src='https://www.youtube.com/embed/'+v.dataset.id+'?autoplay=1&rel=0';
      f.title=v.getAttribute('aria-label')||'Mechsow video';
      f.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';f.allowFullscreen=true;
      v.innerHTML='';v.appendChild(f);
    });
  });

  // quote form (sends to Techmech's inbox via FormSubmit)
  var form=d.getElementById('quoteForm');
  if(form){
    form.addEventListener('submit',function(ev){
      ev.preventDefault();
      var msg=form.querySelector('.msg'),btn=form.querySelector('button[type=submit]');
      function show(t,ok){msg.style.display='block';msg.style.color=ok?'#5fe39a':'#ff8a80';msg.textContent=t}
      if(form.querySelector('[name=_honey]').value){show('Thank you. We will call you within 24 hours.',true);form.reset();return}
      var file=form.querySelector('[type=file]');
      if(file&&file.files[0]){
        var f=file.files[0],ext=f.name.split('.').pop().toLowerCase();
        if(f.size>10*1024*1024){show('That file is over 10 MB. Please send it on WhatsApp instead.',false);return}
        if(['pdf','dwg','dxf','jpg','jpeg','png'].indexOf(ext)<0){show('Please upload a PDF, DWG, DXF, JPG or PNG file.',false);return}
      }
      btn.disabled=true;var old=btn.innerHTML;btn.querySelector('span').textContent='Sending…';
      fetch('https://formsubmit.co/ajax/techmechengineering1@gmail.com',{method:'POST',headers:{'Accept':'application/json'},body:new FormData(form)})
        .then(function(r){if(!r.ok)throw 0;show('Thank you. Your enquiry reached our engineering team. We will call you within 24 hours.',true);form.reset()})
        .catch(function(){show('It did not go through. Please WhatsApp us on +91 95126 96191 or email techmechengineering1@gmail.com.',false)})
        .finally(function(){btn.disabled=false;btn.innerHTML=old});
    });
  }
})();
