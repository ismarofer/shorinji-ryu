/* Formato propio de cada capítulo de Kihon y Kobudo. Los textos siguen en data/t-*.json;
   aquí solo se reorganiza el DOM ya pintado. */
(()=>{
'use strict';
const h=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const txt=e=>e.textContent.replace(/\s+/g,' ').trim();
const key=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/\s*\(.*$/,'').replace(/ o .*$/,'').trim();
const jp=k=>`<span class="jp" lang="ja" aria-hidden="true">${k}</span>`;

/* técnica → [kanji, alturas a las que se refiere el texto: j(odan) c(hudan) g(edan)] */
const T={
 'gedan barai':['下段払い','g'],'age uke jodan':['揚げ受け','j'],'soto uke chudan':['外受け','c'],'uchi uke':['内受け','c'],
 'shuto uke':['手刀受け','jc'],'juji uke':['十字受け','jg'],'morote uke':['諸手受け','c'],'kakiwake uke':['掻き分け受け',''],
 'haishu uke':['背手受け','j'],'haito uke':['背刀受け','jc'],'teisho uke':['底掌受け','jcg'],
 'oi tsuki':['追い突き','jcg'],'gyaku tsuki':['逆突き','jcg'],'tate tsuki':['縦突き',''],'ura tsuki':['裏突き',''],'mawashi tsuki':['回し突き','jc'],
 'kagi tsuki':['鉤突き',''],'mae te tsuki':['前手突き','j'],'age tsuki':['揚げ突き',''],'morote tsuki':['諸手突き',''],'yama tsuki':['山突き','jc'],
 'uraken':['裏拳','jc'],'tetsui uchi':['鉄槌打ち','jcg'],
 'shuto uchi':['手刀打ち','jc'],'haito uchi':['背刀打ち','jc'],'haichu uchi':['背手打ち','j'],'teisho uchi':['底掌打ち','jcg'],'koken uchi':['弧拳打ち','jcg'],
 'nukite':['貫手','jcg'],'hiraken':['平拳',''],'ippon ken':['一本拳',''],'koko':['虎口',''],
 'empi uchi':['猿臂打ち',''],'empi uke':['猿臂受け',''],
 'mae geri':['前蹴り','jc'],'yoko geri':['横蹴り',''],'mawashi geri':['回し蹴り',''],'kin geri':['金蹴り','g'],'fumikomi':['踏み込み','g'],
 'ushiro geri':['後ろ蹴り',''],'ura mawashi geri':['裏回し蹴り','j'],'kakato':['踵落とし','jc'],'mikazuki geri':['三日月蹴り',''],
 'nami gaeshi':['波返し','g'],'tobi geri':['飛び蹴り',''],'gyaku mawashi geri':['逆回し蹴り',''],'hiza geri':['膝蹴り','jcg']
};
/* postura → [kanji, % de peso atrás, % delante] */
const P={'zenkutsu dachi':['前屈',35,65,'30–40 %','60–70 %'],'kokutsu dachi':['後屈',65,35,'60–70 %','30–40 %'],'kiba dachi':['騎馬',50,50],'shiko dachi':['四股',50,50],'neko dachi':['猫足',90,10],
 'sanchin dachi':['三戦'],'kake dachi':['掛け'],'fudo dachi':['不動',50,50],'sagi dachi':['鷺足']};

const LV={j:'Jodan · cara',c:'Chudan · cuerpo',g:'Gedan · bajo'};
/* figura que marca la altura */
const diana=l=>l?`<span class="diana" role="img" aria-label="${[...l].map(x=>LV[x]).join(', ')}"><svg viewBox="0 0 24 44" aria-hidden="true"><circle class="${l.includes('j')?'on':''}" cx="12" cy="7" r="6"/><rect class="${l.includes('c')?'on':''}" x="5" y="15" width="14" height="13" rx="4"/><path class="${l.includes('g')?'on':''}" d="M6 30h12l1 12h-5l-2-8-2 8H5z"/></svg><small>${[...l].map(x=>({j:'jodan',c:'chudan',g:'gedan'})[x]).join('<br>')}</small></span>`:'';

/* fotogramas numerados, ampliables */
let dlg=null;
function zoom(src){
  if(!dlg){dlg=h('dialog','tx-zoom','<img alt="Dibujo ampliado"><button type="button">Cerrar</button>');document.body.appendChild(dlg);dlg.onclick=()=>dlg.close()}
  dlg.querySelector('img').src=src;dlg.showModal();
}
function films(root){
  for(const pl of root.querySelectorAll('.plates')){
    pl.classList.add('film');
    const figs=[...pl.querySelectorAll(':scope>figure')];
    figs.forEach((f,i)=>{
      const img=f.querySelector('img');if(!img)return;
      /* un dibujo dañado no deja un hueco en blanco */
      img.addEventListener('error',()=>f.remove());if(img.complete&&img.src&&!img.naturalWidth)img.decode().catch(()=>f.remove());
      if(figs.length>1)f.appendChild(h('i',null,String(i+1)));
      f.tabIndex=0;f.setAttribute('role','button');f.setAttribute('aria-label','Ampliar dibujo '+(i+1));
      f.onclick=()=>zoom(img.src);f.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();zoom(img.src)}};
    });
  }
}
/* parte el artículo en bloques por cada <tag> */
function split(root,tag,cls){
  const out=[];let cur=null;
  for(const n of [...root.childNodes]){
    if(n.nodeName===tag){cur=h('section',cls);root.insertBefore(cur,n);out.push(cur)}
    else if(tag==='H3'&&n.nodeName==='H2')cur=null;
    if(cur)cur.appendChild(n);
  }
  return out;
}
/* índice con kanji que lleva a cada bloque */
function index(a,list,cls){
  const nav=h('nav','tx-index'+(cls?' '+cls:''));
  for(const [sec,name,kanji] of list){
    const b=h('button',null,`${kanji?jp(kanji):''}<b></b>`);b.type='button';b.querySelector('b').textContent=name;
    b.onclick=()=>sec.scrollIntoView({behavior:'smooth'});nav.appendChild(b);
  }
  a.prepend(nav);return nav;
}
/* «Armado: … / Defensa: …» → dos fases lado a lado */
function phases(root){
  for(const ul of root.querySelectorAll('ul')){
    const li=[...ul.children];
    if(li.length===2&&li.every(x=>x.firstElementChild?.tagName==='STRONG'&&/:$/.test(x.firstElementChild.textContent))){
      ul.className='tx-phases';li.forEach((x,i)=>x.prepend(h('span','n',String(i+1))));
    }
  }
}

