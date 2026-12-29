// Вёрстка и анимации. Контент редактируется в data.js — сюда лезть не обязательно.
(() => {
  const D = window.PORTFOLIO;
  const P = D.profile;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // типографика: короткие слова и предлоги не остаются в конце строки,
  // числа не отрываются от слов, слова с дефисом и слэшем не рвутся на части
  const NBSP = " ";
  const SHORT_WORDS = new RegExp("(^|[\\s(«„\"])([а-яёa-z]{1,2}|для|без|над|под|при|про|или|что|как|это|чем|так|все|где|изо|его|её|них|тем|уже|the|and|for) ", "gi");
  // точка в конце абзаца не нужна; сокращения («п.п.», «т.д.») и многоточие остаются
  const KEEP_DOT = /(?:п\.п|т\.д|т\.п|т\.е|др|пр|гг|руб|тыс|млн|млрд|ед|шт)\.$/i;
  const noDot = (line) => (/(?<!\.)\.$/.test(line) && !KEEP_DOT.test(line) ? line.slice(0, -1) : line);
  const typo = (str) => {
    if (document.body.dataset.page === "case") return esc(str).replace(/\n/g, "<br>");
    let t = String(str ?? "").split("\n").map((l) => noDot(l.trimEnd())).join("\n");
    t = t.replace(SHORT_WORDS, `$1$2${NBSP}`).replace(SHORT_WORDS, `$1$2${NBSP}`); // дважды — для цепочек «и в»
    t = t.replace(/(\d) (?=\S)/g, `$1${NBSP}`);   // 3 года, 6 рынков
    t = t.replace(/ ([—–→])/g, `${NBSP}$1`);       // тире и стрелка не начинают строку
    t = t.replace(/→ /g, `→${NBSP}`);
    return esc(t).replace(/[^\s]*[-/][^\s]*/g, (w) => (w.length > 1 ? `<span class="nw">${w}</span>` : w)).replace(/\n/g, "<br>");
  };
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tgUrl = D.contacts.telegram ? `https://t.me/${D.contacts.telegram}` : "#contacts";
  const ext = 'target="_blank" rel="noopener"';
  // Питомцы в разделе «Обо мне» говорят по очереди, без нажатий.
  const PET_LINES = {
    corgi: ["гав!", "возьмите Настю на работу!", "у меня тоже есть бейдж", "гав-гав"],
    cat: ["мяу!", "алло, это HR?", "Настя, вас к телефону!", "мур-р-р"],
  };
  const ABOUT_ICON = { "Инструменты": "pencil", "Языки":"star", "Образование": "cap", "Ещё обо мне": "smile" };
  const PILL_TILT = [-8, 5, -3, 9, -6, 3, -11, 6, -2, 8, -5, 4];

  // ---------- иконки: свои, нарисованные от руки (линия чуть неровная) ----------
  const ICONS = {
    plane: "<path d='M3.4 11.3 20.6 3.9 16.9 20.1 11.7 14.5 3.4 11.3Z'/><path d='M11.8 14.4 20.3 4.2'/>",
    mail: "<path d='M3.5 6.3c5.4-.5 11.4-.6 17 0 .3 3.9.3 7.8 0 11.6-5.6.5-11.3.5-16.9.1-.3-4-.3-7.8-.1-11.7Z'/><path d='M4.1 7.2 12 13.1l7.9-5.9'/>",
    doc: "<path d='M6.4 3.6h7.7l4.5 4.4v12.5H6.5z'/><path d='M13.9 3.8V8.2h4.5'/><path d='M9.1 12.6h6.2M9 16h4.9'/>",
    pencil: "<path d='M4.4 19.6l.9-4.3L16.5 4.1c.8-.8 2-.8 2.8 0l.6.6c.8.8.8 2 0 2.8L8.7 18.7z'/><path d='M14.4 6.3l3.3 3.3'/>",
    star: "<path d='M12 3.6l2.5 5.1 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.7.9-5.5-4-3.9 5.6-.9z'/>",
    cap: "<path d='M2.8 9.6 12 5l9.2 4.6L12 14.2z'/><path d='M6.6 11.8v4.3c2.8 2.2 8 2.2 10.8 0v-4.3'/><path d='M21 9.9v5'/>",
    smile: "<path d='M12 3.6a8.4 8.4 0 1 1-.2 0z'/><path d='M8.5 14.1c1.9 2.3 5.1 2.3 7 0'/><path d='M9 9.6v.7M15 9.6v.7'/>",
  };
  const ic = (name) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

  // ---------- общие куски ----------
  const tags = (list, variant = "blue") =>
    `<div class="tags">${(list || []).map((t, i) => `<span class="tag tag--${variant}">${typo(t)}</span>`).join("")}</div>`;

  const skeleton = (c) => `
    <div class="sk" aria-hidden="true">
      <div class="sk-top"><i></i><b>${esc(c.short || "")}</b><i></i></div>
      <div class="sk-hero"></div>
      <div class="sk-chips"><i></i><i></i><i></i></div>
      <div class="sk-line"></div><div class="sk-line s"></div>
      <div class="sk-card"></div><div class="sk-card"></div>
    </div>`;

  // полутоновые фигуры на обложках кейсов: форма задаётся SVG-маской, точки — второй маской
  const SHAPE_BODY = {
    rays: () => Array.from({ length: 16 }, (_, i) => {
      const a = (i * 22.5 * Math.PI) / 180, w = (6.5 * Math.PI) / 180;
      const pt = (t) => `${(50 + 80 * Math.cos(t)).toFixed(1)},${(50 + 80 * Math.sin(t)).toFixed(1)}`;
      return `<polygon points='50,50 ${pt(a - w)} ${pt(a + w)}'/>`;
    }).join(""),
    flower: () => Array.from({ length: 8 }, (_, i) => {
      const a = (i * 45 * Math.PI) / 180;
      return `<circle cx='${(50 + 27 * Math.cos(a)).toFixed(1)}' cy='${(50 + 27 * Math.sin(a)).toFixed(1)}' r='19'/>`;
    }).join("") + "<circle cx='50' cy='50' r='24'/>",
    rainbow: () => [46, 35, 24].map((r) => `<path d='M${50 - r} 50 A${r} ${r} 0 0 1 ${50 + r} 50' fill='none' stroke='#000' stroke-width='7.5'/>`).join(""),
    burst: () => `<polygon points='${Array.from({ length: 24 }, (_, i) => {
      const a = (i * 15 - 90) * Math.PI / 180, r = i % 2 ? 38 : 50;
      return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
    }).join(" ")}'/>`,
  };
  const shapeMask = (k) =>
    `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>${SHAPE_BODY[k]()}</svg>`)}")`;
  // x, y — центр фигуры в % обложки, s — размер в % ширины, r — поворот
  const LAYOUTS = {
    none: [],
    rays: [{ k: "rays", x: 50, y: 50, s: 150, r: 0, spin: 1 }],
    blobs: [{ k: "flower", x: 82, y: 42, s: 78, r: 8, spin: 1 }, { k: "flower", x: 12, y: 70, s: 58, r: 25 }, { k: "flower", x: 20, y: 12, s: 26, r: 10, spin: 1 }],
    waves: [{ k: "rainbow", x: 24, y: 92, s: 120, r: 0 }, { k: "rainbow", x: 88, y: 24, s: 46, r: 180 }],
    stripes: [{ k: "burst", x: 80, y: 34, s: 66, r: 8, spin: 1 }, { k: "burst", x: 14, y: 74, s: 44, r: -12 }, { k: "burst", x: 26, y: 16, s: 18, r: 0 }],
  };
  const halftone = (pattern) =>
    (LAYOUTS[pattern] || LAYOUTS.rays).map((sh) => {
      const style = `--m:${shapeMask(sh.k)};--r:${sh.r}deg;left:${sh.x}%;top:${sh.y}%;width:${sh.s}%`;
      const cls = "";
      return `<i class="hs${cls}" style="${esc(style)}" aria-hidden="true"></i>`;
    }).join("");

  const cover = (c, { big = false, showResult = true } = {}) => {
    if (c.id === "mif") return window.mifCover(halftone(c.pattern), !big && showResult ? `<span class="sticker sticker--mif"><b>8 из 10</b><small>участников нашли книгу в прототипе</small></span>` : "", big);
    if (c.presentationPending) return `<div class="cover cover--pending${big ? " cover--big" : ""}" style="--c1:${esc(c.color)};--c2:${esc(c.colorSoft)}">
      ${big ? `<div class="pending-content"><strong>Кейс в процессе оформления</strong></div>` : `${halftone(c.pattern)}<span class="sticker sticker--pending"><b>Кейс в процессе оформления</b></span>`}</div>`;
    if (c.coverKind === "screen") return `<div class="cover cover--screen${big ? " cover--big" : ""}" style="--c1:${esc(c.color)};--c2:${esc(c.colorSoft)}">
      ${halftone(c.pattern)}<img src="${esc(c.cover)}" width="1600" height="822" alt="${esc(c.title)} — главный экран" loading="lazy" decoding="async"></div>`;
    if (c.coverArtwork) return `<div class="cover cover--artwork${big ? " cover--big" : ""}"><img src="${esc(c.coverArtwork)}" width="1402" height="1122" alt="Автоставка — телефон с размытым интерфейсом и результат +17%" ${big ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>`;
    const top = showResult ? c.results?.[0] : null;
    return `
    <div class="cover${big ? " cover--big" : ""}" style="--c1:${esc(c.color)};--c2:${esc(c.colorSoft || "#f2f2f2")}">
      ${halftone(c.pattern)}
      <span class="cover-tag">${esc(c.tag)}</span>
      ${top ? `<span class="sticker"><b>${esc(top.value)}</b><small>${typo(top.label)}</small></span>` : ""}
      <div class="phone"><div class="screen"><span class="notch"></span>${
        c.cover ? `<img src="${esc(c.cover)}" alt="Экран: ${esc(c.title)}" loading="lazy" data-fallback="skeleton" data-case="${esc(c.id)}">` : skeleton(c)
      }</div></div>
    </div>`;
  };

  const controls = (playback=false) => `<div class="shots-nav">
    ${playback?`<button type="button" class="gallery-key" data-playback aria-label="Приостановить прокрутку"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg></button>`:""}
    ${[-1,1].map(n=>`<button type="button" class="gallery-key" data-move="${n}" aria-label="${n<0?'Предыдущий':'Следующий'} концепт">
      <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${n<0?'M20 12H4m7-7-7 7 7 7':'M4 12h16m-7-7 7 7-7 7'}"/></svg></button>`).join('')}
  </div>`;
  // Every screen has the same displayed height. The inner group width is calculated
  // from real source dimensions, while the outer tiles keep equal carousel pitches.
  const shotTile = (s,i) => {
    const sources = s.site ? [s.site] : s.phones;
    const [w,h] = s.previewSize;
    const previewHeight = .585, tileGap = .027;
    const previewWidth = sources.length * w/h * previewHeight + (sources.length - 1) * tileGap;
    const groupStyle = `--preview-width:${(previewWidth*100).toFixed(4)}%;--preview-aspect:${(previewWidth/previewHeight).toFixed(6)};--preview-gap:${(tileGap/previewWidth*100).toFixed(4)}%;--preview-image-width:${(w/h*previewHeight/previewWidth*100).toFixed(4)}%`;
    return `<button type="button" class="shot" id="work-${s.id}" data-shot="${i}" aria-haspopup="dialog" aria-label="${esc(s.title)}. Открыть прототип">
      <span class="shot-inner" style="${groupStyle}">
        <span class="shot-ph" aria-hidden="true">
          ${sources.map(src=>`<img class="${s.site?'shot-site':'shot-phone'}" src="${esc(src)}" width="${w}" height="${h}" alt="" draggable="false" loading="lazy" decoding="async" fetchpriority="low">`).join("")}
        </span>
        <span class="shot-caption"><span class="shot-title">${esc(s.title.replace(/^Концепт: /,'').replace(/^./,ch=>ch.toUpperCase()))}</span>
          <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>
        </span>
      </span></button>`;
  };
  const gallery = () => `<section class="shots" id="ui" aria-labelledby="gallery-title" aria-roledescription="карусель">
    <div class="gallery-head"><h2 class="h2" id="gallery-title">${hd(T.shots)}</h2>${controls(true)}</div>
    <div class="shots-track">${D.shots.map(shotTile).join("")}</div>
  </section>`;
  function initGallery() {
    const track=$('.shots-track'), tiles=$$('.shot',track);
    const dialog=document.createElement('dialog');
    dialog.className='demo-dialog';
    dialog.setAttribute('aria-labelledby','demo-title');
    dialog.innerHTML=`<header><span id="demo-title" aria-live="polite"></span>${controls()}
      <button class="gallery-key" autofocus type="button" aria-label="Закрыть прототип" data-close><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></header><div class="demo-frame"></div>`;
    document.body.append(dialog);
    // Смещение в долях карточки сохраняется при изменении ширины окна.
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const count=tiles.length, secondsPerCard=6.5;
    const toggle=$('#ui [data-playback]');
    let active=0, frame, drag, moved=false, hovering=false, keyboard=false;
    let visible=false, autoplay=!motion.matches, position=0, pitch=1;
    let raf=0, prev=0, delay=0, waitUntil=0, tween=null, wheelTimer=0;
    const mod=x=>((x%count)+count)%count;
    function paint(){
      // Переносим за правый край только полностью ушедшие влево экраны.
      for(let i=0;i<count;i++){
        const offset=mod(i-position+1)-1;
        tiles[i].style.transform=`translate3d(${(offset-i)*pitch}px,0,0)`;
      }
    }
    function measure(){
      pitch=tiles[0].getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap);
      paint();
    }
    function schedule(){
      clearTimeout(delay);
      if(raf)cancelAnimationFrame(raf);
      raf=0;prev=0;
      if(!visible||document.hidden||dialog.open||drag)return;
      if(!tween){
        if(!autoplay||hovering||keyboard)return;
        const remaining=waitUntil-performance.now();
        if(remaining>1){delay=setTimeout(schedule,remaining);return}
      }
      raf=requestAnimationFrame(tick);
    }
    function tick(now){
      raf=0;
      if(tween){
        const t=Math.max(0,Math.min(1,(now-tween.start)/tween.duration));
        position=tween.from+(tween.to-tween.from)*(1-(1-t)**3);
        if(t===1){position=mod(tween.to);tween=null;paint();schedule();return}
      } else if(prev) position=mod(position+Math.min(now-prev,65)/(secondsPerCard*1000));
      prev=now;paint();raf=requestAnimationFrame(tick);
    }
    function rest(ms=2600){waitUntil=performance.now()+ms;schedule()}
    function align(to,instant=false){
      clearTimeout(wheelTimer);
      if(instant||motion.matches||Math.abs(to-position)<.002){
        position=mod(to);tween=null;paint();
      }else tween={from:position,to,start:performance.now(),duration:Math.abs(to-position)<.5?310:500};
      rest();
    }
    function switchPlayback(on){
      autoplay=on;
      toggle.setAttribute('aria-label',on?'Приостановить прокрутку':'Включить прокрутку');
      toggle.title=toggle.getAttribute('aria-label');
      $('path',toggle).setAttribute('d',on?'M9 5v14M15 5v14':'M7 5l11 7-11 7z');
      if(!on)align(Math.round(position));else rest(0);
    }
    toggle.onclick=()=>switchPlayback(!autoplay);
    motion.addEventListener('change',()=>switchPlayback(!motion.matches));
    switchPlayback(autoplay);
    new ResizeObserver(measure).observe(track);
    measure();
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible)rest(850);else schedule();
    },{threshold:0}).observe(track);
    document.addEventListener('visibilitychange',schedule);
    $$('#ui [data-move]').forEach(b=>b.onclick=()=>{
      const n=Number(b.dataset.move),base=tween?tween.to:position;
      align(n>0?Math.floor(base+.12)+1:Math.ceil(base-.12)-1);
    });
    function reveal(i){
      const offset=mod(i-position+1)-1;
      const beyondRight=(offset+1)*pitch-parseFloat(getComputedStyle(track).columnGap)>track.clientWidth+1;
      if(offset<-.002||beyondRight)align(position+(offset>count/2?offset-count:offset),true);
    }
    track.onfocusin=e=>{
      if(!e.target.matches('.shot:focus-visible')||drag)return;
      keyboard=true;reveal(Number(e.target.dataset.shot));schedule();
    };
    track.onfocusout=()=>{keyboard=false;rest()};
    track.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      tiles[mod(+e.target.dataset.shot+(e.key==='ArrowRight'?1:-1))].focus({preventScroll:true});
    };
    track.onpointerenter=e=>{if(e.pointerType==='mouse'){hovering=true;schedule()}};
    track.onpointerleave=e=>{if(e.pointerType==='mouse'){hovering=false;schedule()}};
    track.onpointerdown=e=>{
      if(e.button||!e.isPrimary)return;
      clearTimeout(wheelTimer);tween=null;keyboard=false;moved=false;
      drag={x:e.clientX,from:position,id:e.pointerId};
      schedule();
    };
    track.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x;
      if(!moved&&Math.abs(dx)<7)return;
      if(!moved){track.setPointerCapture(e.pointerId);track.classList.add('dragging');moved=true}
      position=drag.from-dx/pitch;paint();
    };
    const stop=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const delta=position-drag.from;
      drag=null;track.classList.remove('dragging');
      if(moved){
        const target=Math.abs(delta)>.14?Math.round(position+Math.sign(delta)*.36):Math.round(position);
        align(target);
      }else rest();
    };
    window.addEventListener('pointerup',stop);window.addEventListener('pointercancel',stop);
    track.addEventListener('wheel',e=>{
      if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
      e.preventDefault();clearTimeout(wheelTimer);tween=null;
      position=mod(position+e.deltaX*(e.deltaMode===1?16:1)/pitch);paint();rest();
      wheelTimer=setTimeout(()=>align(Math.round(position)),150);
    },{passive:false});
    const show = i => {
      active=(i+tiles.length)%tiles.length;
      const item=D.shots[active];
      $('#demo-title',dialog).textContent=item.title.replace(/^Концепт: /,'').replace(/^./,ch=>ch.toUpperCase());
      frame=document.createElement('iframe');
      frame.title=item.title;frame.src=item.demo;
      $('.demo-frame',dialog).replaceChildren(frame);
      if(!dialog.open)dialog.showModal();
      schedule();
    };
    tiles.forEach((b,i)=>b.onclick=event=>{if(!moved||event.detail===0)show(i)});
    $$('[data-move]',dialog).forEach(b=>b.onclick=()=>show(active+Number(b.dataset.move)));
    $('[data-close]',dialog).onclick=()=>dialog.close();
    dialog.onclose=()=>{
      frame.remove();frame=null;
      tiles[active].focus({preventScroll:true});
      reveal(active);
      hovering=matchMedia('(hover:hover)').matches && track.matches(':hover');
      rest();
    };
    window.addEventListener('message',e=>{
      if(dialog.open && e.source===frame?.contentWindow && e.data==='portfolio:close')dialog.close();
    });
    const direct=()=>{const i=D.shots.findIndex(s=>location.hash==='#demo-'+s.id);if(i>=0){
      $('#ui').scrollIntoView({behavior:'instant'});show(i);history.replaceState(null,'','#ui')
    }};
    direct();window.addEventListener('hashchange',direct);
  }

  const caseCard = (c, i = 0) => `
    <${c.hideDetails ? "article" : "a"} class="case-card${c.hideDetails ? " case-card--unpublished" : ""}" id="work-${esc(c.id)}" ${c.hideDetails ? "" : `href="case.html?id=${encodeURIComponent(c.id)}"`} style="--d:${(i % 2) * 90}ms" aria-labelledby="project-${i} title-${i}">
      <div class="case-art">${cover(c)}</div>
      <div class="case-body">
        <div class="case-meta" id="project-${i}"><span aria-hidden="true">${String(i+1).padStart(2,"0")}</span><div class="meta-parts">${c.meta.map(part=>`<span>${esc(part)}</span>`).join(" ")}</div></div>
        <h3 class="case-title" id="title-${i}">${typo(c.cardTitle || c.title)}</h3>
        <p class="case-desc">${typo(c.summary)}</p>
        <ul class="card-results">${c.results.map(r=>`<li class="case-outcome"><b>${esc(r.value)}</b><span>${typo(r.label)}</span></li>`).join("")}</ul>
        ${c.hideDetails ? "" : `<span class="case-cta">${c.presentationPending ? "Смотреть описание" : "Смотреть кейс"}<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></span>`}
      </div>
    </${c.hideDetails ? "article" : "a"}>`;

  const B = P.badge || {};
  const T = D.titles || {};
  // заголовки: _слово_ — с подчёркиванием от руки, ((слово)) — в обводке
  const UNDER = "<svg class='hd-under' viewBox='0 0 200 20' preserveAspectRatio='none' aria-hidden='true'><path d='M3 8c52-5 122-7 194-2'/><path d='M16 15c46-3 98-4 148-1'/></svg>";
  const CIRCLE = "<svg class='hd-circle' viewBox='0 0 200 80' preserveAspectRatio='none' aria-hidden='true'><path d='M128 7C66 1 9 13 6 40c-3 27 56 36 112 34 52-2 80-15 77-37C192 13 150 4 92 9'/></svg>";
  const hd = (str) => esc(str)
    .replace(/\(\((.+?)\)\)/g, `<span class="hd-s hd-s--circle">$1${CIRCLE}</span>`)
    .replace(/_(.+?)_/g, `<span class="hd-s hd-s--under">$1${UNDER}</span>`)
    .replace(/\*(.+?)\*/g, `<span class="hd-s">$1</span>`);
  const plainTitle = (str) => String(str || "").replace(/\(\(|\)\)|[_*]/g, "");
  // наклейки: форма задаётся в data.js
  const BURST = `polygon(${Array.from({ length: 28 }, (_, i) => {
    const a = (i * (360 / 28) - 90) * Math.PI / 180, r = i % 2 ? 41 : 50;
    return `${(50 + r * Math.cos(a)).toFixed(1)}% ${(50 + r * Math.sin(a)).toFixed(1)}%`;
  }).join(",")})`;
  const SMILEY = "<svg viewBox='0 0 60 60' aria-hidden='true'><circle cx='21' cy='24' r='3.6'/><circle cx='39' cy='24' r='3.6'/><path d='M17 35c7 9 19 9 26 0' fill='none' stroke-width='3.6' stroke-linecap='round'/></svg>";
  const pill = (p, i) => {
    const shape = p.shape || "tape";
    const inner = shape === "smiley" ? SMILEY : esc(p.text);
    const style = `--r:${PILL_TILT[i % PILL_TILT.length]}deg${shape === "burst" ? `;clip-path:${BURST}` : ""}`;
    return `<span class="pill-drop" style="--d:${500 + i * 80}ms"><span class="pill pill--${esc(p.style)} pill--${esc(shape)}" style="${style}"${shape === "smiley" ? ' aria-label="смайлик"' : ""}><span>${inner}</span></span></span>`;
  };


  const resumeUrl = "assets/resume.pdf";
  const homeHeader = () => `
    <header class="topbar notch">
      <a class="logo" href="#top">${esc(P.fullName)}</a>
      <nav class="topnav" aria-label="Разделы">
        <a href="#cases">Проекты</a>
        <a href="#experience">Опыт</a>
        <a href="#about">Обо мне</a>
        <a href="#contacts">Контакты</a>
        ${resumeUrl ? `<a href="${esc(resumeUrl)}" ${ext}>Резюме</a>` : ""}
      </nav>
      <a class="btn btn--sm btn--lime" href="${tgUrl}" ${ext}>Telegram <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg></a>
    </header>`;

  const topbar = (left) => `
    <header class="topbar notch">
      ${left}
      <nav class="topnav" aria-label="Разделы">
