/* Presentación de las secciones de Karate.
   Los textos siguen en data/t-*.json; aquí solo se reorganiza el DOM ya pintado.
   Los organigramas (antes imágenes) se dibujan a partir de CHARTS. */
(()=>{
'use strict';
const META={
  'que-es':   {k:'空手',   d:'Manos vacías: qué es, qué valor tiene y de dónde viene.'},
  'butoku-kai':{k:'武徳会', d:'La organización, su enseñanza y la vida de O-sensei Richard Kim.'},
  'dojo-kun': {k:'道場訓', d:'Los cinco preceptos que se repiten en el dojo.'},
  'dominarse':{k:'克己',   d:'Tu primer adversario eres tú mismo.'},
  'normas':   {k:'礼',     d:'Saludo, puntualidad, silencio, higiene y combate.'},
  'espiritu': {k:'心技',   d:'Por qué técnica y espíritu no existen por separado.'},
  'kata':     {k:'型',     d:'Para qué sirve, cómo se ejecuta y las etapas Shu, Ha, Ri.'},
  'entrenar': {k:'稽古',   d:'Plan para practicar a diario por tu cuenta.'},
  'sabiduria':{k:'道',     d:'El cuento del príncipe y las tres puertas.'},
  'lexico':   {k:'言葉',   d:'El vocabulario japonés, con filtro y los números.'},
  'grados':   {k:'段位',   d:'Qué se pide para cada cinturón.'},
  'normativa-rfek':{k:'審査', d:'Exámenes de cinturón negro y dan en la federación española.'},
  'escuelas': {k:'流派',   d:'El árbol de maestros y alumnos de cada escuela.'}
};
const GROUPS=[['El arte',['que-es','espiritu','kata','sabiduria']],
  ['El dojo',['butoku-kai','dojo-kun','normas','dominarse','entrenar']],
  ['Referencia',['lexico','grados','normativa-rfek','escuelas']]];

const h=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const txt=e=>e.textContent.replace(/\s+/g,' ').trim();
const plain=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const find=(root,sel,re)=>[...root.querySelectorAll(sel)].find(e=>re.test(txt(e)));

/* Parte el artículo en <section> por cada h2 */
function sections(a){
  const out=[];let cur=null;
  for(const n of [...a.childNodes]){
    if(n.nodeName==='H2'){cur=h('section','kx-sec');a.insertBefore(cur,n);out.push(cur)}
    if(cur)cur.appendChild(n);
  }
  return out;
}
const quote=(p,cls)=>{if(p)p.classList.add(cls||'kx-quote')};
function wrap(nodes,cls,tag){const w=h(tag||'div',cls);nodes[0].before(w);w.append(...nodes);return w}
/* h3/negrita + lo que le sigue → tarjeta */
function cards(root,isHead,cls){
  const kids=[...root.children];const out=[];let c=null;
  for(const n of kids){
    if(isHead(n)){c=h('div',cls);n.before(c);c.appendChild(n);out.push(c)}
    else if(c){if(/^H[23]$/.test(n.tagName))c=null;else c.appendChild(n)}
  }
  return out;
}
const boldHead=n=>n.tagName==='P'&&n.children.length===1&&n.firstElementChild.tagName==='STRONG'&&txt(n)===txt(n.firstElementChild);

/* ---------- decoradores por capítulo ---------- */
const DEC={
  'que-es'(a){
    const ps=a.querySelectorAll(':scope>p');
    const def=h('div','kx-def',`<div><b lang="ja">空</b><span>KARA</span><small>vacío</small></div><i>+</i><div><b lang="ja">手</b><span>TE</span><small>manos</small></div><i>=</i><div class="r"><b lang="ja">空手</b><span>KARATE</span><small>manos vacías</small></div>`);
    a.prepend(def);ps[0].classList.add('kx-lead');
    const [valor,hist]=sections(a);
    quote(valor.querySelector('p'));
    quote(find(valor,'p',/^El Budo es también/),'kx-callout');
    /* historia como línea del tiempo */
    const marks=[[/^La India/,'Orígenes','India'],[/^Bajo su dirección/,'Bodhidharma','China · Shaolin'],[/^Durante la dinastía/,'589–618','Los monjes combatientes'],[/^En 1609/,'1609','Okinawa-te'],[/^Cuando la isla/,'Invasiones','Influencia china y japonesa'],[/^A principios del siglo/,'Siglo XX','Funakoshi Gichin'],[/^En Japón, todos/,'1922','La gran demostración'],[/^Al final de la guerra/,'1947','El resurgir'],[/^Al principio solo/,'Después','Nacen las escuelas']];
    const tl=h('ol','kx-time');let li=null;
    for(const p of [...hist.querySelectorAll(':scope>p')]){
      const m=marks.find(m=>m[0].test(txt(p)));
      if(m||!li){li=h('li',null,`<div class="when">${m?m[1]:''}</div><h3>${m?m[2]:''}</h3>`);tl.appendChild(li)}
      li.appendChild(p);
    }
    hist.appendChild(tl);
  },
  'butoku-kai'(a){
    a.querySelector('p').classList.add('kx-lead');
    a.prepend(h('div','kx-facts',`<div><b>781–805</b>el emperador Kanmu lo crea</div><div><b>1895</b>se constituye en Kioto</div><div><b>1959</b>nace el Zen Bei Butoku-kai</div>`));
    const s=sections(a);
    const by=re=>s.find(x=>re.test(txt(x.querySelector('h2'))));
    by(/emblema/).querySelector('ul').className='kx-tiles';
    const sh=by(/Shorinji/),ul=sh.querySelector('ul');
    ul.className='kx-kanji';
    [...ul.children].forEach((li,i)=>li.prepend(h('b',null,'少林寺流'[i])));
    const kim=by(/Richard Kim/),list=kim.querySelector('ul');
    list.className='kx-time kx-bio';
    for(const li of list.children){
      const year=li.querySelector('strong');if(year){year.className='when';year.textContent=year.textContent.replace(/\.$/,'')}
      const em=[...li.children].find(c=>c.tagName==='EM'&&/\(\d{4}|Sawai/.test(c.textContent));
      if(em){
        const d=h('details','kx-master');d.appendChild(h('summary',null,`Quién fue ${em.textContent.replace(/:$/,'')}`));
        const body=h('p');let n=em.nextSibling;while(n){const nx=n.nextSibling;body.appendChild(n);n=nx}
        body.innerHTML=body.innerHTML.replace(/^[\s,:]*(?:conocido)/,'Conocido').replace(/^[\s:]+/,'');
        const b=body.textContent;if(b)body.firstChild.textContent=body.firstChild.textContent.replace(/^\s*\S/,c=>c.toUpperCase());
        em.remove();d.appendChild(body);li.appendChild(d);
      }
    }
  },
  'dojo-kun'(a){
    const ol=a.querySelector('ol');ol.className='kx-precepts';
    const s=sections(a);
    [...ol.children].forEach((li,i)=>{
      const b=h('button',null,`<b lang="ja">${'一二三四五'[i]}</b><span>${li.innerHTML}</span>`);
      b.type='button';b.onclick=()=>s[i].scrollIntoView({behavior:'smooth'});li.replaceChildren(b);
    });
    s.forEach((sec,i)=>{const t=sec.querySelector('h2');t.innerHTML=t.innerHTML.replace(/^\d\.\s*/,'');t.prepend(h('b','kx-num','一二三四五'[i]));quote(sec.querySelector('p'),'kx-lead')});
    const st=s[2]&&s[2].querySelector('ul');if(st)st.className='kx-stages';
    quote(find(a,'p',/^Sé humilde/));
  },
  'dominarse'(a){
    const ps=a.querySelectorAll('p');ps[0].classList.add('kx-lead');
    const key=find(a,'p',/^Ya lo has entendido/);
    if(key)key.before(h('blockquote','kx-big','Tu primer adversario eres tú mismo.'));
    const mid=find(a,'p',/^En competición/),def=find(a,'p',/^En defensa personal/);
    for(const [p,t] of [[mid,'En competición'],[def,'En defensa personal'],[find(a,'p',/^El miedo es una/),'El miedo'],[find(a,'p',/^Para alcanzar/),'La meditación']])
      if(p)p.before(h('h3','kx-kicker',t));
  },
  'normas'(a){
    const ICON={saludo:'礼',puntualidad:'時',silencio:'静',higiene:'清',seguridad:'守',seiza:'座',combate:'組','espiritu':'心'};
    for(const sec of sections(a)){
      const cs=cards(sec,boldHead,'kx-card');
      for(const c of cs){const t=c.firstElementChild,k=plain(txt(t)).replace(/^(el|la) /,'');
        const key=Object.keys(ICON).find(x=>k.includes(x));t.className='kx-card-h';if(key)t.prepend(h('b',null,ICON[key]))}
      if(cs.length){const g=h('div','kx-grid');cs[0].before(g);g.append(...cs)}
    }
    quote(find(a,'p',/^Respetar estas pocas/),'kx-callout');
  },
  'espiritu'(a){
    a.querySelector('p').classList.add('kx-lead');
    quote(find(a,'p',/^Técnica y espíritu son/));
    quote(find(a,'p',/^El espíritu libre se vuelve/));
    quote(find(a,'p',/^El arte marcial es, por tanto/),'kx-callout');
    const three=find(a,'p',/tres etapas: obediencia/);
    if(three)three.after(h('div','kx-steps',`<div><b>1</b>Obediencia<small>seguir al sensei hasta el shodan</small></div><div><b>2</b>Independencia<small>el fondo empieza a revelarse</small></div><div><b>3</b>Trascendencia<small>el dominio, que pocos alcanzan</small></div>`));
    const doo=find(a,'p',/^Do significa/);
    if(doo)doo.before(h('div','kx-mark',`<b lang="ja">道</b><span>Do, la vía</span>`));
  },
  'kata'(a){
    a.querySelector('p').classList.add('kx-lead');
    quote(find(a,'p',/^El primer fin del kata/),'kx-callout');
    const s=sections(a);
    const last=s[s.length-1],ul=last.querySelector('ul');
    ul.className='kx-shuhari';
    [...ul.children].forEach((li,i)=>li.prepend(h('b',null,'守破離'[i])));
    const how=s[0],ps=[...how.querySelectorAll(':scope>p')];
    const heads=[[/^Ejecuta los/,'Energía y postura'],[/^Antiguamente, el kiai/,'El kiai'],[/^Mantente en todo/,'La mente'],[/^La mirada/,'La mirada'],[/^Es indispensable armonizar/,'La respiración']];
    for(const p of ps){const m=heads.find(x=>x[0].test(txt(p)));if(m){p.before(h('h3','kx-kicker',m[1]))}}
  },
  'entrenar'(a){
    const ps=a.querySelectorAll(':scope>p');ps[0].classList.add('kx-lead');
    const s=sections(a);
    a.querySelector('.kx-sec').before(h('nav','kx-toc',s.map((x,i)=>`<button type="button" data-i="${i}"><b>${i+1}</b>${txt(x.querySelector('h2')).replace(/^\d\.\s*/,'')}</button>`).join('')));
    a.querySelector('.kx-toc').onclick=e=>{const b=e.target.closest('button');if(b)s[b.dataset.i].scrollIntoView({behavior:'smooth'})};
    s.forEach((sec,i)=>{const t=sec.querySelector('h2');t.textContent=t.textContent.replace(/^\d\.\s*/,'');t.prepend(h('b','kx-num',String(i+1)))});
    /* A1, A2… → tarjetas */
    for(const sec of s.slice(0,2)){
      const isH=n=>n.tagName==='P'&&n.firstElementChild&&n.firstElementChild.tagName==='STRONG'&&/^[AB]\d/.test(txt(n));
      const cs=cards(sec,isH,'kx-card');
      for(const c of cs){const p=c.firstElementChild,st=p.firstElementChild,m=st.textContent.match(/^([AB]\d)\.\s*(.*?)\.?$/);
        const head=h('p','kx-card-h',`<b>${m[1]}</b><strong>${m[2]}</strong>`);st.remove();p.before(head);if(!txt(p))p.remove()}
      let run=[];for(const c of [...sec.children,null]){
        if(c&&c.classList.contains('kx-card'))run.push(c);else if(run.length){const g=h('div','kx-grid');run[0].before(g);g.append(...run);run=[]}
      }
    }
    if(s[2])s[2].querySelector('ul').className='kx-tiles';
    if(s[3]){const ul=s[3].querySelector('ul');if(ul)ul.className='kx-day'}
    const end=find(a,'p',/^En conclusión/);quote(end,'kx-callout');
  },
  'sabiduria'(a){
    a.classList.add('kx-tale');
    a.prepend(h('p','kx-sub','Un cuento sobre tres puertas, a la ida y a la vuelta.'));
    const N=['primera','segunda','tercera'];
    for(const p of [...a.querySelectorAll('p')]){
      const t=txt(p);
      if(t.startsWith('—'))p.classList.add('kx-say');
      const m=t.match(/«((?:CAMBIA|ACEPTA|ACÉPTATE|CÁMBIATE)[^»]*)»/);
      if(m){
        const back=/^AC/.test(m[1]);
        const idx=/MUNDO/.test(m[1])?0:/DEMÁS/.test(m[1])?1:2;
        p.after(h('div','kx-door'+(back?' back':''),`<span>${N[idx]} puerta · ${back?'la vuelta':'la ida'}</span><b>${m[1]}</b>`));
      }
      if(/^—(Es la (primera|segunda|tercera) sabiduría)/.test(t)||/^—Está bien —dijo .*Es la (primera|segunda) sabiduría/.test(t))p.classList.add('kx-wisdom');
    }
    a.querySelector('p:not(.kx-sub)').classList.add('kx-first');
  },
  'lexico'(a){
    const [words,nums]=a.querySelectorAll('table');
    const list=[...words.querySelectorAll('tbody tr')].map(tr=>[...tr.children].map(td=>txt(td))).sort((x,y)=>x[0].localeCompare(y[0],'es'));
    const bar=h('div','kx-filter',`<input type="search" placeholder="Filtrar: patada, mano, ascendente…" aria-label="Filtrar el léxico" autocomplete="off"><span aria-live="polite">${list.length} términos</span>`);
    const box=h('div','kx-lex');let L='',ul=null;
    for(const [w,m] of list){
      if(w[0]!==L){L=w[0];const g=h('section',null,`<h3>${L}</h3>`);ul=h('ul');g.appendChild(ul);box.appendChild(g)}
      const li=h('li');li.append(h('b'),h('span'));li.firstChild.textContent=w;li.lastChild.textContent=m;ul.appendChild(li);
    }
    const none=h('p','kx-none','Ningún término coincide.');none.hidden=true;
    words.closest('.tablewrap').replaceWith(bar,box,none);
    bar.firstChild.oninput=e=>{
      const q=plain(e.target.value.trim());let n=0;
      for(const g of box.children){let k=0;for(const li of g.querySelectorAll('li')){const ok=plain(txt(li.firstChild)+' '+txt(li.lastChild)).includes(q);li.hidden=!ok;if(ok)k++}g.hidden=!k;n+=k}
      bar.lastChild.textContent=n+(n===1?' término':' términos');none.hidden=!!n;
    };
    const num=h('ol','kx-nums');const K='一二三四五六七八九十';
    [...nums.querySelectorAll('tbody td')].forEach((td,i)=>{const [n,w]=txt(td).split('·').map(s=>s.trim());num.appendChild(h('li',null,`<b lang="ja">${K[i]}</b><strong>${w}</strong><small>${n}</small>`))});
    nums.closest('.tablewrap').replaceWith(num);
  },
  'grados'(a,ctx){
    const BELT=[['#f2c618','5.º kyu'],['#ee7d1a','4.º kyu'],['#2f8f4e','3.er kyu'],['#2560b8','2.º kyu'],['#7a4a2a','1.er kyu'],['#16171b','1.er dan'],['#16171b','2.º dan'],['#16171b','3.er dan'],['#16171b','4.º dan'],['#16171b','5.º dan'],['#16171b','6.º dan +']];
    const s=sections(a),table=s.pop(),rail=h('nav','kx-belts');
    a.prepend(rail);
    const all=h('button','kx-all','Abrir todos');all.type='button';
    s.forEach((sec,i)=>{
      const t=sec.querySelector('h2'),[title,belt]=t.textContent.split('·').map(x=>x.trim());
      const d=h('details','kx-grade');d.style.setProperty('--belt',BELT[i][0]);d.open=i===0;
      if(i>4&&i<10)d.style.setProperty('--stripes',i-4);
      const sum=h('summary');t.innerHTML=`<span class="belt" aria-hidden="true">${i>4&&i<10?'<i></i>'.repeat(i-4):''}</span><span class="g">${title}${belt?`<small>${belt}</small>`:''}</span>`;
      sum.appendChild(t);const body=h('div','body');body.append(...sec.childNodes);d.append(sum,body);sec.replaceWith(d);
      for(const p of body.querySelectorAll(':scope>p')){
        if(p.children[0]&&p.children[0].tagName==='STRONG'&&p.firstChild===p.children[0])p.classList.add('kx-field');
        if(p.children.length===1&&p.firstElementChild.tagName==='EM'&&i<10)p.className='kx-when';
      }
      linkKatas(body,ctx.katas);
      const b=h('button',null,`<i style="background:${BELT[i][0]}"></i>${BELT[i][1]}`);b.type='button';
      b.onclick=()=>{d.open=true;d.scrollIntoView({behavior:'smooth'})};rail.appendChild(b);
    });
    all.onclick=()=>{const ds=a.querySelectorAll('details.kx-grade'),open=all.textContent==='Abrir todos';ds.forEach(d=>d.open=open);all.textContent=open?'Cerrar todos':'Abrir todos'};
    rail.appendChild(all);
    table.querySelector('.tablewrap').classList.add('kx-table');
  },
  'normativa-rfek'(a,ctx){
    const BELT={'Cinturón negro':0,'1.er dan':1,'2.º dan':2,'3.er dan':3};
    a.querySelector(':scope>p').classList.add('kx-lead');
    quote(find(a,':scope>p',/^No es el programa/),'kx-callout');
    const rail=h('nav','kx-belts');
    a.querySelector(':scope>h2').before(rail);
    for(const sec of sections(a)){
      const t=sec.querySelector('h2'),title=txt(t);
      if(!(title in BELT))continue;
      const d=h('details','kx-grade');d.style.setProperty('--belt','#16171b');if(BELT[title])d.style.setProperty('--stripes',BELT[title]);
      const sum=h('summary');t.innerHTML=`<span class="belt" aria-hidden="true">${'<i></i>'.repeat(BELT[title])}</span><span class="g">${title}</span>`;
      sum.appendChild(t);const body=h('div','body');body.append(...sec.childNodes);d.append(sum,body);sec.replaceWith(d);
      const b=h('button',null,`<i style="background:#16171b"></i>${title}`);b.type='button';
      b.onclick=()=>{d.open=true;d.scrollIntoView({behavior:'smooth'})};rail.appendChild(b);
    }
    for(const t of a.querySelectorAll('.tablewrap'))t.classList.add('kx-table');
  },
  'escuelas'(a){
    const intro=a.querySelector('p');
    intro.innerHTML='Quién enseñó a quién en las principales escuelas de karate, redibujado a partir de los organigramas del Tomo III. Toca un nombre para resaltar sus maestros y sus alumnos.';
    intro.className='kx-lead';
    const s=sections(a);
    a.querySelector('.kx-sec').before(h('nav','kx-toc',CHARTS.map((c,i)=>`<button type="button" data-i="${i}" style="--c:${c.color}"><b></b>${c.short}</button>`).join('')));
    a.querySelector('.kx-toc').onclick=e=>{const b=e.target.closest('button');if(b)s[b.dataset.i].scrollIntoView({behavior:'smooth'})};
    s.forEach((sec,i)=>{
      const c=CHARTS[i],fig=sec.querySelector('figure');if(!c||!fig)return;
      sec.style.setProperty('--c',c.color);
      const orig=h('details','kx-orig');orig.appendChild(h('summary',null,'Ver el organigrama original (en francés)'));
      fig.before(tree(c),orig);orig.appendChild(fig);
    });
  }
};

/* enlaza los nombres de kata citados en el programa */
function linkKatas(root,katas){
  const map=new Map();
  for(const k of katas){
    map.set(k.name.toLowerCase(),k.slug);
    const m=k.name.match(/^(Itosu|Matsumora|Matsumura|Oyadomari|Yabu|Yara) (.+?)( (shodan|nidan|sandan))?$/i);
    if(m)map.set(`${m[2]} ${m[1]}${m[3]||''}`.toLowerCase(),k.slug);
  }
  for(const p of root.querySelectorAll('p,li')){
    const t=txt(p);if(!/^(Katas?\b|Kobudo|Bo:)/.test(t))continue;
    const names=[...map.keys()].sort((x,y)=>y.length-x.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
    const re=new RegExp('(?<![\\p{L}])('+names.join('|')+')(?![\\p{L}])(?! (?:sai|tonfa|kama|jo)\\b)','giu');
    const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),nodes=[];
    while(w.nextNode())nodes.push(w.currentNode);
    for(const n of nodes){
      const parts=n.data.split(re);if(parts.length<2)continue;
      n.replaceWith(...parts.map((s,i)=>{if(!(i%2))return s;const l=h('a','kx-kata');l.href='#k-'+map.get(s.toLowerCase());l.textContent=s;return l}));
    }
  }
}

/* ---------- organigramas ----------
   nodos: [id, columna, fila, nombres, detalle, tipo]  ·  aristas: 'a>b c' */
const CHARTS=[
 {short:'Precursores',color:'#8a6d3b',n:[
  ['mh',5.6,0,'Matsu Higa'],
  ['wcy',3,1,'Wong Chung Yoh'],['ku',4.3,1,'Kwang-Sahng-Fu|(Kushanku)','† 1790','k'],['tk',5.6,1,'Peichin Takahara','† 1790','k'],
  ['as',0,2,'Ason'],['wz',1,2,'Waishingzan'],['wl',2,2,'Woo-Lu-Chin'],['ch',3,2,'Chatanyara'],['sj',4,2,'Shion-ja'],['sk',5.3,2,'Sakugawa','1733–1815','k'],['iw',6.6,2,'Iwah'],
  ['mt',5.3,3,'Matsumoto'],
  ['tg',0,4,'Tomoyose|Gushi|Sakiyama'],['kh',1.5,4,'Kanryo Higaonna','1845–1915','k'],['to',3,4,'Toguchi'],['km',5,4,'Kosaku Matsumora','1829–1898','k'],['sm',6,4,'Sokon Matsumura','1802–1896','k'],['ms',7,4,'Mae Sato|Yasuri|Kogusuku'],
  ['tm',0,5,'Tomigusuku','rama de Naha-te extinguida'],['na',1.5,5,'Naha-te','','s'],['ni',3,5,'Niigaki'],['po',4,5,'Peichin Oyadomari|Gusukuma|Yamada|Toyama|Kanagusuku|Yahazato|Nakazato','Oyadomari: discípulo interno'],['tt',5,5,'Tomari-te','','s'],['st',6,5,'Shuri-te','','s']],
  e:'mh>tk;wcy>ch;ku>ch sk;tk>sk;as>tg;wz>kh;wl>kh;ch>to;sj>to po km;sk>mt sm;mt>km;iw>sm ms;tg>tm;kh>na;to>ni;km>tt;sm>st'},
 {short:'Shuri-te · Shorin',color:'#b9412c',n:[
  ['sm',2.5,0,'Sokon Matsumura','1792–1896','k'],
  ['it',0,1,'Anko Itosu','1830–1915','k'],['az',1,1,'Anko Azato','1827–1906','k'],['yk',3,1,'Yabu Kentsu','1863–1937','k'],['ch',4,1,'Chomo Hanashiro'],['ry',5,1,'Ryosei Kunaye|Tawada|Peichin Sakihara|Peichin Sakuma|Peichin Kiyuna|Nabe Matsumura'],
  ['ky',2,2,'Chotoku Kyan','1870–1945','k'],
  ['mo',2,3,'Choki Motobu','1871–1929','k'],['hs',5,3,'Homan Soken','1889–1973','k'],
  ['cb',0,4,'Shoshin Chibana','1885–1969 · fundador del Kobayashi ryu','k'],['ar',1,4,'Ankichi Arakaki','1899–1929','k'],['nk',4,4,'Nakaima|Shinken Taira|Kinko Hiroshi'],['fk',5,4,'Fuji Kize|Bizo Shimabuku'],
  ['al',0,5,'Yabe|Takuda|Shiroma Gusukuma|Toyama|Shiroma Shinei|Soryoku Chotei|Hanashiro Chosei|Choto Yamagawa|Moden Yabiku|Mashige Shimpan|Ambun Tokuba|Choki Oshiro'],['ng',2,5,'Shoshin Nagamine','nacido en 1907 · fundador del Matsubayashi ryu','s'],
  ['mb',1,6,'Kenwa Mabuni','1889–1952 · fundador del Shito ryu','s']],
  e:'sm>it az ky yk ch ry;it>ky cb;ky>mo ar;mo>ng;ar>ng;cb>ng al;ch>nk;ry>hs;hs>fk'},
 {short:'Tomari-te',color:'#2e7d6b',n:[
  ['ni',0,0,'Niigaki'],['po',2,0,'Peichin Oyadomari','discípulo interno de Shion-ja'],['km',3,0,'Kosaku Matsumura','1829–1898','k'],
  ['gt',0,1,'Gusukuma Tsunetaka|Hanashiro Chomo'],['ky',1,1,'Chotoku Kyan','1870–1945','k'],['mo',2,1,'Choki Motobu','1871–1944','k'],['ya',3,1,'Kiki Yamazato|Koho Kuba|Kinin Kaneshiro|Kotatsu Iha'],
  ['ar',1.5,2,'Ankichi Arakaki','1899–1929','k'],
  ['al',1.5,3,'Sochin Nagamine|Rentaro Chuma|Jyokei Kusai|Ogimi Choso|Heisuke Oshiro|Taro Shimabukuro|Angi Arakaki']],
  e:'ni>ky;po>ky;km>ky mo ya;gt>ar;ky>ar;mo>ar;ar>al'},
 {short:'Naha-te',color:'#2e4ea3',n:[
  ['it',0,0,'Anko Itosu','1830–1915','k'],['wl',1.3,0,'Woo-Lu-Chin'],['wz',2.7,0,'Waishingzan'],
  ['kh',2,1,'Kanryo Higaonna','1845–1915','k'],['sh',3,1,'Shimabuku (Vemoden)|Kuwae|Arakaki|Nagahama|Gushi|Senaha|Higa (Kuneboya)'],
  ['mb',0,2,'Kenwa Mabuni','1889–1952','k'],['kj',1,2,'Kyoda Juhatsu','1887–1968 · instructor jefe en el Dai Nippon Butoku-kai','k'],['my',2,2,'Chojun Miyagi','1887–1953','k'],['tg',3,2,'Tsunetaka Gusukuma|Shimora|Motoda'],
  ['si',0,3,'Shito ryu','en 1930','s'],['go',2,3,'Goju ryu','en 1929','s']],
  e:'wl>kh;wz>kh sh;it>mb;kh>kj mb my tg;mb>si;my>go'},
 {short:'Shotokan',color:'#6b4c9a',n:[
  ['it',1,0,'Anko Itosu','1832–1916','k'],['az',2,0,'Anko Azato','1827–1906','k'],
  ['gf',1.5,1,'Gichin Funakoshi','1869–1957','k'],
  ['gm',1.5,2,'Makoto Gimma|Genshi Ironishi|Shigeru Egami|Chojin Kuba|Giko Funakoshi|Yoshitaka Funakoshi|Chotoku Maegusuku|Shimoda Takeshi|Isao Obata|Kugiyama|Tatsuo Yamada|Kiroyuri Konishi|Seicho Takagi|Saeki|Hiroshi Noguchi|Yoshida'],['ot',3,2,'Hironori Otsuka','1892–1982 · fundador del Wado ryu','s'],
  ['tj',0,3,'Taiji Kase'],['ka',1,3,'Kamata|Okuyama|Tsutomu Oshima|Harada'],['nk',2,3,'Masatoshi Nakayama|Nishiyama|Okazaki'],['er',3,3,'Eriguchi|Sato|Horiguchi|Suzuki|Ohta|Kimura|Niwa|Wakabayashi|Maeda']],
  e:'it>gf;az>gf;gf>gm ot;gm>tj ka nk;ot>er'},
 {short:'Goju ryu',color:'#a8572a',n:[
  ['my',2,0,'Chojun Miyagi','1887–1953','k'],
  ['yg',0,1,'Meitoku Yagi'],
  ['em',1,2,'Eiichi Miyazato (1921)|Arazato|Sakiyama|Arema|Niizato|Takashi Miyagi|Ejeshi|Tatsuo Shimabuku (1906–1975)|Ryuyu Tomoyose'],['gy',2,2,'Gogen Yamaguchi','Goju ryu japonés','k'],['sh',3,2,'Seiko Higa','1898–1966 · Goju ryu de Okinawa','k'],
  ['uc',2,3,'Uchida|Okamura|Kizaki|Uchiage|Iwagami|Kagawa|Tada|Katano|Moriyama|Kimura|Yamaguchi Gosei|Soneichu'],['fs',3,3,'Fukuchi Seiko|Toguchi Masakichi (Seikichi)|Izumikawa Kanki'],
  ['oy',2,4,'Masutatsu Oyama','fundador del Kyokushinkai','s'],['ik',3,4,'Ichikawa'],
  ['to',3,5,'Tadahiko Ohtsuka']],
  e:'my>yg em gy sh;gy>uc;uc>oy;sh>fs;fs>ik;ik>to'},
 {short:'Shito ryu',color:'#3b7a3a',n:[
  ['it',0,0,'Anko Itosu','1830–1915 · del Shuri-te','k'],['kh',2,0,'Kanryo Higaonna','1845–1915 · del Naha-te','k'],
  ['mb',1,1,'Kenwa Mabuni','1889–1952','s'],
  ['al',1,2,'Mabuni Kenshin (Kenei)|Mabuni Kenzo|Iwata Kanzo|Kensei Kaneshiro|Hayashi Teruo|Sakagami Ryusho|Tomoyori|Watanabe Masaru|Tani (fundador del Shukokai en 1960)'],
  ['nb',0,3,'Nambu']],
  e:'it>mb;kh>mb;mb>al;al>nb'},
 {short:'Uechi ryu',color:'#4a6b7c',n:[
  ['cz',0,0,'Chou-Tzu-Ho|(Shu Shiwa)','','k'],['ku',0,1,'Kambun Uechi','1877–1948','s'],
  ['al',0,2,'Kanei Uechi|Ryuku Tomoyose|Nubunori Takara|Chofuku Kamita|Majamitsu Kanashiro|Tarenobu Uehara|Masenobu Yonaha|Kiyosa Shirado|Seitoazu|Seizaburo Mihaki|Hiroshi Inada|Kiyomatsu Komesu|Kitsuhiko Minowa|Morishige Maeshiro']],
  e:'cz>ku;ku>al'}
];

const COL=164,W=148,GAP=46,NS='http://www.w3.org/2000/svg';
function tree(c){
  const box=h('div','kx-tree'),scroll=h('div','scroll'),stage=h('div','kx-stage'),svg=document.createElementNS(NS,'svg');
  const width=(Math.max(...c.n.map(n=>n[1])))*COL+W;
  stage.style.width=width+'px';stage.appendChild(svg);
  const nodes={};
  const headX=(c.n.find(n=>n[0]==='kh'&&c.short==='Precursores')||c.n.find(n=>n[5]==='k'&&n[2]<2)||c.n[0])[1];
  for(const [id,x,row,names,sub,kind] of c.n){
    const b=h('button','node'+(kind==='s'?' school':kind==='k'?' key':''));b.type='button';
    const list=names.split('|');
    const ul=h('span','names'+(list.length>2?' many':''));
    for(const n of list)ul.appendChild(h('span',null,n));
    b.appendChild(ul);if(sub)b.appendChild(h('small',null,sub));
    b.style.left=x*COL+'px';stage.appendChild(b);nodes[id]={b,x,row,up:[],down:[]};
  }
  const edges=[];
  for(const g of c.e.split(';')){const [from,to]=g.split('>');for(const t of to.split(' ')){
    const p=document.createElementNS(NS,'path');svg.appendChild(p);edges.push({a:from,b:t,p});nodes[from].down.push(t);nodes[t].up.push(from)}}
  const layout=()=>{
    const rows=[];for(const n of Object.values(nodes))rows[n.row]=Math.max(rows[n.row]||0,n.b.offsetHeight);
    const top=[];let y=4;rows.forEach((hh,i)=>{top[i]=y;y+=hh+GAP});
    for(const n of Object.values(nodes)){n.top=top[n.row];n.b.style.top=n.top+'px'}
    const H=y-GAP+4;stage.style.height=H+'px';svg.setAttribute('width',width);svg.setAttribute('height',H);
    for(const {a,b,p} of edges){
      const s=nodes[a],t=nodes[b],x1=s.x*COL+W/2,y1=s.top+s.b.offsetHeight,x2=t.x*COL+W/2,y2=t.top-3;
      const bend=Math.min(GAP,(y2-y1)/2);
      p.setAttribute('d',`M${x1} ${y1}C${x1} ${y1+bend} ${x2} ${y2-bend} ${x2} ${y2}`);
    }
  };
  let picked=null;
  stage.addEventListener('click',e=>{
    const el=e.target.closest('.node'),id=el&&Object.keys(nodes).find(k=>nodes[k].b===el);
    picked=id&&id!==picked?id:null;
    const on=new Set();
    if(picked){const walk=(k,dir)=>{on.add(k);nodes[k][dir].forEach(x=>walk(x,dir))};walk(picked,'up');walk(picked,'down')}
    stage.classList.toggle('focus',!!picked);
    for(const [k,n] of Object.entries(nodes)){n.b.classList.toggle('on',on.has(k));n.b.setAttribute('aria-pressed',k===picked)}
    for(const x of edges){const lit=on.has(x.a)&&on.has(x.b);x.p.classList.toggle('on',lit);if(lit)svg.appendChild(x.p)}
  });
  scroll.appendChild(stage);
  const fit=h('button','fit','Ver entero');fit.type='button';
  let whole=null;
  const size=()=>{
    const avail=scroll.clientWidth;if(!avail)return;
    const need=width>avail;fit.hidden=!need;
    const first=whole===null;
    if(first){whole=avail/width>.75;fit.textContent=whole?'Ampliar':'Ver entero'}
    const k=whole&&need?avail/width:1;
    stage.style.transform=k<1?`scale(${k})`:'';
    stage.style.marginBottom=k<1?`${-stage.offsetHeight*(1-k)}px`:'';
    stage.style.marginRight=k<1?`${-width*(1-k)}px`:'';
    stage.style.marginLeft=need?'0':'auto';
    box.classList.toggle('scrolls',need&&!whole);
    /* en pantallas estrechas empieza centrado en la cabeza del árbol */
    if(first&&need&&!whole)scroll.scrollLeft=headX*COL+W/2-avail/2;
  };
  fit.onclick=()=>{whole=!whole;fit.textContent=whole?'Ampliar':'Ver entero';size()};
  box.append(fit,scroll);
  new ResizeObserver(()=>{layout();size()}).observe(scroll);
  document.fonts&&document.fonts.ready.then(()=>{layout();size()});
  return box;
}

/* ---------- barra de progreso de lectura ---------- */
let bar=null;
function progress(){
  const a=document.querySelector('.kx');
  bar.hidden=!a;if(!a)return;
  const r=a.getBoundingClientRect(),total=r.height-innerHeight*.6;
  bar.style.width=Math.max(0,Math.min(1,total>0?(innerHeight*.4-r.top)/total:1))*100+'%';
}
addEventListener('scroll',()=>bar&&progress(),{passive:true});

window.KX={
  has:id=>id in META,
  /* article: .prose ya pintado · ctx: {title, grp, katas} */
  enhance(id,article,ctx){
    const main=article.parentNode;
    const mins=Math.max(1,Math.round(txt(article).split(' ').length/200));
    main.querySelector(':scope>.eyebrow')?.remove();main.querySelector(':scope>h1')?.remove();
    article.before(h('header','kx-hero',`<span class="kx-ghost" lang="ja" aria-hidden="true">${META[id].k}</span><div class="eyebrow"><a href="#karate">Karate</a> · ${id==='normativa-rfek'?'Federación española':ctx.grp}</div><h1></h1><p>${META[id].d}</p>${['lexico','escuelas','grados','normativa-rfek'].includes(id)?'':`<span class="kx-mins">${mins} min de lectura</span>`}`));
    article.previousSibling.querySelector('h1').textContent=ctx.title;
    article.classList.add('kx','kx-'+id);
    try{DEC[id](article,ctx)}catch(e){console.error(e)}
    if(!bar){bar=h('div','kx-progress');document.body.appendChild(bar)}
    requestAnimationFrame(progress);
  },
  hideProgress(){if(bar)bar.hidden=true},
  /* abre lo que esté plegado para que la búsqueda pueda llegar */
  reveal(el){for(let d=el.closest('details');d;d=d.parentElement.closest('details'))d.open=true},
  hub(chapters){
    const by=new Map(chapters.map(c=>[c.id,c]));
    return `<header class="kx-hero kx-hub-hero"><span class="kx-ghost" lang="ja" aria-hidden="true">空手道</span><div class="eyebrow">Tomo II</div><h1>Karate</h1><p>El arte, el dojo y los materiales de consulta.</p></header>`+
      GROUPS.map(([g,ids])=>`<h2 class="kx-group">${g}</h2><div class="kx-hub">${ids.filter(i=>by.has(i)).map(i=>`<a href="#t-${i}"><b lang="ja" aria-hidden="true">${META[i].k}</b><strong>${by.get(i).title.replace(/</g,'&lt;')}</strong><span>${META[i].d}</span></a>`).join('')}</div>`).join('');
  }
};
})();