/* paradas, puños, manos, codo y pie: una ficha por técnica */
function fichas(a,ctx){
  const secs=split(a,'H2','tec');
  const list=[];
  for(const s of secs){
    const t=s.querySelector('h2'),name=txt(t),info=T[key(name)]||['',''];
    const head=h('header');t.before(head);
    const title=h('div','t');if(info[0])title.innerHTML=jp(info[0]);title.appendChild(t);
    const tags=h('div','tags');
    if(/prohibid[oa] en competici/i.test(s.textContent))tags.appendChild(h('span','tag no','Prohibido en competición'));
    for(const k of ctx.katas){
      if(new RegExp('(?<![\\p{L}])'+k.name+'(?![\\p{L}])','u').test(s.textContent)){const l=h('a','tag');l.href='#k-'+k.slug;l.textContent='Kata '+k.name;tags.appendChild(l)}
    }
    /* «Naihanchi» a secas en el texto */
    if(/kata Naihanchi(?! )/.test(s.textContent)){const l=h('a','tag');l.href='#k-naihanchi-shodan';l.textContent='Kata Naihanchi';tags.appendChild(l)}
    title.appendChild(tags);head.appendChild(title);
    head.insertAdjacentHTML('beforeend',diana(info[1]));
    s.querySelector(':scope>p')?.classList.add('use');
    for(const p of s.querySelectorAll(':scope>p'))if(/^(1, |En guardia; 1|Variante: 1)/.test(txt(p))||/^1, /.test(txt(p)))p.classList.add('legend');
    list.push([s,name,info[0]]);
  }
  phases(a);
  index(a,list);
}