<a href="index.html#cases">Проекты</a><a href="index.html#experience">Опыт</a><a href="index.html#about">Обо мне</a><a href="#contacts">Контакты</a>
      </nav>
      <a class="btn btn--sm btn--lime" href="${tgUrl}" ${ext}>Написать</a>
    </header>`;

  const footerArrow = '<svg class="footer-arrow" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>';
  const passTrim = `<span class="pass-film" aria-hidden="true"></span>
        <span class="pass-punches" aria-hidden="true"></span>`;
  const contactsBlock = (home = false) => {
    const c = D.contacts;
    const links = [
      [resumeUrl, "Открыть резюме", true],
      [c.hh, "HeadHunter"],
      [c.linkedin, "LinkedIn"],
    ].filter(([url]) => url);
    const copyBtn = (v, what, msg) => `<button class="copy" type="button" aria-label="Копировать ${what}" data-copy="${esc(v)}" data-copy-message="${msg}" title="Копировать адрес почты"><span class="copy-face" aria-hidden="true">${SMILEY}</span><span class="copy-text">Копировать</span></button>`;
    const rows = [
      c.telegram ? `<li><span>${ic("plane")}Телеграм</span><div class="contact-value"><a href="${tgUrl}" ${ext}>@${esc(c.telegram)}</a></div></li>` : "",
      c.email ? `<li><span>${ic("mail")}Почта</span><div class="contact-value"><a href="mailto:${esc(c.email)}">${esc(c.email)}</a>${copyBtn(c.email, "почту", "Почта скопирована")}</div></li>` : "",
    ].join("");
    return `
    <footer class="contacts${home ? " sleeve contact-pass" : ""}" id="contacts">
      ${home ? '<span class="pass-punches" aria-hidden="true"></span>' : ""}
      <div class="container">
        <h2 class="contacts-h reveal" aria-label="${esc(plainTitle(T.contacts || "Вы нашли дизайнера"))}">${hd(T.contacts || "Вы нашли дизайнера")}</h2>
        <ul class="contact-list">${rows}</ul>
        <div class="contact-links">
          <a class="chip-link chip-link--accent" href="${esc(resumeUrl)}" download="Анастасия Дементьева — резюме.pdf"><span class="wide-caption">Скачать резюме в PDF</span><span class="short-caption">Скачать PDF</span>${footerArrow}</a>
          ${links.map(([url, label, accent]) => `<a class="chip-link${accent ? " chip-link--accent" : ""}" href="${esc(url)}" ${ext}>${accent ? `<span class="wide-caption">${esc(label)}</span><span class="short-caption">Открыть PDF</span>` : esc(label)}${footerArrow}</a>`).join("")}
        </div>
      </div>
      <div class="container foot-bottom">
        <span>© ${esc(P.fullName)} ${new Date().getFullYear()}</span>
        <a href="#top">Наверх${footerArrow}</a>
      </div>
    </footer>`;
  };

  // ---------- главная ----------
  // Пружинит только большой бейдж, сама прокрутка остаётся нативной.
  function initCover(cover, pass) {
    if (matchMedia("(max-width: 720px)").matches) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const clamp = t => Math.min(1, Math.max(0, t));
    const rim = $(".pass-punches", pass);
    let rimHeight, lastRim = -1;
    let frame = 0, time = 0, previousY = scrollY;
    let offset = 0, speed = 0, applied = 0;
    function update(now) {
      frame = 0;
      const dt = time ? Math.min(.034, Math.max(.001, (now - time) / 1000)) : 1 / 60;
      const delta = scrollY - previousY;
      previousY = scrollY;
      const top = pass.getBoundingClientRect().top - applied;
      if (!motion.matches && top > 0 && top < innerHeight) {
        const target = Math.min(12, innerHeight * .014) * Math.tanh(delta / (dt * 480));
        const steps = Math.ceil(dt * 120), step = dt / steps;
        for (let i = 0; i < steps; i++) {
          speed += ((target - offset) * 225 - speed * 14) * step;
          offset += speed * step;
        }
        if (Math.abs(offset) > .025 || Math.abs(speed) > .25) {
          frame = requestAnimationFrame(update);
        }
      }
      if (!frame) offset = speed = 0;
      time = frame ? now : 0;
      // У краёв экрана гасим отклик, чтобы не смещать карточки и якорные ссылки.
      const edge = clamp(Math.min(top, innerHeight - top) / (innerHeight * .14));
      const shift = offset * edge * edge * (3 - 2 * edge);
      if (shift !== applied) {
        applied = shift;
        pass.style.translate = shift ? `0 ${shift}px` : "";
      }
      // Пока верхняя кромка выходит из кадра, растворяются и боковые швы.
      const remaining = clamp(1 + (top + shift) / rimHeight);
      if (remaining !== lastRim) {
        lastRim = remaining;
        pass.style.setProperty("--rim-opacity", remaining * remaining * (3 - 2 * remaining));
      }
      if (cover.classList.contains("intro-screen")) {
        const hidden = !motion.matches && top + shift <= 0;
        if (cover.inert !== hidden) cover.inert = hidden;
      }
    }
    function measure() {
      cancelAnimationFrame(frame);
      rimHeight = Math.max(1, rim.offsetHeight);
      time = speed = offset = 0;
      previousY = scrollY;
      cover.style.setProperty("--pin", Math.min(0, innerHeight - cover.offsetHeight) + "px");
      update(performance.now());
    }
    new ResizeObserver(measure).observe(cover);
    window.addEventListener("resize", measure);
    motion.addEventListener("change", measure);
    window.addEventListener("scroll", () => {
      if (!frame) frame = requestAnimationFrame(update);
    }, {passive:true});
    measure();
  }


  function renderHome() {
    document.title = `${P.fullName} — ${P.role.toLowerCase()}`;
    const project = (pr, n) => `
      <article class="proj reveal" id="${esc(pr.id)}" tabindex="-1">
        <h4 class="proj-title"><i>${n + 1}.</i><b>${typo(pr.title)}</b></h4>
        ${pr.period ? `<p class="proj-period">${typo(pr.period)}</p>` : ""}
        <div class="proj-result"><p><b>Результат</b> — ${typo(pr.result)}</p></div>
        <p class="proj-problem"><b>Проблема</b> — ${typo(pr.problem)}</p>
        <p class="proj-solution"><b>Решение</b> — ${typo(pr.solution)}</p>
        ${pr.caseId ? `<a class="exp-detail" href="case.html?id=${pr.caseId}">Открыть кейс ${pr.caseId==="bakery"?"«Ешь булки»":"Fine Craft"} ↗</a>` : ""}
      </article>`;
    const exp = D.experience.map((e) => `
      <li class="exp">
        <div class="exp-side reveal">
          <div class="exp-period">${typo(e.period)}</div>
          <span class="exp-dur">${typo(e.duration)}</span>
          <h3 class="exp-company">${e.link ? `<a href="${esc(e.link)}" ${ext}>${esc(e.company)}</a>` : esc(e.company)}</h3>
          <p class="exp-city">${esc(e.city)}</p>
        </div>
        <div class="exp-main">
          <div class="exp-head reveal">
            <p class="exp-role">${typo(e.role)}</p>
            <p class="exp-desc">${typo(e.desc)}</p>
            <nav class="exp-index" aria-label="Проекты компании ${esc(e.company)}">${e.projects.map((pr,i)=>`<a href="#${pr.id}">${i+1}. ${typo(pr.short)}</a>`).join('')}</nav>
          </div>
          <div class="projs">${e.projects.map(project).join("")}</div>
        </div>
      </li>`).join("");

    const a = D.about;
    const aboutCards = [
      ["Инструменты",tags(a.tools)],
      ["Образование",`<ul class="plain-list">${a.education.map((x) => `<li>${typo(x)}</li>`).join("")}</ul>`],
      ["Языки",`<p class="cv-langs">${typo(a.languages)}</p>`],
      ["Ещё обо мне",`<ul class="facts">${a.facts.map((x) => `<li>${typo(x)}</li>`).join("")}</ul>`],
    ];

    $("#app").innerHTML = `
      ${homeHeader()}
      <main>
        <div class="intro-track">
          <div class="intro-screen">
        <section class="hero container">
          <div class="hero-intro">
            <p class="hero-looking reveal"><span>${typo(P.lookingFor)}</span></p>
            <h1 class="hello reveal" aria-label="Привет, я ${esc(P.name)}!"><span class="hello-1">Привет,</span><span class="hello-2">я ${esc(P.name)}!</span></h1>
          </div>
          <div class="hero-copy">
            <p class="hero-role reveal">${typo(P.headline)}</p>
            <div class="hero-lead reveal" style="--d:100ms">${P.intro.map(line => `<p>${typo(line)}</p>`).join("")}</div>
            <div class="hero-cta reveal" style="--d:180ms">
              <a class="btn btn--dark" href="#cases">Смотреть проекты<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17m-7-7 7 7 7-7"/></svg></a>
              ${resumeUrl ? `<a class="btn" href="${esc(resumeUrl)}" ${ext}>${ic("doc")}Резюме</a>` : ""}
            </div>
          </div>
          <div class="hero-badge" id="badgeStage">
            <svg class="rope" aria-hidden="true">
              <defs>
                <path id="strap-axis" class="strap"/>
                <filter id="strap-fibers" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">
                  <feTurbulence type="fractalNoise" baseFrequency=".55 .78" numOctaves="2" seed="12" stitchTiles="stitch"/>
                  <feColorMatrix values="0 0 0 0 .13  0 0 0 0 .20  0 0 0 0 .47  .68 0 0 0 -.22"/>
                </filter>
                <pattern id="strap-weave" width="32" height="32" patternUnits="userSpaceOnUse">
                  <rect width="32" height="32" filter="url(#strap-fibers)"/>
                </pattern>
              </defs>
              <g fill="none" stroke-linecap="round">
                <use href="#strap-axis" class="strap-color"/>
                ${strapThreads()}
                <use href="#strap-axis" class="strap-grain"/>
              </g>
            </svg>
            <div class="badge" id="badge" aria-label="Бейдж: можно потянуть мышкой">
              <img class="badge-img badge-img--base" src="assets/badge.fast.webp?v=165" width="580" height="1266" fetchpriority="high" decoding="async" alt="Бейдж: ${esc(B.title || "Продуктовый дизайнер")}, ${esc(P.fullName || P.name)}" draggable="false">
              <img class="badge-img badge-img--jewelry" src="assets/badge-jewelry.fast.webp?v=165" width="849" height="1852" decoding="async" alt="" aria-hidden="true" draggable="false">
              <img class="badge-img badge-img--star" src="assets/badge-star.fast.webp?v=165" width="849" height="1852" decoding="async" alt="" aria-hidden="true" draggable="false">
            </div>
          </div>
        </section>

          </div>
        </div>
        <div class="work-track">
        <div class="sleeve project-pass">
          ${passTrim}
        <div class="projects" id="cases">
          <div class="container project-list">
            ${gallery()}
            <section id="all-projects" aria-labelledby="cases-title">
              <h2 class="h2" id="cases-title">${hd(T.cases)}</h2>
              <div class="cases">${D.cases.map(caseCard).join("")}</div>
            </section>
          </div>
        </div>

        </div>

        </div>
        <div class="profile-track">
        <div class="sleeve profile-pass">
          ${passTrim}
        <section class="section container" id="results">
          <h2 class="h2 reveal">${hd(T.results || "Результаты")}</h2>
          <div class="highlights">
            ${D.highlights.map((h, i) => `
              <a class="hl reveal" href="${esc(h.href)}" style="--d:${i * 80}ms">
                <span class="hl-value">${h.before
                  ? `<span class="hl-before">${esc(h.before)}</span><span class="hl-arrow">→</span>${esc(h.value)}`
                  : `<span data-count="${esc(h.value)}">${esc(h.value)}</span>`}</span>
                <span class="hl-label">${typo(h.label)}</span>
                <span class="hl-ctx">${typo(h.context)}<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></span>
              </a>`).join("")}
          </div>
        </section>

        <section class="section" id="experience">
          <div class="container">
            <h2 class="h2 reveal">${hd(T.experience || "Опыт работы")}</h2>
            <div class="cv-access"><a class="btn btn--sm" href="${resumeUrl}" ${ext}>${ic("doc")}Резюме в PDF ↗</a><a class="btn btn--sm" href="#about">Навыки и образование ↓</a></div>
            <ol class="exp-list">${exp}</ol>
          </div>
        </section>
        <section class="section" id="about">
          <div class="container">
            <h2 class="h2 reveal">${hd(T.about || "Про меня")}</h2>
            <div class="about-grid">
              <div class="about-main">
                <div class="about-text reveal">${a.text.map((t) => `<p>${typo(t)}</p>`).join("")}</div>
                ${a.keyResults?.length ? `<div class="key-results reveal">
                  <h3>${hd(T.keyResults || a.keyResultsTitle)}</h3>
                  <ol>${a.keyResults.map((x, i) => `<li><i>${i + 1}.</i><p>${typo(x)}</p></li>`).join("")}</ol>
                </div>` : ""}
                <div class="cv-skills reveal"><h3>Навыки</h3>${a.strengths.map(([name,t])=>`<p><b>${typo(name)}</b> — ${typo(t)}</p>`).join("")}</div>
              </div>
              <div class="about-side">
                ${aboutCards.map(([title, html], i) => `<div class="about-card reveal" style="--d:${i * 70}ms"><div class="label">${ic(ABOUT_ICON[title])}${title}</div>${html}</div>`).join("")}
              </div>
            </div>
            <div class="about-fun">
              <div class="pet pet--corgi" data-pet="corgi">
                <span class="pet-say"></span>
                <img src="assets/corgi.fast.webp" loading="lazy" decoding="async" width="347" height="540" alt="Корги с бейджем" draggable="false">
              </div>
              <div class="pills" aria-label="Обо мне коротко">
                ${P.pills.map(pill).join("")}
              </div>
              <div class="pet pet--cat" data-pet="cat">
                <span class="pet-say"></span>
                <img src="assets/cat.fast.webp" loading="lazy" decoding="async" width="386" height="540" alt="Кот с бейджем и телефоном" draggable="false">
              </div>
            </div>
          </div>
        </section>
        ${D.feedback?.length ? `<section class="section feedback" id="feedback">
          <div class="container">
            <h2 class="h2 reveal">Фидбек от коллег</h2>
            <div class="fb-grid">
              ${D.feedback.map((f, i) => `
                <figure class="fb reveal" style="--d:${i * 80}ms; margin:0">
                  <figcaption><div class="fb-name">${esc(f.name)}</div><div class="fb-role">${esc(f.role)}</div></figcaption>
                  <blockquote class="fb-text" style="margin:0">${typo(f.text)}</blockquote>
                </figure>`).join("")}
            </div>
          </div>
        </section>` : ""}
        </div>
        </div>
      </main>
      ${contactsBlock(true)}`;

    initBadge();
    initCover($(".intro-screen"), $(".project-pass"));
    initCover($(".project-pass"), $(".profile-pass"));
    initCover($(".profile-pass"), $(".contact-pass"));
    // При возврате из нижнего раздела учитываем сдвиг закреплённого бейджа.
    document.addEventListener("click", event => {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href^="#"]');
      if (!link?.hash) return;
      const target = document.getElementById(link.hash.slice(1));
      const sleeve = target?.closest(".project-pass,.profile-pass");
      if (!sleeve) return;
      const displacement = sleeve.getBoundingClientRect().top - sleeve.parentElement.getBoundingClientRect().top;
      if (Math.abs(displacement) < 1) return;
      event.preventDefault();
      const y = scrollY + target.getBoundingClientRect().top - displacement - parseFloat(getComputedStyle(target).scrollMarginTop);
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
      target.focus({preventScroll:true});
      window.scrollTo({top:y});
    });
    initPets();
    initPills();
  }

  // ---------- страница кейса ----------
  const caseHero = (c) => {
    const meta = [
      ["Проблема", typo(c.opening?.problem || c.about)],
      ["Год", esc(c.year)],
      ["Длительность", esc(c.duration)],
      ["Моя роль", typo(c.role || c.opening?.role)],
      ["Команда", typo(c.team)],
      ["Обязанности", c.duties?.length ? tags(c.duties) : ""],
      ["Платформы", c.platforms?.length ? tags(c.platforms, "lime") : ""],
      ["Статус проекта", typo(c.opening?.status)],
    ].filter(([, value]) => value);
    return `<section class="container case-hero">
      <span class="label">${[c.tag,c.company].filter(Boolean).map(esc).join(", ")}</span>
      <h1 class="case-h1 reveal">${typo(c.title)}</h1>
      <dl class="meta-table reveal" style="--d:100ms">${meta.map(([key, value]) => `<dt>${esc(key)}</dt><dd>${value}</dd>`).join("")}</dl>
    </section>`;
  };

  // боковая навигация по кейсу: [id раздела, подпись]
  const caseNav = (items) => `<aside class="case-nav">
      <nav aria-label="Разделы кейса"><ul>${items.map(([id, label]) => `<li><a href="#${id}">${label}</a></li>`).join("")}</ul></nav>
    </aside>`;
  const caseResultsEnd = (c) => (c.results?.length ? `<section class="container case-results-end" aria-label="Результаты">
      <div class="label">Ключевые показатели</div>
      ${caseResults(c.results)}
    </section>` : "");

  const caseResults = (results) => `<div class="results-band">
    ${(results || []).map((r, i) => `<div class="rb reveal" style="--d:${i * 80}ms">
      <div class="hl-value" data-count="${esc(r.value)}">${esc(r.value)}</div>
      <p>${typo(r.label)}</p>
      ${r.detail ? `<p class="label">${esc(r.detail)}</p>` : ""}
    </div>`).join("")}
  </div>`;

  function renderCase() {
    const id = document.body.dataset.caseId || new URLSearchParams(location.search).get("id");
    if (D.shots.some(s=>s.id===id)) { location.replace("index.html#demo-"+id);return; }
    const list = D.cases;
    const idx = list.findIndex((c) => c.id === id);
    const back = `<a class="back" href="index.html#${idx<0?"all-projects":"work-"+id}">← Все кейсы</a>`;
    if (idx === -1) {
      $("#app").innerHTML = `${topbar(back)}<main class="container not-found"><h1 class="h2">Кейс не найден</h1><a class="btn btn--dark" href="index.html#cases">К списку кейсов</a></main>`;
      return;
    }
    const c = list[idx];
    document.body.dataset.project = c.id;
    const next = list[(idx + 1) % list.length];
    document.title = `${c.title} — ${P.fullName}`;
    // Hide the unfinished Teriberka article from public navigation without discarding its source.
    if (c.hideDetails) {
      $("#app").innerHTML = `${topbar(back)}<main class="container not-found"><h1 class="h2">${typo(c.title)}</h1><p>Кейс в процессе оформления</p><a class="btn btn--dark" href="index.html#work-${esc(c.id)}">К списку кейсов</a></main>${contactsBlock()}`;
      return;
    }
    if (c.id === "mif") {
      window.renderMif({ c, nav: caseNav, bar: topbar(back), footer: contactsBlock(), shapes: halftone(c.pattern), introCover: cover(c, { big: true, showResult: false }) });
      return initCaseNav();
    }
    if (c.id === "tours") return renderTours(c, back);
    if (c.article) {
      renderArticleCase(c, back, next);
      return;
    }
    if (c.study) {
      renderAutobetCase(c, back);
      return;
    }

    const SECTION_ID = { "Проблема": "problem", "Решение": "solutions", "Результаты": "results" };
    const SECTION_LABEL = { problem: "Продуктовая проблема", solutions: "Решения", results: "Результат" };
    const navItems = ["problem", "solutions", "results"]
      .filter((id) => (c.sections || []).some((s) => SECTION_ID[s.title] === id))
      .map((id) => [id, SECTION_LABEL[id]]);
    const sections = (c.sections || []).map((s) => `
      <section class="case-section"${SECTION_ID[s.title] ? ` id="${SECTION_ID[s.title]}"` : ""}>
        <h2 class="reveal">${typo(s.title)}</h2>
        <div class="prose reveal" style="--d:80ms">
          ${(s.text || []).map((t) => `<p>${typo(t)}</p>`).join("")}
          ${s.list ? `<ul>${s.list.map((li) => `<li>${typo(li)}</li>`).join("")}</ul>` : ""}
          ${s.image ? `<div class="case-img"><img src="${esc(s.image)}" alt="${esc(s.title)}" loading="lazy"></div>`
            : s.placeholder ? `<div class="ph">${typo(s.placeholder)}</div>` : ""}
        </div>
      </section>`).join("");

    $("#app").innerHTML = `
      ${topbar(back)}
      <main>
        ${caseHero(c)}
        <section class="container">
          ${caseResults(c.results)}
          <div class="reveal">${cover(c, { big: true })}</div>
        </section>
        <div class="container case-layout">
          ${navItems.length ? caseNav(navItems) : ""}
          <article class="case-content">${sections}</article>
        </div>
        ${caseResultsEnd(c)}
      </main>
      ${contactsBlock()}`;
    initCaseNav();
  }

  const studyParagraphs = (items) => items.map((item) => `<p>${typo(item)}</p>`).join("");
  const studySection = (id, title, body) => `
    <section class="case-section" id="${id}" aria-labelledby="${id}-heading">
      <h2 id="${id}-heading">${esc(({"jobs":"Задачи пользователя (JTBD)","flow":"Путь пользователя","user-flow":"Путь пользователя","solutions":"Решения"})[id] || title)}</h2>
      <div class="prose study-body">${body}</div>
    </section>`;

  // Тексты остальных кейсов: абзацы, подзаголовки, списки и таблицы.
  // Каждый блок хранится в data.js; исходный кейс автоставки использует свой рендерер.
  function articleBlock(block) {
    if (block.type === "hypo") return `<p class="hypo"><b>Гипотеза</b> ${typo(block.text)}</p>`;
    if (block.type === "stats") return `<div class="stats">${block.items.map(([n, t]) => `<div><strong>${n}</strong>${typo(t)}</div>`).join("")}</div>`;
    if (block.type === "compare") return `<h3>${typo(block.title)}</h3><div class="cmp cmp-text">${[["До", block.before], ["После", block.after]].map(([k, t]) => `<div><b>${k}</b><p>${typo(t)}</p></div>`).join("")}</div><p>${typo(block.why)}</p>`;
    if (block.type === "bars") return `<h3>${typo(block.title)}</h3>${block.rows.map(([n, v, t]) => `<div class="bar"><span>${n}</span><i style="width:${v*10}%">${v}</i><span>${t}</span></div>`).join("")}`;
    if (block.type === "chain") return `<ol class="chain">${block.items.map((t) => `<li>${typo(t)}</li>`).join("")}</ol>`;
    if (block.type === "slot") return ""; // Рамка сохранена в данных для будущего макета, но не выводится публично.
    switch (block.type) {
      case "research": return `<dl class="tour-research">${block.items.map(([count,label,detail]) =>
        `<div><dt><b>${esc(count)}</b> ${esc(label)}</dt><dd>${typo(detail)}</dd></div>`).join("")}</dl>`;
      case "methods": return `<dl class="tour-methods">${block.items.map(([label,detail]) =>
        `<div><dt>${esc(label)}</dt><dd>${typo(detail)}</dd></div>`).join("")}</dl>`;
      case "takeaway": return `<div class="tour-takeaway"><strong>Что изменилось в макетах</strong>${typo(block.text)}</div>`;
      case "picture": {
        const picture = tourImage(block.name, block.text);
        return block.name === "benchmark" ? `<figure class="tour-benchmark">${picture}
          <figcaption>Нажмите на скриншот из Figma, чтобы рассмотреть пометки</figcaption></figure>` : picture;
      }
      case "phones": return `<div class="tour-phones">${block.items.map(([name,title]) => tourImage(name,title,true)).join("")}</div>`;
      case "voices": return `<div class="tour-note">По материалам интервью и отзывов, в пересказе</div>
        <div class="tour-voices">${block.items.map((line,i) => `<div><strong>${typo(block.findings[i])}</strong><blockquote>«${typo(line)}»</blockquote></div>`).join("")}</div>`;
      case "flow": return `<ol class="tour-flow">${block.items.map(item => `<li>${typo(item)}</li>`).join("")}</ol>`;
      case "heading": return `<h3>${typo(block.text)}</h3>`;
      case "quote": return `<div class="study-jobs"><blockquote>${typo(block.text)}</blockquote></div>`;
      case "list": {
        const tag = block.ordered ? "ol" : "ul";
        return `<${tag}>${block.items.map((item) => `<li>${typo(item)}</li>`).join("")}</${tag}>`;
      }
      case "table": return `<div class="article-table-wrap" role="region" aria-label="${esc(block.headers.join(" — "))}" tabindex="0">
        <table class="article-table">
          <thead><tr>${block.headers.map((cell) => `<th scope="col">${typo(cell)}</th>`).join("")}</tr></thead>
          <tbody>${block.rows.map((row) => `<tr>${row.map((cell, index) => index === 0
            ? `<th scope="row">${typo(cell)}</th>` : `<td>${typo(cell)}</td>`).join("")}</tr>`).join("")}</tbody>
        </table>
      </div>`;
      default: return `<p>${typo(block.text)}</p>`;
    }
  }

  function tourImage(name, title, phone = false) {
    const src = "assets/teriberka/" + name;
    const sizes = {home:[1600,822], tours:[1344,1332], map:[1344,700], places:[1344,1780],
      whale:[1600,842], prep:[1344,2490], request:[1344,900], board:[4078,2120], benchmark:[2200,616]};
    const [w,h] = phone ? [360,1160] : sizes[name];
    return `<button class="tour-picture" type="button" aria-haspopup="dialog" aria-label="Открыть макет. ${esc(title)}"
      data-study-image="${src}${phone || name === 'benchmark' ? '-full' : ''}.webp" data-study-title="${esc(title)}">
      <img src="${src}.webp" loading="lazy" width="${w}" height="${h}" alt="${esc(title)}">
      ${phone ? `<span>${esc(title)}</span>` : ""}
    </button>`;
  }

  function renderTours(c, back) {
    const {status, note, sections} = c.article;
    const nav = [["problem", "Продуктовая проблема"], ["solutions", "Решения"], ["impact", "Результаты"]];
    $("#app").innerHTML = `${topbar(back)}
      <main class="case-study case-article tours">
        <header class="container case-hero">
          <div class="label meta-parts">${[c.tag,c.company,c.duration,c.platforms.join(" и ")].map(part=>`<span>${esc(part)}</span>`).join(" ")}</div>
          <h1 class="case-h1">${typo(c.title)}</h1>
          <dl class="meta-table tour-opening-meta"><dt>О проекте</dt><dd>${typo(c.opening.problem)}</dd><dt>Моя роль</dt><dd>${typo(c.opening.role)}</dd></dl>
          <h2>Результаты</h2>
          <p class="tour-status">${typo(status)}</p>
          ${caseResults(c.results)}
          <p class="tour-note">${typo(note)}</p>
        </header>
        <div class="container study-images">${cover(c, { big: true, showResult: false })}</div>
        <div class="container case-layout">
          ${caseNav(nav)}
          <article class="case-content">
            ${sections.map(s => studySection(s.id, s.title, s.blocks.map(articleBlock).join(""))).join("")}
            <section id="impact" class="case-section" aria-labelledby="impact-heading">
              <h2 id="impact-heading">Результаты</h2>
              <div>
                <p class="tour-status">${typo(status)}</p>
                ${caseResults(c.results)}
                <p class="tour-note">${typo(note)}</p>
              </div>
            </section>
          </article>
        </div>
      </main>${contactsBlock()}`;
    initCaseNav();
    initStudyVisuals();
  }

  function renderArticleCase(c, back, next) {
    const { intro, status, sections, link } = c.article;
    const navItems = [["problem", "Продуктовая проблема"], ["solutions", "Решения"], ["impact", "Результаты"]]
      .filter(([id]) => sections.some((section) => section.id === id));
    $("#app").innerHTML = `
      ${topbar(back)}
      <main class="case-study case-article">
        ${caseHero(c)}
        <section class="container study-opening">
          ${caseResults(c.results)}
          <div class="study-images reveal">${cover(c, { big: true, showResult: false })}</div>
          <div class="prose study-intro">
            ${studyParagraphs(intro)}
            ${link ? `<p><a class="btn btn--dark" href="${esc(link.url)}" ${ext}>${typo(link.label)}</a></p>` : ""}
          </div>
        </section>
        <div class="container case-layout">
          ${caseNav(navItems)}
          <article class="case-content">
            ${sections.filter(section => section.blocks.some(block => block.type !== "slot")).map((section) => studySection(section.id, section.title, `${section.blocks.map(articleBlock).join("")}`)).join("")}
          </article>
        </div>
        ${caseResultsEnd(c)}
      </main>
      ${contactsBlock()}`;
    initCaseNav();
  }

  function initStudyVisuals() {
    const openerSelector = "[data-study-image], [data-study-screen]";
    if (!$(openerSelector)) return;
    const dialog = document.createElement("dialog");
    dialog.className = "study-visual-dialog";
    dialog.setAttribute("aria-labelledby", "study-visual-title");
    dialog.innerHTML = `<header><h2 id="study-visual-title"></h2><div class="study-visual-tools"><button type="button" data-visual-zoom aria-pressed="false">Увеличить</button><button type="button" data-visual-close aria-label="Закрыть изображение">Закрыть ×</button></div></header><div class="study-visual-canvas"><img alt=""></div><p class="study-visual-help">Масштаб можно изменить кнопкой «Увеличить». Esc — закрыть</p>`;
    document.body.append(dialog);
    const canvas = $(".study-visual-canvas", dialog);
    const img = $("img", dialog);
    const screen = document.createElement("div");
    screen.className = "nova-enlargement";
    screen.hidden = true;
    canvas.append(screen);
    const zoom = $("[data-visual-zoom]", dialog);
    let opener, previousOverflow;
    document.addEventListener("click", (event) => {
      const button = event.target.closest(openerSelector);
      if (!button) return;
      opener = button;
      const isScreen = button.hasAttribute("data-study-screen");
      screen.hidden = !isScreen;
      img.hidden = isScreen;
      screen.replaceChildren();
      if (isScreen) {
        screen.append(button.firstElementChild.cloneNode(true));
      } else {
        if (button.dataset.studyImage.endsWith("benchmark-full.webp")) {
          img.width = 10000;
          img.height = 2802;
        } else {
          img.removeAttribute("width");
          img.removeAttribute("height");
        }
        img.src = button.dataset.studyImage;
        img.alt = $("img", button)?.alt||button.dataset.studyTitle;
      }
      $("h2", dialog).textContent = button.dataset.studyTitle;
      const benchmark = button.dataset.studyImage?.endsWith("benchmark-full.webp");
      canvas.classList.toggle("tour-detail", !!benchmark);
      canvas.classList.remove("is-zoomed");
      zoom.setAttribute("aria-pressed", "false");
      zoom.textContent = "Увеличить";
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      dialog.showModal();
      canvas.scrollTo(0, 0);
      if (benchmark) {
        const rect = button.getBoundingClientRect();
        const x = event.detail ? (event.clientX - rect.left) / rect.width : 0;
        const y = event.detail ? (event.clientY - rect.top) / rect.height : 0;
        zoom.click();
        const position = new ResizeObserver(() => {
          if (img.offsetWidth <= canvas.clientWidth) return;
          position.disconnect();
          canvas.scrollTo(x * img.offsetWidth - canvas.clientWidth / 2, y * img.offsetHeight - canvas.clientHeight / 2);
        });
        position.observe(img);
        dialog.addEventListener("close", () => position.disconnect(), { once: true });
      }
      $("[data-visual-close]", dialog).focus();
    });
    zoom.addEventListener("click", () => {
      const enlarged = canvas.classList.toggle("is-zoomed");
      zoom.setAttribute("aria-pressed", String(enlarged));
      zoom.textContent = enlarged ? "Вписать" : "Увеличить";
    });
    $("[data-visual-close]", dialog).addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => {
      document.body.style.overflow = previousOverflow;
      opener?.focus({ preventScroll: true });
    });
  }

  function renderAutobetCase(c, back) {
    const nav = [['problem','Продуктовая проблема'],['solutions','Решения'],['impact','Результаты']];
    const imageDimensions={"setup":[1002,1090],"audit-rounds":[222,365],"d3":[334,150],"win-a":[510,226],"d1":[334,150],"double":[1530,342],"m1":[194,319],"m3":[614,319],"qa":[536,304],"benchmark":[2055,1001],"after":[1530,1812],"sum":[1530,342],"lost":[1530,1470],"coefficient":[1530,342],"desktop":[2600,1630],"live":[1002,1090],"loss-a":[510,226],"flow-2":[2080,1165],"win-b":[510,226],"win":[1002,1090],"m2":[194,319],"mobile":[876,2076],"field1":[1530,333],"old":[510,238],"loss-b":[510,226],"before":[1530,1812],"series":[1530,342],"audit-web":[525,236],"flow-1":[2080,1566],"audit-settings":[222,365],"field2":[1530,333],"d2":[334,150],"new":[510,238],"won":[1530,1470]};
    const pic = (key,title) => {
      const url='assets/whiteout/'+key+'.fast.webp';
      const [w,h]=imageDimensions[key];
      return `<button class="nova-picture" type="button" aria-label="Увеличить изображение. ${title}" data-study-title="${title}" data-study-image="${url}" aria-haspopup="dialog"><img loading="lazy" decoding="async" src="${url}" width="${w}" height="${h}" alt="${title}"></button>`;
    };
    const fig=(key,title,desc=title)=>`<figure>${pic(key,title)}<figcaption>${desc}</figcaption></figure>`;
    const sec=(id,name,body)=>`<section class="nova-section" id="${id}"><h2>${name}</h2>${body}</section>`;
    const rows=(items,labels=['Метод','Что я проверила'])=>`<table class="wo-table"><thead><tr>${labels.map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${items.map(([k,d])=>`<tr><th scope="row">${k}</th><td>${d}</td></tr>`).join('')}</tbody></table>`;
    const study=c.study;
    const copy=esc;
    const arrow = `<svg class="nova-arrow" width="36" height="22" viewBox="0 0 36 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 11h31m-9-9 9 9-9 9"/></svg>`;
    const down = `<span class="nova-down">${arrow}</span>`;
    const fork = '<span class="nova-fork" aria-hidden="true"><i></i><i></i></span>';
    const tree = `
      <div class="nova-tree">
        <h3>Что измерили после релиза</h3>
        ${fork}
        <div class="nova-branches">${study.metrics.map(([label, measured, proposed]) =>
          `<div><strong>${label}</strong><p>${copy(measured)}</p>${down}<small>Что ещё я бы проверила</small><p>${copy(proposed)}</p></div>`
        ).join('')}</div>
      </div>`;
    const flow = `
      <p class="nova-intro">Для выигрыша и проигрыша игрок может задать разные правила. Серия заканчивается, когда раунды исчерпаны, достигнут лимит или игрок нажал «Стоп»</p>
      <figure>${pic('flow-1','Как работает автоставка — настройка, исход раунда, пересчёт и остановка серии')}
        <figcaption>Серии с удвоением и возвратом к начальной ставке</figcaption></figure>
      <p class="flow-question">В каждом примере ставка выросла с 2 € до 4 €. Что произойдёт дальше, зависит от результата 2-го раунда и выбранного правила</p>
      <figure>${pic('flow-2','Изменение ставки за 3 раунда — 2 €, 4 €, затем 8 € или 2 € в зависимости от правила')}</figure>`;
    $('#app').innerHTML=`${topbar(back)}
    <main class="case-study case-autobet whiteout container">
      <header class="wo-head">
        <div><h1>${typo(c.title)}</h1><p>После удвоения игра списывала 4 €, а в панели оставались 2 €. Теперь игрок видит текущую и следующую ставки и знает, сколько раундов осталось</p></div>
        <dl><div><dt>Тип проекта</dt><dd>FunTech, B2C, NDA</dd></div><div><dt>Платформы</dt><dd>Веб и приложение</dd></div><div><dt>Роль</dt><dd>Продуктовый дизайнер</dd></div><div><dt>Статус проекта</dt><dd>${typo(c.opening.status)}</dd></div></dl>
      </header>
      <div class="wo-overview">
        <div><h3>Моя работа</h3><ul><li>Аудит сценария и анализ обращений</li><li>Макеты для веба и приложения</li><li>Проверка переходов перед релизом</li></ul></div>
        <div><h3>Результаты</h3><ul>${c.results.map(r=>`<li><strong>${esc(r.value)}</strong> ${typo(r.label)}</li>`).join("")}</ul></div>
      </div>
      <div class="study-images intro-cover">${cover(c, { big: true, showResult: false })}</div>
      <div class="nova-layout">${caseNav(nav)}
      <article class="nova-body">
        ${sec('problem','Продуктовая проблема',`<div class="nova-pair nova-problems">${[
          ['sum','Суммы не совпадали','Панель показывала начальную ставку даже после удвоения'],
          ['double','Следующую ставку считали в уме','Чтобы узнать сумму следующего списания, нужно было вспомнить правило и удвоить ставку'],
          ['series','Серию останавливали вручную','Чтобы закончить серию после 10 раундов, нужно было вовремя нажать «Стоп»'],
          ['coefficient','Коэффициент выглядел как сумма','По числу 2.50 без знака × было сложно понять, что это множитель']
        ].map(([k,s,v])=>`<div>${pic(k,s)}<h3>${s}</h3><p>${v}</p></div>`).join('')}</div>
        <div class="nova-pair consequences"><div><h3>Для игрока</h3><p>Чтобы проверить списание, приходилось открывать историю и вспоминать, какое правило сработало</p></div><div><h3>Для бизнеса</h3><p>Поддержке приходилось объяснять, почему в истории и на игровой панели видны разные суммы</p></div></div>`)}
        ${sec('originals','Как выглядела реальная игра',`
          <div class="nova-pair">${fig('old','До изменений')}${fig('new','После релиза')}</div>
          <p class="label-note">Из-за NDA я размыла оригиналы. В WHITEOUT сохранила механику игры, а графику и суммы заменила</p>`)}
        ${sec('context','Настройка автоставки',`<p class="nova-intro">Игрок указывает начальную ставку и выбирает, как менять её после выигрыша и проигрыша. Дальше игра сама размещает ставки</p>${pic('desktop','WHITEOUT — игровое поле, история и панель автоставки')}`)}
        ${sec('comparison','В панели 2 €, в раунде уже 4 €',`<p class="nova-intro">Игрок выбрал удвоение после выигрыша. Во 2-м раунде ставка выросла до 4 €. Ещё один выигрыш увеличил её до 8 €</p><div class="nova-pair">${pic('before','До — видна только базовая сумма')}${pic('after','После — текущая ставка 4 €, следующая 8 €')}</div>`)}
        ${sec('research','Исследования и UX-аудит',rows([
          ['UX-аудит','Сверила историю ставок с панелью. После удвоения история обновлялась, а панель продолжала показывать начальную сумму'],
          ['Вопросы игроков','Изучила обращения по поводу суммы ставки, которые передал менеджер продукта'],
          ['Сравнение 6 игр','Проверила, где игрок задаёт число раундов и как следит за серией'],
          ['Логика расчёта','Вместе с разработчиками разобрала, в какой момент после выигрыша и проигрыша известна следующая сумма']
        ])+`<div class="nova-insight"><h3>Наблюдение</h3><p>При автовыводе игра успевает показать следующую ставку до конца раунда. При проигрыше раунд заканчивается сразу, и новая сумма уже становится текущей</p></div>
        <div class="wo-audit">${fig('audit-web','Настройки автоставки на компьютере','Настройки на компьютере и телефоне. Справа открыт выбор числа раундов')}${pic('audit-settings','Настройки серии на телефоне')}${pic('audit-rounds','Выбор числа раундов на телефоне')}</div>`)}
        ${sec('benchmark','Бенчмарк 6 конкурентов',`<p class="nova-intro">Я проследила путь от настройки до смены ставки. В каждом примере отмечала, что игрок видит до запуска и что остаётся на экране во время серии</p>${fig('benchmark','Сравнение настроек и активной серии в 6 играх','Рабочая доска с пометками по каждой игре')}${rows([["Длина серии","Число раундов можно ввести вручную или выбрать из списка. Чтобы обойтись без клавиатуры, я предложила 5 вариантов — 5, 10, 25, 50 и 100"],["Остаток раундов","В одной игре остаток показывали на кнопке остановки, в другой — на месте настроек. Я выбрала второй вариант. Игрок видит счётчик там, где только что задал длину серии"],["Сумма ставки","В одной из игр под игровым полем была только текущая ставка. Чтобы игроку не пришлось считать следующую в уме, я поставила обе суммы рядом"]],["Параметр","Наблюдения и решения"])}`)}
        ${sec('metrics','Дерево метрик',`<p class="nova-intro">${study.hypothesis}</p>${tree}<h3 class="nova-subhead">Задачи пользователя (JTBD)</h3><ol class="nova-jobs">${study.jobs.map(s=>`<li><span>${s}</span></li>`).join('')}</ol>`)}
        <section class="nova-section" id="user-flow"><h2>Путь пользователя</h2>${flow}</section>
        ${sec('solutions','Решения',`<p class="nova-intro">Для счётчика я использовала то же место, где игрок выбирает число раундов. Под текущую и следующую ставки отвела одну строку</p>
        <div class="wo-trio">${fig('setup','Настройка','Игрок выбирает 10 раундов и нажимает «Играть». Стартовая ставка — 2 €')}${fig('live','Активный раунд','Во 2-м раунде ставка выросла до 4 €. Пока исход неизвестен, в соседнем поле виден индикатор')}${fig('win','После выигрыша','После выигрыша в соседнем поле появляются 8 €. Осталось 8 из 10 раундов')}</div>
        <figure class="wo-gallery"><div class="wo-trio">${[1,2,3].map(i=>pic('d'+i,'Рабочий экран '+i+' (NDA)')).join('')}</div><figcaption>Рабочие макеты панели для веба</figcaption></figure>
        <h3 class="nova-subhead">Когда обновляется сумма ставки</h3><p>При ставке 4 € выигрыш удваивает сумму до 8 €, а проигрыш возвращает её к начальным 2 €</p>
        <div class="nova-pair transitions">${pic('won','Выигрыш — следующая сумма 8 € видна до конца раунда')}${pic('lost','Проигрыш — в новом раунде ставка возвращается к 2 €')}</div>
        <p class="label-note">На рабочих макетах я отдельно проверила возврат к начальной сумме после каждого исхода</p>
        <div class="nova-pair wo-return">${[['win','После выигрыша'],['loss','После проигрыша']].map(([key,title])=>`<figure>${pic(key+'-a',title+' — результат раунда')}${pic(key+'-b',title+' — следующий раунд')}<figcaption>${title}</figcaption></figure>`).join('')}</div>
        <h3 class="nova-subhead">Коэффициент автовывода</h3><div class="nova-pair">${fig('field1','До — автовывод')}${fig('field2','После — коэффициент автовывода')}</div>
        <p class="label-note">Я уточнила название поля и добавила знак ×, чтобы 2.50× было сложнее принять за сумму в евро. Кнопку запуска везде назвала «Играть»</p>`)}
        ${sec('adaptive','Веб и приложение',`<div class="wo-devices">${fig('desktop','На компьютере настройки справа от игры')}${fig('mobile','На телефоне — под игровым полем')}</div>
        <figure class="wo-gallery"><div class="wo-mobile">${[1,2,3].map(i=>pic('m'+i,'Мобильный макет '+i+' (NDA)')).join('')}</div><figcaption>Приложение в книжной и альбомной ориентации</figcaption></figure>`)}
        ${sec('qa','Передача в QA и релиз',`<p class="nova-intro">Передала в разработку прототип и описание состояний. Вместе с QA проверила 4 сочетания исхода и правила изменения ставки</p>
        <div class="wo-qa">${fig('qa','Макеты для проверки перед релизом')}<ol class="wo-steps">${study.qa.map(([k,d])=>`<li><strong>${k}</strong><p>${d}</p></li>`).join('')}</ol></div>`)}
        ${sec('impact','Результаты',`<dl class="nova-results">${c.results.map((r,i)=>`<div><dt>${study.resultCopy[i]}</dt><dd>${r.value}</dd></div>`).join('')}</dl><p class="nova-method">Источник — данные PM за сопоставимые периоды до и после релиза. Вклад редизайна отдельно не измеряли</p>`)}
      </article></div>
    </main>${contactsBlock()}`;
    initStudyVisuals();
    initCaseNav();
  }

  function initCaseNav() {
    const nav = $(".case-nav");
    if (!nav) return;
    const links = $$("a", nav);
    const targets = links.map((a) => document.getElementById(a.getAttribute("href").slice(1)));
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = innerHeight * 0.35;
      let current = -1;
      let nearest = -Infinity;
      targets.forEach((el, i) => {
        const top = el?.getBoundingClientRect().top;
        if (top <= line && top > nearest) { nearest = top; current = i; }
      });
      links.forEach((a, i) => (i === current ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    };
    addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
    update();
  }

  // ---------- поведение ----------
  // Две кромки и встречные ряды нитей. Смещение стежков даёт плетение «ёлочкой».
  function strapThreads() {
    const threads = [];
    const stitch = (x, size, color, opacity, offset) => {
      const dash = offset == null ? "" : `stroke-dasharray=".9 2.85" stroke-dashoffset="${offset}"`;
      threads.push(`<use href="#strap-axis" x="${x}%" stroke="${color}" stroke-opacity="${opacity}"
        style="stroke-width:calc(var(--strap) * ${size})" ${dash}/>`);
    };
    for (const side of [-1, 1]) {
      const edge = 5.02 * side;
      stitch(edge, .122, "#0b1c60", .52);
      stitch(edge, .077, "#8299ff", .58);
      stitch(edge, .067, "#e2eeff", .32, 0);
      for (let i = 0; i < 6; i++) {
        const x = side * (.37 + i * .73);
        const shift = i * .9 + (i % 2) * .45 + (side > 0 ? .24 : 0);
        stitch(x, .041, "#d9e4ff", i % 2 ? .15 : .06);
        stitch(x, .061, "#08164c", .34, shift + 1.77);
        stitch(x, .049, "#e8f4ff", side < 0 ? .32 : .25, shift);
      }
    }
    return threads.join("");
  }

  // Маятник с общей точкой подвеса для ленты и зажима.
  function initBadge() {
    const stage = $("#badgeStage"), badge = $("#badge");
    if (!stage || !badge) return;
    const strap = $(".strap", stage);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    let width, height, drop, length, limit, compact, speed;
    let phase = Math.PI, angle = 0, velocity = 0, lift = 0, liftSpeed = 0;
    let visible = false, started = false, drag = null, frame = 0, previous = 0;

    function draw() {
      const x = width / 2;
      const span = length - lift;
      const dx = span * Math.sin(angle);
      const y = drop - length + span * Math.cos(angle);
      badge.style.transform = `translate3d(${dx}px,${y}px,0) rotate(${-angle}rad)`;
      // Верх ленты закреплён. Касательная внизу всегда совпадает с осью зажима.
      const bend = compact ? 0 : drop - length * 1.6;
      const tipX = x + dx + width * .055 * Math.sin(angle);
      const tipY = y + width * .055 * Math.cos(angle);
      const neck = Math.min(span * .56, (tipY - bend) * .48);
      const cx = tipX - neck * Math.sin(angle);
      const cy = tipY - neck * Math.cos(angle);
      strap.setAttribute("d",
        `M${x} ${compact ? 0 : -900} V${bend} C${x} ${bend + (tipY - bend) * .32} ${cx} ${cy} ${tipX} ${tipY}`);
    }
    function layout() {
      const rect = stage.getBoundingClientRect();
      width = rect.width;
      if (!width) return;
      height = width * 1266 / 580;
      compact = matchMedia("(max-width: 720px)").matches;
      drop = width * (compact ? .35 : .32);
      length = drop + (compact ? 0 : width * .78);
      // Силу раскачивания определяет расстояние от края карточки до текста и края окна.
      const left = compact
        ? Math.max($(".hello").getBoundingClientRect().right, $(".hero-looking span").getBoundingClientRect().right)
        : $(".hero-intro").getBoundingClientRect().right;
      const room = Math.min(innerWidth - rect.right, rect.left - left) - 8;
      limit = Math.asin(clamp(room / (height + length), .045, .34));
      speed = clamp(4.4 * Math.sqrt(195 / width), 4.15, 5.3);
      angle = clamp(angle, -limit, limit);
      lift = clamp(lift, 0, drop * .55);
      stage.style.setProperty("--strap", `${width * .115}px`);
      stage.style.setProperty("--stage-h", `${height + drop}px`);
      draw();
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = previous = 0;
    }
    function settle() {
      stop();
      angle = velocity = lift = liftSpeed = 0;
      draw();
    }
    function start() {
      if (!frame && visible && !drag && !motion.matches && !document.hidden)
        frame = requestAnimationFrame(tick);
    }
    function tick(now) {
      frame = 0;
      let remaining = previous ? clamp((now - previous) / 1000, 0, .05) : 0;
      previous = now;
      // Небольшой шаг интегрирования сохраняет плавность и на экранах 120 Гц.
      while (remaining > 0) {
        const dt = Math.min(remaining, 1 / 120);
        remaining -= dt;
        // Плавно смещаем точку равновесия, сохраняя инерцию после отпускания.
        phase = (phase + dt * 2 * Math.PI / 4.6) % (2 * Math.PI);
        const sway = (compact ? .019 : .014) * Math.sin(phase);
        velocity -= (speed * speed * Math.sin(angle - sway) + 3.45 * velocity) * dt;
        angle += velocity * dt;
        if (Math.abs(angle) > limit) {
          angle = Math.sign(angle) * limit;
          velocity = 0;
        }
        liftSpeed -= (225 * lift + 30 * liftSpeed) * dt;
        lift += liftSpeed * dt;
      }
      draw();
      start();
    }
    layout();
    document.fonts.ready.then(layout);
    new ResizeObserver(layout).observe(badge);
    window.addEventListener("resize", layout);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) { stop(); return; }
      if (!started) {
        started = true;
        if (!motion.matches) {
          angle = Math.min(limit * .58, .108);
          draw();
        }
      }
      start();
    }).observe(stage);
    motion.addEventListener("change", () => motion.matches ? settle() : start());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });

    badge.addEventListener("pointerdown", e => {
      if (drag || !e.isPrimary || e.button !== 0) return;
      e.preventDefault();
      stop();
      badge.setPointerCapture(e.pointerId);
      const rect = stage.getBoundingClientRect();
      const ax = rect.left + width / 2, ay = rect.top + drop - length;
      drag = {id:e.pointerId, ax, ay, x:e.clientX, y:e.clientY, angle, lift,
        bearing:Math.atan2(e.clientX - ax, Math.max(1,e.clientY - ay)),
        last:e.timeStamp, moved:false};
      velocity = liftSpeed = 0;
      badge.classList.add("is-drag");
    });
    badge.addEventListener("pointermove", e => {
      if (e.pointerId !== drag?.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx,dy) < 3) return;
      drag.moved = true;
      const bearing = Math.atan2(e.clientX - drag.ax, Math.max(width * .18, e.clientY - drag.ay));
      const next = clamp(drag.angle + bearing - drag.bearing, -limit, limit);
      const dt = clamp((e.timeStamp - drag.last) / 1000, .008, .08);
      const rate = clamp((next - angle) / dt, -1.15, 1.15);
      velocity += (rate - velocity) * (1 - Math.exp(-dt * 24));
      angle = next;
      lift = clamp(drag.lift - dy - length * (Math.cos(drag.angle) - Math.cos(angle)), 0, drop * .55);
      drag.last = e.timeStamp;
      draw();
    });
    const release = e => {
      if (e.pointerId !== drag?.id) return;
      const grip = drag;
      drag = null;
      badge.classList.remove("is-drag");
      if (motion.matches || !visible || document.hidden) { settle(); return; }
      if (e.type !== "pointerup") velocity = 0;
      else if (!grip.moved) {
        // Лёгкое касание отводит карточку в сторону нажатия.
        velocity = (grip.x >= grip.ax ? 1 : -1) * Math.min(.38, limit * 2.2);
      } else {
        velocity *= Math.exp(-Math.max(0, e.timeStamp - grip.last) / 55);
        const free = Math.sqrt(Math.max(0, limit * limit - angle * angle));
        velocity = clamp(velocity, -speed * free, speed * free);
      }
      start();
    };
    for (const type of ["pointerup","pointercancel","lostpointercapture"])
      badge.addEventListener(type,release);
  }


  // Корги и кот говорят по очереди, пока видны на экране.
  function initPets() {
    const pets = $$(".pet");
    if (!pets.length) return;
    const visible = new Set();
    const lineIndex = new Map(pets.map((pet) => [pet, 0]));
    let next = 0, timer, hideTimer;
    const pause = () => {
      clearTimeout(timer);
      clearTimeout(hideTimer);
      pets.forEach((pet) => pet.classList.remove("is-talk"));
    };
    const speak = () => {
      if (document.hidden || !visible.size) return;
      const available = pets.filter((pet) => visible.has(pet));
      const pet = available[next++ % available.length];
      const lines = PET_LINES[pet.dataset.pet];
      const n = lineIndex.get(pet);
      $(".pet-say", pet).textContent = lines[n % lines.length];
      lineIndex.set(pet, n + 1);
      pet.classList.add("is-talk");
      hideTimer = setTimeout(() => pet.classList.remove("is-talk"), 3400);
      timer = setTimeout(speak, 6200);
    };
    const resume = () => {
      pause();
      if (!document.hidden && visible.size) timer = setTimeout(speak, 1200);
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      });
      resume();
    }, { threshold: 0.4 });
    pets.forEach((pet) => observer.observe(pet));
    document.addEventListener("visibilitychange", resume);
    addEventListener("pagehide", pause);
    addEventListener("pageshow", resume);
  }

  // плашки можно перетаскивать мышкой
  function initPills() {
    if (!matchMedia("(pointer: fine)").matches) return;
    let z = 1;
    $$(".pill").forEach((el) => {
      let sx = 0, sy = 0, ox = 0, oy = 0;
      el.addEventListener("pointerdown", (e) => {
        el.setPointerCapture(e.pointerId);
        sx = e.clientX - ox;
        sy = e.clientY - oy;
        el.classList.add("is-drag");
        el.parentElement.style.zIndex = ++z;
      });
      el.addEventListener("pointermove", (e) => {
        if (!el.classList.contains("is-drag")) return;
        ox = e.clientX - sx;
        oy = e.clientY - sy;
        el.style.setProperty("--x", `${ox}px`);
        el.style.setProperty("--y", `${oy}px`);
      });
      const up = () => el.classList.remove("is-drag");
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
    });
  }

  // счётчик: «+18%» досчитывает от 0 до 18
  function countUp(el) {
    const raw = el.dataset.count;
    if (el.closest(".case-study") && /[а-яё]/i.test(raw)) return;
    const m = raw.match(/^(.*?)(\d+(?:[.,]\d+)?)(.*)$/);
    if (!m || reduceMotion) return;
    const [, pre, num, post] = m;
    const target = parseFloat(num.replace(",", "."));
    const decimals = (num.split(/[.,]/)[1] || "").length;
    const sep = num.includes(",") ? "," : ".";
    const t0 = performance.now();
    const dur = 1100;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const v = target * (p === 1 ? 1 : 1 - Math.pow(2, -10 * p));
      el.textContent = pre + v.toFixed(decimals).replace(".", sep) + post;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = raw;
    };
    requestAnimationFrame(tick);
  }

  function initReveal() {
    const els = $$(".reveal, [data-count]");
    if (!("IntersectionObserver" in window) || reduceMotion || matchMedia("(max-width: 720px)").matches) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        if (en.target.dataset.count) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px 80px 0px" });
    document.documentElement.classList.add("reveal-ready");
    els.forEach((el) => io.observe(el));
  }

  // если фото или скриншот не нашёлся — показываем заглушку
  function initImageFallbacks() {
    $$("img[data-fallback]").forEach((img) => {
      const swap = () => {
        if (img.dataset.fallback === "photo") {
          img.outerHTML = `<div class="photo-ph">ваше<br>фото</div>`;
        } else {
          const c = D.cases.find((x) => x.id === img.dataset.case);
          img.outerHTML = skeleton(c || {});
        }
      };
      img.addEventListener("error", swap, { once: true });
      if (img.complete && img.naturalWidth === 0) swap();
    });
  }

  function initCopy() {
    const toast = $("#toast");
    const button = $("[data-copy]");
    if (!button || !toast) return;
    const label = $(".copy-text", button);
    const original = label.textContent;
    let timer;
    button.addEventListener("click", async () => {
      clearTimeout(timer);
      const value = button.dataset.copy;
      let success = false;
      try {
        await navigator.clipboard.writeText(value);
        success = true;
      } catch {
        // Для локального HTML в браузерах с ограниченным доступом к буферу.
        const address = button.previousElementSibling;
        const selection = window.getSelection();
        if (address && selection) {
          selection.selectAllChildren(address);
          try { success = document.execCommand("copy"); } catch {}
          if (success) selection.removeAllRanges();
        }
      }
      button.classList.toggle("is-copied",success);
      label.textContent = success ? "Скопировано" : original;
      toast.textContent = success ? button.dataset.copyMessage : "Скопируйте выделенный адрес вручную";
      toast.classList.toggle("copy-confirmed",success);
      toast.classList.add("show");
      timer = setTimeout(() => {
        button.classList.remove("is-copied");
        label.textContent = original;
        toast.classList.remove("show");
      }, success ? 2000 : 3800);
    });
  }

  // Одинаковая типографика в статьях, подписях и схемах.
  function formatCase(){
    const main=$('main.case-study');
    if(!main)return;
    const glue=new Set(('а в во на с со к ко у о об обо от ото до за из изо из-за из-под по под подо над перед передо при про для без безо через чрез между после вместо возле рядом около вокруг внутри вне кроме вдоль среди сквозь ради согласно благодаря относительно против мимо напротив путём поверх изнутри по-над '+
      'и но или да не ни я мы он вы ты её его их как что бы то же ли если чтобы чем так где пока это уже ещё поэтому вблизи помимо спустя вследствие навстречу насчёт').split(' '));
    const format=text=>text
      .replace(/([\p{L}]+(?:-[\p{L}]+)*)[ \u00a0]+(?=\S)/gu,(s,word)=>glue.has(word.toLowerCase())?word+NBSP:s)
      .replace(/(\d)[ \u00a0]+(?=[\p{L}€₽$%×])/gu,'$1'+NBSP)
      .replace(/п\.[ \u00a0]*п\./gu,'п.'+NBSP+'п.')
      .replace(/ +(?=[—–→])/gu,NBSP).replace(/→ +/gu,'→'+NBSP)
      .replace(/(\d) (из|до) (\d)/gu,'$1'+NBSP+'$2'+NBSP+'$3');
    const walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const n=walker.currentNode;
      if(!n.data.trim()||n.parentElement.closest('svg,script,style,.cover,code'))continue;
      let text=n.data;
      if(!n.nextSibling && !n.parentElement.matches('strong,b,i,em') && !/(?:п\.\s*п\.|т\.\s*[дпке]\.|др\.|руб\.|мин\.|тыс\.|\.\.\.)\s*$/iu.test(text)){
        text=text.replace(/\.(?=\s*$)/u,'');
      }
      n.data=format(text);
    }
    for(const node of $$('[data-count]',main))node.dataset.count=node.textContent;
  }

  if (document.body.dataset.page === "case") {
    renderCase();
    formatCase();
  }
  else {
    renderHome();
    initGallery();
  }
  if(location.protocol==="file:"){
    const localPDF=document.querySelector("a[download]")
    if(localPDF) localPDF.addEventListener("click",function(event){
      if(window.pdfContent){
        if(!this.href.startsWith("blob:"))this.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(window.pdfContent),c=>c.charCodeAt(0))],{type:"application/pdf"}))
      }
    })
    const loader=document.createElement("script")
    loader.src="assets/resume.js"
    document.head.append(loader)
  }
  initImageFallbacks();
  initReveal();
  initCopy();
})();
