// Страница МИФ. Оба адреса (mif.html и case.html?id=mif) используют одни данные.
(() => {
  const sources = {
    shelf: [1280,493,'Новые книги на главной'],
    books: [350,438,'Новые книги в мобильной версии'],
    desktop: [1440,3452,'Новая главная на компьютере'],
    mobile: [390,4013,'Новая главная на телефоне'],
    'old-home':[1521,2043,'Главная до редизайна с иконкой поиска и блоком объявлений'],
    'new-home':[1440,2043,'Главная после редизайна с открытым поиском и подборками по задачам'],
    competitors:[1934,1370,'Рабочий файл с экранами книжных сервисов, референсами и таблицей сравнения'],
    process:[1968,714,'Рабочий файл проекта от сбора референсов и гипотез до макетов и компонентов'],
    topic: [884,642,'Книги из подборки «Новая роль. Новые главы»'],
    search: [680,367,'Поиск по названию, автору или теме'],
    detail: [680,393,'Карточка книги «Гибкое сознание»']
  };
  function img(key, hero=false, preview=false) {
    const [w,h,alt]=sources[key];
    const filename = preview ? key+'-preview.fast.webp' : key + ((key==='new-home'||key==='desktop') ? '.fast.webp' : '.webp');
    return `<img src="assets/mif/${filename}" decoding="async" width="${w}" height="${h}" alt="${alt}" ${hero?'fetchpriority="high"':'loading="lazy"'}>`;
  }
  window.mifCover = (shapes, sticker = "", full=false) => `<div class="cover mi-cover">
    ${shapes}<span class="mi-monitor">${img('desktop',false,!full)}</span>
    <span class="mi-phone">${img('mobile',false,!full)}</span>${sticker}</div>`;
  function mock(key, caption, cls='') {
    const media=key==='shelf'
      ? `<picture><source media="(max-width:620px)" srcset="assets/mif/books.webp" width="350" height="438">${img(key)}</picture>`
      : img(key);
    return `<figure class="mi-figure ${cls}">
      <div class="mi-screen">${media}</div>
      <figcaption>${caption}</figcaption></figure>`;
  }
  const examples = [
    ['Яндекс Книги','Рядом с описанием есть действия «Читать книгу» и «Слушать аудиокнигу». Раздел «Мои книги» вынесен в навигацию','Пояснить, чем полезна книга, и дать быстрый доступ к личной библиотеке'],
    ['Литрес','На карточках видны рейтинг и метки «Текст» и «Аудио». Можно выбрать тему и настроить рекомендации','Показать форматы ещё до открытия карточки. Оставить настройку интересов добровольной'],
    ['КИОН Строки','В поиске есть подсказка о типах контента, а у книг с двумя форматами — действие «Читать и слушать»','Помочь выбрать формат и показать, когда одна книга доступна и в тексте, и в аудио'],
    ['WB Книги','Подборки названы по ситуациям, например «Послушать на прогулке». Видно, что входит в подписку','Назвать подборки по рабочим задачам, например «Подготовиться к переговорам», и отметить доступные материалы'],
    ['Альпина','В навигации разделены печатные, электронные и аудиокниги. Отдельно выделены лекторий и подборки','Развести типы контента в навигации. В корпоративной библиотеке с оплаченной подпиской можно обойтись без цен и корзины'],
    ['Бомбора и Эксмо','Рядом с книгами есть отрывки, интервью и статьи. У части карточек Эксмо есть короткие описания','Предложить начать знакомство с темой со статьи или отрывка и перейти к книге, если захочется узнать больше'],
    ['Литнет','В жанровых подборках видны статус произведения и дата обновления','Показывать характеристики, важные для каждого типа контента. Для курса это уровень, длительность и число уроков']
  ];
  const changes = [
    ['Книги ниже первого экрана. Внимание отвлекают объявления и промоблоки','Выделила книжные обложки, темы и блок «Продолжить»','Чтобы сотрудник сразу видел новые книги и мог вернуться к начатым'],
    ['Непонятно, с чего начать выбор книги','Вынесла поиск в шапку и разделила роли каталога и подборок','Чтобы сотрудник выбрал первый шаг в зависимости от запроса'],
    ['Задача «развить навыки руководителя» не подсказывает название книги','Назвала подборки по рабочим ситуациям','Чтобы можно было начать с рабочей задачи']
  ];
  function table(head,rows,label) {
    return `<table class="wo-table" aria-label="${label}"><thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([name,...rest])=>`<tr><th scope="row">${name}</th>${rest.map((v,i)=>`<td>${rest.length>1?`<span class="mi-col">${head[i+1]}</span>`:''}${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  const paths=[
    ['Знаю задачу','«Когда мне нужно развить навыки управления командой, я хочу найти книги по этой теме, чтобы выбрать материал, который поможет мне в работе»'],
    ['Знаю книгу или автора','«Когда я знаю название книги или автора, я хочу быстро найти нужный материал, чтобы перейти к его изучению»']
  ];
  const signs = {
    books:'<path d="M4 4h5v16H4zm5 0h4v16H9zm5 2 4-1 3 14-4 1zM4 8h5M9 16h4"/>',
    search:'<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/>',
    book:'<path d="M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0 0 4h12M5 5v15M10 7h5M10 11h3"/>',
    home:'<path d="m3 10 9-7 9 7v11h-7v-7h-4v7H3z"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    pen:'<path d="m4 15 11-11a3.5 3.5 0 0 1 5 5L9 20l-6 1zM13 6l5 5M4 15l5 5"/>',
    cursor:'<path d="M4 3 20 10l-7 3-3 7zM14 14l6 6"/>'
  };
  const icon=id=>`<svg class="mi-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${signs[id]}</svg>`;
  const arrow=`<svg class="mi-arrow" width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="M3 16H29M22 9l7 7-7 7"/></svg>`;
  function routes(){
    const node=(key,text,kind='')=>`<div class="mi-node ${kind}" data-node="${key}">${text}</div>`;
    const branch=(label,action)=>`<b>${label}</b><span>${action}</span>`;
    return `<div class="mi-intents">${paths.map(([task,quote],i)=>`<div class="mi-job"><h3>${icon(i?'search':'books')}${task}</h3><blockquote>${quote}</blockquote></div>`).join('')}</div>
      <h3 class="nova-subhead">Как сотрудник выбирает книгу</h3>
      <div class="mi-map">
        <svg class="mi-wires" aria-hidden="true"></svg>
        ${node('home',branch('Главная библиотеки','Как начать поиск?'),'mi-question')}
        ${node('topic',branch('Нужны ориентиры','Выбрать тему или подборку по задаче'),'mi-via')}
        ${node('query',branch('Есть запрос','Ввести тему, название или автора'),'mi-via')}
        ${node('collection','Материалы подборки')}
        ${node('found','Результаты поиска')}
        ${node('check','Есть подходящие материалы?','mi-question')}
        ${node('retry',branch('Нет','Уточнить запрос или снять фильтры'),'mi-retry')}
        ${node('evaluate','Сравнить пользу, формат и объём материалов','mi-wide-node')}
        ${node('card','Открыть карточку книги','mi-wide-node')}
        ${node('match','Книга подходит под задачу?','mi-question')}
        ${node('return',branch('Нет','Вернуться к списку, сохранив условия поиска'),'mi-retry')}
        ${node('ready','Когда начать?','mi-question')}
        ${node('now',branch('Сейчас','Выбрать доступный формат и начать читать или слушать'),'mi-complete')}
        ${node('later',branch('Позже','Сохранить в «Мою библиотеку»'),'mi-complete')}
      </div>`;
  }
  // Связи пересчитываются по фактическим размерам текста, включая переносы.
  function connectFlow(map) {
    const svg=map.querySelector('svg');
    function draw() {
      const area=map.getBoundingClientRect();
      if(!area.width)return;
      const pos={};
      for(const el of map.querySelectorAll('[data-node]')){
        const r=el.getBoundingClientRect();
        const l=r.left-area.left, t=r.top-area.top;
        pos[el.dataset.node]={l,t,r:l+r.width,b:t+r.height,x:l+r.width/2,y:t+r.height/2};
      }
      const {home,topic,query,collection,found,check,retry,evaluate,card,match,return:back,ready,now,later}=pos;
      const drawings=[];
      function line(points,head=true){
        const [x,y]=points.at(-1),[u,v]=points.at(-2);
        const dx=Math.sign(x-u),dy=Math.sign(y-v),s=4.5;
        let d='M'+points.map(p=>p.join(' ')).join('L');
        if(head)d+=`M${x-5*dx+s*dy} ${y-5*dy-s*dx}L${x} ${y}L${x-5*dx-s*dy} ${y-5*dy+s*dx}`;
        drawings.push(`<path d="${d}"/>`);
      }
      function yes(x,y){
        drawings.push(`<text x="${x}" y="${y}">Да</text>`)
      }
      const down=(a,b)=>line([[a.x,a.b+1],[a.x,b.t-3]]);
      function split(a,b,c){
        const y=(a.b+b.t)/2;
        line([[a.x,a.b+1],[a.x,y]],false);
        for(const n of [b,c])line([[a.x,y],[n.x,y],[n.x,n.t-3]]);
      }
      split(home,topic,query);
      down(topic,collection);down(query,found);down(found,check);
      const compact=area.width<620;
      const outer=area.width-(compact?9:17);
      const loop=(a,b)=>line([[a.r+1,a.y],[outer,a.y],[outer,b.y],[b.r+3,b.y]]);
      const join=evaluate.t-24;
      line([[collection.x,collection.b+1],[collection.x,join],[evaluate.x,join],[evaluate.x,evaluate.t-3]]);
      if(compact){
        down(check,retry);
        loop(retry,found);
        const rail=check.l-9;
        line([[check.l-1,check.y],[rail,check.y],[rail,join],[evaluate.x,join]],false);
        yes(rail,(check.y+join)/2);
      }else{
        line([[check.x,check.b+1],[check.x,join],[evaluate.x,join]],false);
        yes(check.x,(check.b+join)/2);
        line([[check.r+1,check.y],[retry.l-3,retry.y]]);
        loop(retry,found);
      }
      down(evaluate,card);down(card,match);
      if(compact){
        down(match,back);
        const rail=match.l-12,under=ready.t-21;
        line([[match.l-1,match.y],[rail,match.y],[rail,under],[ready.x,under],[ready.x,ready.t-3]]);
        yes(rail,(match.y+under)/2);
      }else{
        line([[match.r+1,match.y],[back.l-3,back.y]]);
        down(match,ready);yes(match.x,(match.b+ready.t)/2);
      }
      loop(back,evaluate);
      split(ready,now,later);
      svg.innerHTML=drawings.join('');
    }
    const observer=new ResizeObserver(draw);
    observer.observe(map);
    map.querySelectorAll('[data-node]').forEach(n=>observer.observe(n));
    draw();
  }

  const triplet=(items,cls)=>`<div class="mi-triple ${cls}">${items.join(arrow)}</div>`;
  const issueMap=()=>`<div class="mi-audit">${changes.map(row=>triplet(row.map((s,i)=>`<div><b>${['Проблема','Решение','Зачем'][i]}</b><p>${s}</p></div>`),'mi-row')).join('')}</div>`;
  const process=()=>triplet(['2 UX-концепта','3 визуальные версии','Интерактивные прототипы'].map((s,i)=>`<div>${icon(['grid','pen','cursor'][i])}${s}</div>`),'mi-process');
  const results=()=>`<dl class="nova-results">
    <div><dt>нашли книгу в прототипе. В старой версии — 6 из 10</dt><dd>8 из 10</dd></div>
    <div><dt>на поиск в прототипе. В старой версии — 15 минут</dt><dd>1 мин</dd></div>
  </dl>`;
  window.renderMif=({c,nav,bar,footer,introCover})=>{
    document.getElementById('app').innerHTML=bar+`
    <main class="case-study case-autobet whiteout container mif">
      <header class="wo-head">
        <div><h1>${c.title}</h1>
          <p>Сотрудник хочет научиться управлять командой, но не знает, какую книгу выбрать. На главной МИФ я добавила подборки по рабочим задачам, а для тех, кто знает название или автора, сделала поиск заметнее</p>
        </div>
        <dl><div><dt>Тип проекта</dt><dd>МИФ, концепция редизайна</dd></div>
          <div><dt>Платформы</dt><dd>Веб и мобильная версия</dd></div>
          <div><dt>Роль</dt><dd>Продуктовый дизайнер</dd></div><div><dt>Статус проекта</dt><dd>Концепция проверена на пользователях, в продукт не внедрена</dd></div></dl>
      </header>
      <div class="wo-overview">
        <div><h3>Моя работа</h3><ul><li>UX/UI-аудит и анализ других сервисов</li><li>Сценарии, макеты и интерактивные прототипы</li><li>Сравнительное тестирование с 10 участниками</li></ul></div>
        <div><h3>Результаты тестирования</h3><ul><li>Книгу нашли 8 из 10 участников против 6 из 10</li><li>Поиск занял 1 минуту вместо 15 минут</li><li>В тестировании участвовали 10 человек</li></ul></div>
      </div>
      <div class="study-images intro-cover">${introCover}</div>
      <div class="nova-layout">${nav([['problem','Продуктовая проблема'],['solutions','Решения'],['impact','Результаты']])}
      <article class="nova-body">
        <section class="nova-section" id="problem">
          <h2>Продуктовая проблема</h2>
          <p class="nova-intro">Прежде чем оценивать книги, сотруднику приходилось разбираться в навигации. Задача редизайна — сократить путь от входа на главную до осмысленного выбора книги под рабочую задачу</p>
          <div class="nova-pair consequences">
            <div><h3>Для сотрудника</h3><p>Найти материал, который поможет решить рабочую или личную задачу, даже если название книги пока неизвестно</p></div>
            <div><h3>Для компании</h3><p>Помочь сотрудникам чаще использовать оплаченную библиотеку для профессионального развития</p></div>
          </div>
          <h3 class="nova-subhead">Как наблюдения повлияли на решения</h3>
          ${issueMap()}
          <aside class="nova-insight"><h3>Гипотеза</h3><p>Если выделить книги на главной и предложить понятный путь от рабочей задачи к материалу, сотрудник быстрее перейдёт к подходящей книге</p></aside>
        </section>
        <section class="nova-section" id="originals">
          <h2>Главная до и после редизайна</h2>
          <div class="mi-compare">
            ${mock('old-home','<strong>До</strong>Поиск скрыт за иконкой. Перед первой книжной полкой — баннер, объявление и карусель','mi-old')}
            ${mock('new-home','<strong>После</strong>В шапке видно поле поиска. Ниже можно выбрать тему, вернуться к чтению или открыть подборку под задачу','mi-new')}
          </div>
        </section>
        <section class="nova-section" id="research">
          <h2>Исследования и UX-аудит</h2>
          <p class="nova-intro">Корпоративная библиотека МИФ даёт сотрудникам доступ к образовательным материалам по подписке работодателя. Я изучила путь от входа на главную до открытия карточки книги. В рамках редизайна меняла только главную</p>
          ${table(['Метод','Что я проверила'],[
            ['UX/UI-аудит','Оценила иерархию блоков, заметность книг и точек входа в поиск'],
            ['Яндекс Метрика','Изучила данные, которые предоставила команда, чтобы понять, как сотрудники пользуются действующим сайтом'],
            ['Сравнение сервисов','Сравнила навигацию, поиск и подачу контента в Яндекс Книгах, Литрес, Нетологии, Medium и других сервисах'],
            ['UX-тестирование','Пригласила 10 участников — пользователей других корпоративных библиотек и тех, кто впервые знакомился с МИФ. Попросила найти книгу для развития навыков руководителя и открыть её карточку']
          ],'Методы исследования')}
          ${mock('process','Рабочий файл в Figma. Слева я собрала референсы и сравнение сервисов, в центре — гипотезы и сценарии, справа — макеты и компоненты','mi-work')}
        </section>
        <section class="nova-section" id="benchmark">
          <h2>Бенчмарк-анализ</h2>
          <p class="nova-intro">Сравнила, как книжные сервисы помогают начать поиск, оценить книгу до перехода в карточку и выбрать формат</p>
          ${table(['Сервис','Что заметила на экранах','Что можно применить в МИФ'],examples,'Сравнение книжных сервисов')}
          ${mock('competitors','Экраны конкурентов и референсы в Figma. Справа я зафиксировала наблюдения и идеи для главной МИФ','mi-work')}
        </section>
        <section class="nova-section" id="user-flow">
          <h2>Путь пользователя</h2>
          <p class="nova-intro">Выделила две задачи пользователя (JTBD). Точка входа зависит от того, с каким запросом человек открывает библиотеку</p>
          ${routes()}
          <p class="mi-context">В тестировании задание заканчивалось на открытии карточки. Дальнейшие шаги я показала, чтобы учесть, как сотрудник возвращается к выбору, начинает читать или откладывает книгу</p>
          <h3 class="nova-subhead">От сценариев к прототипу</h3>
          ${process()}
          <p class="mi-context">На прототипах проверила, как участники проходят сценарий на компьютере и телефоне</p>
        </section>
        <section class="nova-section" id="solutions">
          <h2>Решения</h2>

          <div class="mi-block">
            <h3 class="nova-subhead">Тематические подборки</h3>
            <p>Сотрудник может начать с того, что ему важно в работе. Например, будущему руководителю я предложила подборку «Новая роль. Новые главы». В ней можно сравнить книги об управлении, даже если ни одно название пока не знакомо</p>
            ${mock('topic','В подборке видно, чем может помочь каждая книга и в каком формате она доступна','mi-panel')}
          </div>
          <div class="mi-block">
            <h3 class="nova-subhead">Заметный поиск</h3>
            <p>Вместо одной иконки вывела в шапку поле с подсказкой «Книга, автор или тема». Она показывает, что в поиск можно ввести и рабочий запрос, например «Управление командой»</p>
            ${mock('search','Подсказки предлагают примеры запросов. Изменения касались видимости и понятности поиска на главной. Алгоритм поиска остался за рамками проекта','mi-panel')}
          </div>
          <div class="mi-block">
            <h3 class="nova-subhead">Иерархия навигации</h3>
            <p>Расположила элементы навигации так, чтобы у каждого способа поиска была понятная точка входа</p>
            ${table(['Точка входа','Задача сотрудника'],[
              ['Поиск','Ввести название, автора или тему'],
              ['Каталог','Посмотреть, какие материалы есть в библиотеке'],
              ['Подборки','Выбрать книгу под конкретную задачу']
            ],'Роли поиска, каталога и подборок')}
          </div>
          <div class="mi-block">
            <h3 class="nova-subhead">Как сравнить книги до перехода в карточку</h3>
            <p>Переработала типографику, отступы и акценты на действиях. На полке выделила обложку и название, рядом с автором добавила короткое описание и доступные форматы. Так при просмотре страницы книги легче заметить среди вспомогательных блоков</p>
            ${mock('shelf','На полке с новинками можно сравнить описания книг прямо на главной','mi-shelf')}
            ${mock('detail','Конечная точка сценария — карточка выбранной книги. В прототипе на этом шаге заканчивалось задание','mi-panel')}
          </div>
        </section>
        <section class="nova-section" id="adaptive">
          <h2>Адаптивы от 320 до 1920 px</h2>
          <p class="nova-intro">Собрала карточки, навигацию и другие повторяющиеся элементы в компоненты Figma. Так я могла менять их сразу во всех макетах и сохранять единый вид интерфейса</p>
          <p>На узком экране вынесла поиск в отдельную строку, а книги расположила в две колонки. Приоритеты сохранила — найти способ поиска, выбрать книгу и открыть карточку</p>
          <div class="mi-devices">
            ${mock('desktop','Компьютер, 1440 px','mi-wide')}
            ${mock('mobile','Телефон, 390 px','mi-small')}
          </div>
        </section>
        <section class="nova-section" id="impact">
          <h2>Результаты</h2>
          <p class="nova-intro">За 2 месяца я подготовила новую структуру главной, адаптивные макеты и интерактивный прототип. В сравнительном тестировании участники быстрее проходили сценарий и чаще находили подходящую книгу</p>
          ${results()}
          <p class="mi-footnote">В тестировании участвовали 10 человек. Концепцию в продукт не внедряли</p>
        </section>
      </article>
      </div>
    </main>
    `+footer;
    const main=document.querySelector('.mif');
    connectFlow(main.querySelector('.mi-map'));
  };
})();