const DEC={
  paradas:fichas,puno:fichas,mano:fichas,pie:fichas,
  codo(a,ctx){
    const ul=a.querySelector('ul');
    fichas(a,ctx);
    if(ul){ul.className='tx-compass';const ar={delante:'➜',arriba:'↑',abajo:'↓','atrás':'←',Lateral:'↔'};
      for(const li of ul.children){const k=Object.keys(ar).find(k=>txt(li).includes(k));li.prepend(h('b',null,ar[k]||'•'))}}
  },
  posturas(a){
    const intro=a.querySelector('ol'),plates=intro.nextElementSibling;
    const K=['閉足','結び','稽古','八字'],figs=[...plates.querySelectorAll('figure')];
    const g=h('div','tx-ready');
    [...intro.children].forEach((li,i)=>{const c=h('div');if(figs[i])c.appendChild(figs[i]);c.insertAdjacentHTML('beforeend',jp(K[i]));const p=h('p');p.append(...li.childNodes);c.appendChild(p);g.appendChild(c)});
    plates.classList.remove('plates');g.classList.add('plates','keep');intro.replaceWith(g);plates.remove();
    const secs=split(a,'H3','tec stance'),list=[];
    for(const s of secs){
      const t=s.querySelector('h3'),name=txt(t),info=P[key(name)]||[''];
      const head=h('header');t.before(head);const title=h('div','t',info[0]?jp(info[0]):'');title.appendChild(t);head.appendChild(title);
      if(info[1]!=null)head.insertAdjacentHTML('beforeend',`<div class="weight" role="img" aria-label="Reparto del peso: ${info[3]||info[1]+' %'} atrás, ${info[4]||info[2]+' %'} delante"><small>Reparto del peso</small><span><i style="width:${info[1]}%">${info[3]||info[1]+' %'}</i><i style="width:${info[2]}%">${info[4]||info[2]+' %'}</i></span><em><b>atrás</b><b>delante</b></em></div>`);
      list.push([s,name,info[0]]);
    }
    index(a,list);
  },
  saludo(a){
    const secs=split(a,'H2','tx-block');
    const s=secs[1];
    const ul=s.querySelector('ul');ul.className='tx-calls';
    const K={SEIZA:'正座','SHOMEN NI REI':'正面に礼','SENSEI NI REI':'先生に礼','SEMPAI NI REI':'先輩に礼','OTAGAI NI REI':'お互いに礼'};
    for(const li of ul.children){const k=txt(li.querySelector('strong'));li.prepend(h('span','jp',K[k]||''))}
    /* el paso a paso, con un dibujo por paso */
    const p=[...s.querySelectorAll(':scope>p')].find(p=>/^Paso a paso/.test(txt(p)));
    let film=p?.nextElementSibling;
    if(p&&film?.classList.contains('plates')){
      const parts=txt(p).replace(/^Paso a paso:\s*/,'').replace(/\.$/,'').split(';').map(x=>x.trim()),figs=[...film.querySelectorAll('figure')];
      if(parts.length===figs.length){
        const ol=h('ol','tx-pasos plates keep');
        parts.forEach((t,i)=>{const li=h('li');li.appendChild(figs[i]);const c=h('p');c.textContent=t.replace(/^\d,\s*/,'').replace(/^./,x=>x.toUpperCase());li.append(h('b',null,i?String(i):'0'),c);ol.appendChild(li)});
        p.replaceWith(h('h3',null,'Paso a paso'),ol);film.remove();
      }
    }
    quoteP(s,/^Un karateka no puede/);
  },
  'saludo-kata'(a){
    const ol=a.querySelector('ol');ol.className='tx-trio';
    const K=['礼','名乗り','残心'];[...ol.children].forEach((li,i)=>li.prepend(h('span','jp',K[i])));
  },
  'kihon-kumite'(a,ctx){
    a.querySelector('p').classList.add('kx-lead');
    const forms=a.querySelector('ol');forms.className='tx-forms';
    [...forms.children].forEach((li,i)=>li.prepend(h('b','big',['5','3','1'][i])));
    const secs=split(a,'H2','tec kumite'),list=[];
    for(const s of secs){
      const t=s.querySelector('h2'),name=txt(t);
      const head=h('header');t.before(head);const title=h('div','t');title.appendChild(t);head.appendChild(title);
      const start=[...s.querySelectorAll(':scope>p')].find(p=>/^Partida:/.test(txt(p)));
      if(start){start.classList.add('start');
        const tags=h('div','tags'),m=txt(start).match(/(oi tsuki \w+|mae geri \w+)/);
        if(m){tags.appendChild(h('span','tag atk','Ataque: '+m[1]));head.insertAdjacentHTML('beforeend',diana(/jodan$/.test(m[1])?'j':/chudan$/.test(m[1])?'c':''))}
        title.appendChild(tags);
      }
      list.push([s,name.replace(/^San bon kumite /,''),'']);
    }
    for(const li of a.querySelectorAll('.kumite li,.kumite p')){
      const w=document.createTreeWalker(li,NodeFilter.SHOW_TEXT),nodes=[];while(w.nextNode())nodes.push(w.currentNode);
      for(const n of nodes){const parts=n.data.split(/(UKE|TORI|KIAI)/);if(parts.length<2)continue;
        n.replaceWith(...parts.map((x,i)=>i%2?h('span','who '+x.toLowerCase(),x):document.createTextNode(x)))}
    }
    const nav=index(a,list,'slim');a.querySelector('.kx-lead').after(nav);
  },
  'bo-historia'(a){
    a.querySelector('p').classList.add('kx-lead');
    const secs=split(a,'H2','tx-block');
    a.querySelector(':scope>p').after(h('div','kx-facts',`<div><b>1368–1644</b>dinastía Ming: origen del bastón</div><div><b>71–131</b>el emperador Keiko fomenta su uso</div><div><b>1603–1867</b>periodo Tokugawa: arte de los campesinos</div>`));
    const [clases,largo,muso]=secs;
    const ol=clases.querySelector('ol');ol.className='tx-pyramid';
    for(const li of ol.children){const s=txt(li).replace(/^los /,'').replace(/[,.]$/,'');li.textContent=s[0].toUpperCase()+s.slice(1)}
    largo.appendChild(h('div','tx-lengths',[['Kanasai-bo',250,'2,50 m'],['Bo acortado',180,'1,80 m'],['Bo de Muso',140,'1,40 m'],['Bastón corto',100,'1 m']].map(([n,cm,l])=>`<div><span>${n}</span><i style="width:${cm/2.5}%"></i><b>${l}</b></div>`).join('')));
    muso.querySelector('h2').after(h('div','tx-vs',`<div>${jp('棒')}<b>Muso Gonosuke</b><small>maestro de bo</small></div><em>contra</em><div>${jp('剣')}<b>Miyamoto Musashi</b><small>maestro de sable</small></div>`));
  },
  'bo-sujecion'(a){
    a.querySelector('p').classList.add('kx-lead');
    const K={'jun nigiri':['順握り',[[38,1],[62,-1]]],'gyaku nigiri':['逆握り',[[38,1],[62,1]]],'yose nigiri':['寄せ握り',[[8,1],[22,1]]],'hasami nigiri':['挟み握り',[[38,0],[62,0]]]};
    const g=h('div','tx-grips');const secs=split(a,'H2','grip');
    for(const s of secs){
      const [k,hands]=K[key(txt(s.querySelector('h2')))]||['',[]];
      s.querySelector('h2').insertAdjacentHTML('beforebegin',jp(k));
      s.querySelector('h2').insertAdjacentHTML('afterend',`<svg class="bo" viewBox="0 0 100 26" aria-hidden="true"><rect x="2" y="11" width="96" height="4" rx="2"/>${hands.map(([x,d])=>d?`<circle cx="${x}" cy="13" r="6"/><path d="M${x} ${13-3*d}v${6*d}m-2.5 ${-2.5*d}l2.5 ${2.5*d}l2.5 ${-2.5*d}"/>`:`<circle class="open" cx="${x}" cy="13" r="6"/>`).join('')}</svg>`);
    }
    secs[0].before(g);g.append(...secs);
  },
  'bo-guardias'(a){
    const L={'chudan':['中段','c'],'jodan':['上段','j'],'gedan':['下段','g']};
    for(const s of split(a,'H2','tec')){
      const t=s.querySelector('h2'),info=L[key(txt(t))]||Object.entries(L).find(([k])=>key(txt(t)).startsWith(k))?.[1]||['',''];
      const head=h('header');t.before(head);const title=h('div','t',jp(info[0]));title.appendChild(t);head.appendChild(title);
      head.insertAdjacentHTML('beforeend',diana(info[1]));
      s.querySelector('ul').className='tx-guards';
    }
  },
  'bo-ataques'(a){
    const secs=split(a,'H2','tx-block'),lv=[['頭','j'],['胴','cg'],['突き','']];
    const list=secs.map((s,i)=>{const t=s.querySelector('h2');t.insertAdjacentHTML('afterbegin',jp(lv[i]?.[0]||''));return[s,txt(t).replace(lv[i]?.[0],''),lv[i]?.[0]]});
    terms(a);
    index(a,list);
  },
  'bo-paradas'(a){
    terms(a);
    const cards=[...a.querySelectorAll('.tx-terms>div')];
    for(const c of cards){
      const n=key(txt(c.querySelector('dt'))),l=/jodan/.test(n)?'j':/chudan/.test(n)?'c':'g';
      c.dataset.l=l;c.querySelector('dt').insertAdjacentHTML('afterend',diana(l));
    }
    const bar=h('div','tx-seg',[['','Todas'],['j','Jodan'],['c','Chudan'],['g','Gedan']].map(([v,n],i)=>`<button type="button" data-v="${v}" aria-pressed="${!i}">${n}</button>`).join(''));
    bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;for(const x of bar.children)x.setAttribute('aria-pressed',x===b);for(const c of cards)c.hidden=!!b.dataset.v&&c.dataset.l!==b.dataset.v};
    a.prepend(bar);
  },
  'bo-defensas'(a){
    a.querySelector('p').classList.add('kx-lead');
    let n=0;
    for(const ol of [...a.querySelectorAll('ol')]){
      const c=h('div','tx-seq',`<h3>Secuencia ${++n}</h3>`);ol.before(c);c.appendChild(ol);
    }
    for(const s of split(a,'H2','tx-block')){
      const seq=[...s.querySelectorAll('.tx-seq')];
      if(seq.length){const g=h('div','tx-seqs');seq[0].before(g);g.append(...seq)}
    }
    const last=a.querySelector('.tx-block:last-of-type p');if(last)last.classList.add('kx-callout');
  },
  'bo-grados'(a){
    a.querySelector('p').classList.add('kx-lead');
    const wrap=a.querySelector('.tablewrap'),g=h('div','tx-belts');
    const C=['#f2c618','#ee7d1a','#2f8f4e','#2560b8','#7a4a2a'];
    [...wrap.querySelectorAll('tbody tr')].forEach((tr,i)=>{
      const [gr,time,bo]=tr.children,[name,colour]=txt(gr).split('·').map(x=>x.trim());
      const d=h('div','belt-card',`<header><span class="belt">${i>4?'<i></i>'.repeat(i-4):''}</span><h3></h3><small></small></header><p></p>`);
      d.style.setProperty('--belt',C[i]||'#16171b');
      d.querySelector('h3').textContent=name+(colour?' · '+colour:'');d.querySelector('small').textContent=txt(time);
      d.querySelector('p').append(...bo.childNodes);g.appendChild(d);
    });
    wrap.replaceWith(g);
    const ul=a.querySelector('ul');if(ul)ul.className='tx-kyus';
  }
};
function terms(a){
  a.querySelectorAll('dl').forEach(dl=>{
    const g=h('div','tx-terms');
    for(const dt of [...dl.querySelectorAll('dt')]){const c=h('div');const dd=dt.nextElementSibling;c.append(dt,dd);g.appendChild(c)}
    dl.replaceWith(g);
  });
}
function quoteP(root,re){const p=[...root.querySelectorAll('p')].find(p=>re.test(txt(p)));if(p)p.classList.add('kx-quote')}

window.TX={
  enhance(id,article,ctx){
    article.classList.add('tx-'+id);
    try{DEC[id]?.(article,ctx)}catch(e){console.error(e)}
    films(article);
  }
};
})();
