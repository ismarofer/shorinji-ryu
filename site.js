/* Portada, páginas de sección y presentación de los capítulos de Kihon y Kobudo.
   (Los capítulos de Karate están en karate.js.) */
(()=>{
'use strict';
const h=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const plain=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const CH={
  'saludo':['礼法','Cómo se saluda de pie y de rodillas.'],
  'posturas':['立ち方','Posiciones de espera y posiciones básicas.'],
  'paradas':['受け','Bloqueos y paradas, uno a uno.'],
  'puno':['突き','Los golpes de puño.'],
  'mano':['打ち','Golpes con la mano abierta y otras superficies.'],
  'codo':['猿臂','Golpes de codo.'],
  'pie':['蹴り','Patadas: cómo se lanzan y con qué se golpea.'],
  'kihon-kumite':['組手','El combate convenido entre Tori y Uke.'],
  'saludo-kata':['型の礼','Cómo se abre y se cierra un kata.'],
  'bo-historia':['棒術','De dónde viene el bastón largo.'],
  'bo-sujecion':['握り','El agarre del bo.'],
  'bo-guardias':['構え','Las posiciones de guardia.'],
  'bo-ataques':['打ち','Golpes y estocadas, por altura.'],
  'bo-paradas':['受け','Las defensas con el bo.'],
  'bo-defensas':['護身','Secuencias de defensa y saludo.'],
  'bo-grados':['段位','Qué se pide en cada grado.']
};
/* armas de kobudo: [kanji, nombre]. Un arma nueva en index.json aparece sola. */
const ARMS={bo:['棒','Bo'],jo:['杖','Jo'],sai:['釵','Sai'],tonfa:['旋棍','Tonfa'],tan:['短棒','Tan bo'],kama:['鎌','Kama'],nunchaku:['双節棍','Nunchaku']};
const arm=w=>ARMS[w]||['武器',w[0].toUpperCase()+w.slice(1)];
const BRK={shorin:'首里',tomari:'泊',naha:'那覇'};

const hero=(ghost,eyebrow,title,sub,extra)=>`<header class="kx-hero"><span class="kx-ghost" lang="ja" aria-hidden="true">${ghost}</span><div class="eyebrow">${eyebrow}</div><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}${extra||''}</header>`;
const tile=(href,kanji,title,text)=>`<a href="${href}"><b lang="ja" aria-hidden="true">${kanji}</b><strong>${esc(title)}</strong><span>${esc(text)}</span></a>`;
const kataCard=(k,sub)=>`<a class="kcard" href="#k-${k.slug}" data-n="${esc(plain(k.name))}">${k.thumb?`<span class="ph"><img loading="lazy" src="${k.thumb}" alt=""></span>`:''}<strong>${esc(k.name)}</strong><small>${sub}</small></a>`;

window.SITE={
  arm,
  home(I){
    const tec=I.chapters.filter(c=>c.group==='tec').length;
    const S=[['karate','空手','Karate','El arte, el dojo, el léxico, los grados y las escuelas.','12 capítulos'],
      ['kihon','基本','Kihon','Saludo, posiciones, defensas, ataques y kumite.',tec+' capítulos'],
      ['kata','型','Kata','Movimiento a movimiento, con reproductor y bunkai.',I.katas.length+' katas'],
      ['kobudo','古武道','Kobudo','Técnica y katas de las armas tradicionales.',(I.kobudo||[]).length+' katas']];
    const pick=I.katas.filter(k=>k.thumb).slice(0,12);
    return `<div class="home-hero"><span class="ghost" lang="ja" aria-hidden="true">少林寺流</span>
      <p class="over">Butoku-kai · Okinawa</p><h1>Shorinji-Ryu</h1>
      <p class="tag">La escuela del templo del pequeño bosque.</p>
      <div class="hero"><div class="searchbox" role="search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="hq" type="search" placeholder="Buscar kata, técnica, término…" aria-label="Buscar" autocomplete="off" spellcheck="false"></div>
      <div class="res" id="hres" hidden aria-live="polite"></div></div></div>
      <nav class="doors" aria-label="Secciones">${S.map(([id,k,t,d,n])=>`<a href="#${id}"><b lang="ja" aria-hidden="true">${k}</b><strong>${t}</strong><span>${d}</span><em>${n}</em></a>`).join('')}</nav>
      <h2 class="kx-group">Katas básicos</h2>
      <div class="kstrip">${pick.map(k=>kataCard(k,k.n+' movimientos')).join('')}</div>`;
  },
  hub(id,I,BR){
    const chs=g=>I.chapters.filter(c=>c.group===g);
    const tiles=l=>`<div class="kx-hub">${l.map(c=>tile('#t-'+c.id,(CH[c.id]||['道'])[0],c.title,(CH[c.id]||['',''])[1])).join('')}</div>`;
    if(id==='kihon')return hero('基本','Tomo II · Técnica y kumite','Kihon','La técnica básica, de la postura al combate convenido.')+`<h2 class="kx-group">Capítulos</h2>${tiles(chs('tec'))}`;
    if(id==='kata'){
      const by=b=>I.katas.filter(k=>k.branch===b).sort((x,y)=>x.name.localeCompare(y.name,'es'));
      return hero('型','Tomos II, III y IV','Kata',`${I.katas.length} katas agrupados por escuela.`)+
        `<div class="kx-filter"><input id="kf" type="search" placeholder="Filtrar katas…" aria-label="Filtrar katas" autocomplete="off"><span id="kfn" aria-live="polite">${I.katas.length} katas</span></div>`+
        Object.keys(BR).map(b=>`<section class="kbranch"><h2 class="kx-group"><i lang="ja">${BRK[b]||''}</i>${BR[b].name}</h2><p class="sub">${BR[b].d}</p><div class="kgal">${by(b).map(k=>kataCard(k,`${k.n} mov.${k.nb?' · bunkai':''}`)).join('')}</div></section>`).join('');
    }
    const K=I.kobudo||[],arms=[...new Set(K.map(k=>k.weapon))];
    return hero('古武道','Armas de Okinawa y Japón','Kobudo','Las armas tradicionales: técnica y katas en el orden del programa de grados.')+
      `<h2 class="kx-group">Bo · técnica</h2>${tiles(chs('kob'))}`+
      arms.map(w=>`<h2 class="kx-group"><i lang="ja">${arm(w)[0]}</i>${arm(w)[1]} · katas</h2><div class="klist">${K.filter(k=>k.weapon===w).map(k=>`<a href="#k-${k.slug}" style="--belt:${belt(k.grade)}"><i></i><strong>${esc(k.name)}</strong><small>${esc(k.grade)} · ${k.n} mov.</small></a>`).join('')}</div>`).join('');
  },
  wireHub(root){
    const f=root.querySelector('#kf');if(!f)return;
    f.oninput=()=>{
      const q=plain(f.value.trim());let n=0;
      for(const s of root.querySelectorAll('.kbranch')){let k=0;for(const a of s.querySelectorAll('.kcard')){a.hidden=!a.dataset.n.includes(q);if(!a.hidden)k++}s.hidden=!k;n+=k}
      root.querySelector('#kfn').textContent=n+(n===1?' kata':' katas');
    };
  },
  /* cabecera de la página de un kata: envuelve lo ya pintado */
  kataHero(main,meta){
    const head=h('header','kx-hero kata-hero');
    const ghost=meta.weapon?arm(meta.weapon)[0]:BRK[meta.branch]||'型';
    head.innerHTML=`<span class="kx-ghost" lang="ja" aria-hidden="true">${ghost}</span>`;
    const parts=['.eyebrow','h1','.intro','.more','.chips'].map(s=>main.querySelector(':scope>'+s)).filter(Boolean);
    main.prepend(head);head.append(...parts);
  },
  chapter(id,article,ctx){
    const main=article.parentNode,m=CH[id];if(!m)return;
    const kob=id.startsWith('bo-');
    main.querySelector(':scope>.eyebrow')?.remove();main.querySelector(':scope>h1')?.remove();
    article.insertAdjacentHTML('beforebegin',hero(m[0],`<a href="#${kob?'kobudo':'kihon'}">${kob?'Kobudo · Bo':'Kihon'}</a>${kob?'':' · '+ctx.grp}`,esc(ctx.title),m[1]));
    article.classList.add('kx','tx');
    const heads=[...article.querySelectorAll(':scope>h2')];
    if(heads.length>2){
      const nav=h('nav','kx-toc tx-toc',heads.map((x,i)=>`<button type="button" data-i="${i}">${esc(x.textContent)}</button>`).join(''));
      nav.onclick=e=>{const b=e.target.closest('button');if(b)heads[b.dataset.i].scrollIntoView({behavior:'smooth'})};
      article.before(nav);
    }
    /* una lista que solo numera pasos se ve como secuencia */
    article.querySelectorAll(':scope>ol').forEach(o=>o.classList.add('tx-steps'));
    article.querySelectorAll('dl').forEach(dl=>{
      const g=h('div','tx-terms');
      for(const dt of [...dl.querySelectorAll('dt')]){const c=h('div');const dd=dt.nextElementSibling;c.append(dt,dd);g.appendChild(c)}
      dl.replaceWith(g);
    });
  }
};
function belt(g){return /5/.test(g)&&/kyu/.test(g)?'#f2c618':/4/.test(g)&&/kyu/.test(g)?'#ee7d1a':/3/.test(g)&&/kyu/.test(g)?'#2f8f4e':/2/.test(g)&&/kyu/.test(g)?'#2560b8':/kyu/.test(g)?'#7a4a2a':'#16171b'}
})();
