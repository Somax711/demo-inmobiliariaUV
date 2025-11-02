   // Preloader
    window.addEventListener('load',()=>{document.getElementById('loader').classList.add('fadeout');setTimeout(()=>document.getElementById('loader').remove(),700)});

    // Año
    document.getElementById('year').textContent=new Date().getFullYear();

    // Mobile menu
    const menuBtn=document.getElementById('menuBtn');
    const mobileMenu=document.getElementById('mobileMenu');
    if(menuBtn){
      menuBtn.addEventListener('click',()=>{
        mobileMenu.style.display = mobileMenu.style.display === 'block' ? 'none' : 'block';
      });
      // ocultar menú móvil si se redimensiona a desktop
      window.addEventListener('resize',()=>{
        if(window.innerWidth > 992) mobileMenu.style.display = 'none';
      });
    }

    // Botón subir
    const toTop=document.getElementById('toTop');
    window.addEventListener('scroll',()=>{toTop.style.display=window.scrollY>600?'inline-flex':'none'});
    toTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));

    // Reveal on scroll (IntersectionObserver)
    const io=new IntersectionObserver((entries)=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
    document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

    // Carrusel horizontal (portafolio)
    const track=document.getElementById('track');
    document.getElementById('next')?.addEventListener('click',()=>track.scrollBy({left:380,behavior:'smooth'}));
    document.getElementById('prev')?.addEventListener('click',()=>track.scrollBy({left:-380,behavior:'smooth'}));

    // Filtro de búsqueda
    const formFiltro=document.getElementById('filtro');
    const resultadoFiltro=document.getElementById('resultadoFiltro');
    const cards=[...document.querySelectorAll('#portafolio article')];
    function norm(t){return (t||'').toString().trim().toLowerCase()}
    function aplicarFiltro(e){e?.preventDefault();const data=Object.fromEntries(new FormData(formFiltro));const ciudad=norm(data.ciudad);const tipo=norm(data.tipo);const oper=norm(data.operacion);const min=parseFloat(data.min)||0;const max=parseFloat(data.max)||Infinity;let visibles=0;cards.forEach(card=>{const c=norm(card.dataset.ciudad);const t=norm(card.dataset.tipo);const o=norm(card.dataset.operacion);const p=parseFloat(card.dataset.precio||'0');const show=(!ciudad||c.includes(ciudad))&&(!tipo||t===tipo)&&(!oper||o===oper)&&(p>=min&&p<=max);card.style.display=show?'':'none';visibles+=show?1:0});resultadoFiltro.textContent=visibles?`${visibles} resultado(s) coinciden con tu búsqueda.`:'No encontramos resultados con esos filtros.'}
    formFiltro?.addEventListener('submit',aplicarFiltro);

    // Formulario de contacto (dummy UX)
    const form=document.getElementById('formContacto');
    const status=document.getElementById('estadoForm');
    form?.addEventListener('submit',(e)=>{e.preventDefault();status.style.display='block';status.textContent='Enviando…';status.style.color='#cfcfcf';setTimeout(()=>{status.textContent='¡Gracias! Te contactaremos a la brevedad.';status.style.color='var(--gold)';form.reset()},1000)});

    /* =====================
       HERO CANVAS 3D
       ===================== */
    const canvas=document.getElementById('scene');
    const ctx=canvas.getContext('2d');
    let W,H,PR,center,mouse={x:0,y:0},t=0,scrollFactor=0;

    function resize(){PR=window.devicePixelRatio||1;W=canvas.width=innerWidth*PR;H=canvas.height=innerHeight*PR;canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.setTransform(1,0,0,1,0,0);ctx.scale(PR,PR);center={x:innerWidth/2,y:innerHeight/2}}
    window.addEventListener('resize',resize);resize();

    // Partículas 3D proyectadas (pseudo-3D)
    const COUNT=200; // densidad de partículas
    const DEPTH=1500; // profundidad de la escena
    const particles=[];

    function randRange(min,max){return Math.random()*(max-min)+min}

    for(let i=0;i<COUNT;i++){
      particles.push({
        x:randRange(-800,800),
        y:randRange(-450,450),
        z:randRange(0,DEPTH),
        r:randRange(1.2,2.8),
        vx:randRange(-0.02,0.02),
        vy:randRange(-0.02,0.02),
        vz:randRange(-0.3,-0.05), // se acercan al observador
      })
    }

    function project(p){
      // perspectiva simple
      const perspective= 500 / (p.z+1);
      return {
        x: center.x + (p.x + (mouse.x-center.x)*0.06) * perspective,
        y: center.y + (p.y + (mouse.y-center.y)*0.06) * perspective,
        s: Math.max(0.2, perspective*0.8)
      }
    }

    function draw(){
      ctx.clearRect(0,0,innerWidth,innerHeight);
      // fondo sutil radial
      const grd=ctx.createRadialGradient(center.x,center.y,0,center.x,center.y,Math.max(innerWidth,innerHeight));
      grd.addColorStop(0,'rgba(200,160,79,0.08)');
      grd.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=grd;ctx.fillRect(0,0,innerWidth,innerHeight);

      // partículas
      for(const p of particles){
        p.x+=p.vx; p.y+=p.vy; p.z+=p.vz - scrollFactor*0.6; // scroll empuja profundidad
        // reciclaje
        if(p.z<1){p.x=randRange(-800,800);p.y=randRange(-450,450);p.z=DEPTH}
        if(p.x<-900) p.x=900; if(p.x>900) p.x=-900; if(p.y<-600) p.y=600; if(p.y>600) p.y=-600;

        const pr=project(p);
        // brillo dorado
        ctx.beginPath();
        ctx.fillStyle='rgba(200,160,79,'+Math.min(0.95,0.35+pr.s*0.4)+')';
        ctx.shadowColor='rgba(200,160,79,0.6)';
        ctx.shadowBlur=12*pr.s;
        ctx.arc(pr.x,pr.y,p.r*pr.s,0,Math.PI*2);
        ctx.fill();
      }

      // líneas entre puntos cercanos (constelación)
      ctx.shadowBlur=0; ctx.globalAlpha=0.55; ctx.strokeStyle='rgba(200,160,79,0.35)';
      for(let i=0;i<particles.length;i++){
        const a=project(particles[i]);
        for(let j=i+1;j<i+12 && j<particles.length;j++){
          const b=project(particles[j]);
          const dx=a.x-b.x, dy=a.y-b.y; const d=dx*dx+dy*dy;
          if(d< (110*110)){
            ctx.lineWidth=0.6; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
          }
        }
      }
      ctx.globalAlpha=1;

      t+=0.01; requestAnimationFrame(draw);
    }

    // interacción
    window.addEventListener('mousemove',(e)=>{mouse.x=e.clientX;mouse.y=e.clientY});
    window.addEventListener('touchmove',(e)=>{if(e.touches[0]){mouse.x=e.touches[0].clientX;mouse.y=e.touches[0].clientY}});
    window.addEventListener('scroll',()=>{ // mapea desplazamiento sobre hero
      const hero=document.getElementById('hero');
      const rect=hero.getBoundingClientRect();
      const vis=1-Math.min(1,Math.max(0,-rect.top/rect.height));
      scrollFactor=(1-vis);
    });

    draw();