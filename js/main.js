'use strict';

const $ = selector => document.querySelector(selector);
const mast = $('.mast');
const menu = $('#menu');

function setMenu(open) {
  mast.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.addEventListener('click', () => {
  const opening = !mast.classList.contains('open');
  setMenu(opening);
  if (opening) $('#navigation a').focus({preventScroll: true});
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
mast.addEventListener('focusout', event => {
  if (event.relatedTarget && !mast.contains(event.relatedTarget)) setMenu(false);
});

const hero = $('.hero');
const assembly = $('.assembly');
const study = $('.study');
const picker = $('#layer-picker');
const panel = $('.explanation');
const parts = ['site', 'foundation', 'masonry', 'facade', 'entry', 'rafters', 'roof', 'drains'];
const notes = {
  roof: 'Вальмовая кровля состоит из четырёх скатов. По ним вода стекает к водосточным желобам.',
  rafters: 'Деревянные стропила задают форму скатов и передают нагрузку от кровли на стены.',
  masonry: 'За светлым облицовочным кирпичом видна кладка из керамических блоков. Над проёмами расположены перемычки.',
  foundation: 'В основе дома монолитная плита. Сквозь неё проходят выводы коммуникаций.'
};

const track = $('.hero-track');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let layers;
let loading;
let pin = 0;
let travel = 0;
let lastProgress = -1;
let scheduled = false;

function loadAssembly() {
  if (loading) return loading;
  const images = parts.map(part => {
    const image = new Image();
    image.dataset.part = part;
    image.alt = '';
    image.src = 'assets/ladoga/' + (part === 'site' ? '' : 'layers/') + part + '.webp';
    return image;
  });
  loading = Promise.all(images.map(image => image.decode())).then(() => {
    layers = Object.fromEntries(images.map(image => [image.dataset.part, image]));
    assembly.replaceChildren(...images);
    measureHero();
    hero.classList.add('ready');
  }).catch(() => {
    loading = null;
    travel = 0;
    track.classList.remove('scrollable');
    $('#load-status').textContent = 'Не удалось загрузить конструкцию. Нажмите, чтобы повторить.';
  });
  return loading;
}

function selectPart(button) {
  const selected = button?.dataset.layer;
  for (const option of picker.children) option.setAttribute('aria-pressed', option === button);
  for (const img of assembly.children) {
    const part = img.dataset.part;
    img.classList.toggle('muted', Boolean(selected && part !== selected && part !== 'site'
      && !(selected === 'foundation' && part === 'entry') && !['facade', 'drains'].includes(part)));
  }
  $('.explanation h2').textContent = button?.textContent || 'Конструкция дома';
  $('.explanation p').textContent = notes[selected] || 'Выберите часть дома, чтобы рассмотреть её и узнать, как она устроена.';
  $('#all-layers').disabled = !button;
}

function explore(open) {
  selectPart(null);
  hero.classList.toggle('exploring', open);
  $('.intro').inert = open;
  $('.caption').hidden = open;
  picker.hidden = panel.hidden = !open;
  study.setAttribute('aria-expanded', open);
  $('.study span').textContent = open ? 'Собрать дом' : 'Изучить конструкцию';
}
// Каждая следующая группа движется вместе со всеми деталями над ней.
// Смещения рассчитаны для общего кадра высотой 941 пиксель.
function lift(image, pixels) {
  image.style.transform = 'translateY(' + (-100 * pixels / 941) + '%)';
}
function drawHouse(progress) {
  if (!layers || progress === lastProgress) return;
  lastProgress = progress;
  const phase = (from, to) => Math.min(1, Math.max(0, (progress - from) / (to - from)));
  const walls = 90 * phase(.48, 1);
  const rafters = walls + 44 * phase(.23, .82);
  lift(layers.roof, rafters + 166 * phase(0, .64));
  lift(layers.rafters, rafters);
  lift(layers.masonry, walls);
  layers.drains.style.setProperty('--visible', 1 - phase(0, .07));
  layers.rafters.style.setProperty('--visible', phase(0, .055));
  layers.masonry.style.setProperty('--visible', phase(.18, .27));
  layers.facade.style.setProperty('--visible', 1 - phase(.27, .47));
  const open = progress >= .94;
  if (open !== hero.classList.contains('exploring')) {
    if (!open && (picker.contains(document.activeElement) || panel.contains(document.activeElement))) {
      study.focus({preventScroll: true});
    }
    explore(open);
  }
}
function syncScroll() {
  scheduled = false;
  if (!travel || !layers) return;
  const offset = pin - track.getBoundingClientRect().top;
  drawHouse(Math.max(0, Math.min(1, offset / travel)));
}
function measureHero() {
  const height = hero.offsetHeight;
  pin = Math.min(mast.offsetHeight, window.innerHeight - height);
  track.style.setProperty('--pin', pin + 'px');
  track.classList.toggle('scrollable', !reduced.matches && (loading !== null || Boolean(layers)));
  // Последняя часть пути оставляет короткую паузу в раскрытом положении.
  travel = reduced.matches ? 0 : (track.offsetHeight - height) * .87;
  if (reduced.matches) drawHouse(0);
  else syncScroll();
}
function moveHouse(open) {
  if (!travel) {
    drawHouse(open ? 1 : 0);
    return;
  }
  const start = scrollY + track.getBoundingClientRect().top - pin;
  window.scrollTo({top: open ? start + travel + 1 : 0, behavior: 'smooth'});
}
window.addEventListener('scroll', () => {
  if (!scheduled && travel) {
    scheduled = true;
    requestAnimationFrame(syncScroll);
  }
}, { passive: true });
window.addEventListener('resize', measureHero);
window.addEventListener('pageshow', syncScroll);
reduced.addEventListener('change', measureHero);
new ResizeObserver(measureHero).observe(hero);
study.addEventListener('click', async () => {
  if (!layers) {
    $('#load-status').textContent = 'Загружаем слои…';
    await loadAssembly();
    if (!layers) return;
    $('#load-status').textContent = '';
  }
  moveHouse(!hero.classList.contains('exploring'));
});
measureHero();
loadAssembly();
for (const button of picker.children) {
  button.addEventListener('click', () => selectPart(button.getAttribute('aria-pressed') === 'true' ? null : button));
}
$('#all-layers').addEventListener('click', () => {
  selectPart(null);
  study.focus({preventScroll: true});
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || $('dialog[open]')) return;
  if (mast.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  } else if (hero.classList.contains('exploring') && hero.contains(document.activeElement)) {
    moveHouse(false);
    study.focus({preventScroll: true});
  }
});

const packages = [
  { title: 'Тёплый контур', rate: 45000, scope: 'Фундамент, стены, кровля, утепление, окна и входная дверь.' },
  { title: 'Предчистовая отделка', rate: 65000, scope: 'Тёплый контур, разводка инженерных систем, стяжка пола и подготовка стен к отделке.' },
  { title: 'Под ключ', rate: 85000, scope: 'Предчистовая подготовка, чистовая отделка стен, пола и потолков, межкомнатные двери и сантехника.' }
];
const houses = [
  { id: 'ladoga', name: 'Ладога', area: 120, floors: 1, rooms: 3, alt: 'Светлый кирпичный дом с графитовой кровлей' },
  { id: 'sosnovy', name: 'Сосновый', area: 95, floors: 1, rooms: 2, alt: 'Деревянный барнхаус с остеклённым фронтоном в сосновом лесу' },
  { id: 'volzhsky', name: 'Волжский', area: 165, floors: 2, rooms: 4, alt: 'Двухэтажный коттедж из красного кирпича' }
];
const currency = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
const cost = (house, pack) => currency.format(house.area * pack.rate);
const title = house => house.name + ' ' + house.area;
const savedKey = 'uklad.favorites';
let saved = new Set();
try {
  const values = JSON.parse(localStorage.getItem(savedKey));
  if (Array.isArray(values)) saved = new Set(values);
} catch {
  // При запрете хранилища выбор доступен до закрытия страницы.
}

function renderSaved() {
  const list = $('.saved-list');
  list.replaceChildren();
  for (const house of houses) {
    const active = saved.has(house.id);
    const button = $('#' + house.id + ' .favorite');
    button.setAttribute('aria-pressed', active);
    button.setAttribute('aria-label', (active ? 'Убрать из избранного ' : 'В избранное ') + title(house));
    if (!active) continue;
    const link = document.createElement('a');
    link.href = '#' + house.id;
    link.textContent = title(house);
    list.append(link);
  }
  $('#saved').classList.toggle('has-saved', list.childElementCount > 0);
  if (!list.childElementCount) list.textContent = 'Здесь появятся дома, которые вы отметите сердцем.';
}
const photo = (house, view) => 'assets/projects/' + house.id + '-' + house.area + '/' + view + '.webp';
const cover = house => house.id === 'ladoga' ? 'garden' : 'front';
const facts = house => [house.area + ' м²', house.floors === 1 ? '1 этаж' : '2 этажа', house.rooms + ' спальни'].join(' · ');
const rooms = ['shell', 'primed', 'room'];
const projectSelect = $('#config-project');

for (const house of houses) {
  projectSelect.add(new Option(title(house) + ' · ' + house.area + ' м²', house.id));
  const item = document.createElement('article');
  item.id = house.id;
  item.className = 'house';
  item.innerHTML = `
    <a class="house-link" href="#project/${house.id}" aria-haspopup="dialog">
      <div class="exterior"><img width="1086" height="716" src="${photo(house, cover(house))}" alt="${house.alt}" fetchpriority="low"></div>
      <div class="house-title">
        <h3>${title(house)}</h3>
        <p>${facts(house)}</p>
        <span>${cost(house, packages[0])}</span>
        <svg aria-hidden="true"><use href="#go"/></svg>
      </div>
    </a>
    <button class="favorite icon-button"><svg aria-hidden="true"><use href="#heart"/></svg></button>`;
  item.querySelector('.favorite').addEventListener('click', () => {
    if (saved.has(house.id)) saved.delete(house.id);
    else saved.add(house.id);
    try {
      localStorage.setItem(savedKey, JSON.stringify([...saved]));
    } catch {
      $('#favorites .fineprint').hidden = false;
    }
    renderSaved();
  });
  $('.houses').append(item);
}
renderSaved();

function showHouses(floors) {
  for (const control of $('#filters').children) {
    control.setAttribute('aria-pressed', Number(control.dataset.floors) === floors);
  }
  let count = 0;
  for (const house of houses) {
    const item = $('#' + house.id);
    item.hidden = Boolean(floors && floors !== house.floors);
    item.classList.toggle('lead', !item.hidden && count === 0);
    if (!item.hidden) count++;
  }
  $('.showcase').classList.toggle('single', count === 1);
}
showHouses(0);
for (const button of $('#filters').children) {
  button.addEventListener('click', () => showHouses(Number(button.dataset.floors)));
}
$('.caption').addEventListener('click', () => showHouses(0));
$('#saved').addEventListener('click', () => $('#favorites').showModal());
$('#favorites').addEventListener('click', event => {
  if (event.target.closest('a')) {
    showHouses(0);
    $('#favorites').close();
  }
});

// Сохраняем предыдущий снимок, пока новый декодируется. При быстрых
// переключениях показываем только последнюю запрошенную версию.
async function replacePhoto(frame, src, alt, wipeEnabled = true) {
  frame.dataset.request = src;
  const previous = frame.querySelector('img');
  if (previous.getAttribute('src') === src) return;
  const next = new Image();
  next.className = previous.className;
  next.alt = alt;
  next.src = src;
  try {
    await next.decode();
  } catch {
    if (frame.dataset.request === src) previous.replaceWith(next);
    return;
  }
  if (frame.dataset.request !== src || !previous.isConnected) return;
  previous.replaceWith(next);
  frame.querySelector('.outgoing')?.remove();
  if (wipeEnabled && !reduced.matches && previous.complete && previous.naturalWidth && previous.animate) {
    previous.classList.add('outgoing');
    previous.alt = '';
    previous.setAttribute('aria-hidden', 'true');
    next.after(previous);
    const wipe = previous.animate([
      {clipPath: 'inset(0 0 0 0)'}, {clipPath: 'inset(0 100% 0 0)'}
    ], {duration: 580, easing: 'cubic-bezier(.57,0,.2,1)'});
    wipe.onfinish = () => previous.remove();
  }
}

let packIndex = 0;
let configHouse = houses[0];
function choosePack(index, wipeEnabled = true) {
  packIndex = index;
  const pack = packages[index];
  configHouse = houses.find(house => house.id === projectSelect.value);
  const rail = $('.package-list');
  rail.style.setProperty('--selected', index);
  [...rail.children].forEach((el, i) => el.setAttribute('aria-pressed', i === index));
  replacePhoto($('.room-photo'), photo(configHouse, rooms[index]), title(configHouse) + ', ' + pack.title, wipeEnabled);
  $('#package-title').textContent = pack.title;
  $('#spec').textContent = pack.scope;
  $('#price').textContent = cost(configHouse, pack);
  $('#estimate').textContent = 'Предварительный расчёт на ' + configHouse.area + ' м² по демонстрационным ставкам.'
    + (index === 2 ? ' Мебель в стоимость не входит.' : '');
}
packages.forEach((pack, i) => {
  const button = document.createElement('button');
  button.innerHTML = pack.title + '<span>' + currency.format(pack.rate) + '/м²</span>';
  button.addEventListener('click', () => choosePack(i));
  $('.package-list').append(button);
});
projectSelect.addEventListener('change', () => choosePack(packIndex));
choosePack(0);

const project = $('#project-view');
const album = $('.album');
const gallery = $('.gallery-controls');
let currentHouse;
let transition;
function changeView(from, update, to) {
  if (reduced.matches || !document.startViewTransition) {
    update();
    return;
  }
  transition?.skipTransition();
  from.style.viewTransitionName = 'house-photo';
  transition = document.startViewTransition(() => {
    from.style.removeProperty('view-transition-name');
    update();
    to.style.viewTransitionName = 'house-photo';
  });
  const active = transition;
  active.finished.finally(() => {
    if (transition === active) to.style.removeProperty('view-transition-name');
  });
}

function selectPhoto(view, immediate = false) {
  for (const button of gallery.children) button.setAttribute('aria-pressed', button.dataset.photo === view);
  const src = photo(currentHouse, view);
  const alt = title(currentHouse) + (view === 'room' ? ', интерьер' : ', ' + currentHouse.alt);
  if (immediate) {
    album.dataset.request = src;
    album.querySelector('.outgoing')?.remove();
    const image = $('.album-image');
    image.src = src;
    image.alt = alt;
  } else {
    replacePhoto(album, src, alt);
  }
}
for (const button of gallery.children) button.addEventListener('click', () => selectPhoto(button.dataset.photo));

function routeProject() {
  const house = houses.find(h => location.hash === '#project/' + h.id);
  if (house) {
    currentHouse = house;
    const source = $('#' + house.id + ' .exterior');
    const open = () => {
      $('#project-title').textContent = title(house);
      $('.project-spec').textContent = facts(house);
      $('.project-description').textContent = house.alt + '.';
      $('.project-price').textContent = cost(house, packages[0]);
      selectPhoto(cover(house), true);
      project.showModal();
      project.scrollTop = 0;
    };
    if (source.getBoundingClientRect().bottom > mast.offsetHeight && source.getBoundingClientRect().top < innerHeight) {
      changeView(source, open, album);
    } else open();
  } else if (project.open) {
    changeView(album, () => project.close(), $('#' + currentHouse.id + ' .exterior'));
  }
}

function leaveProject() {
  if (history.state?.fromShowcase) history.back();
  else {
    history.replaceState(null, '', '#projects');
    project.close();
    $('#projects').scrollIntoView({behavior: 'instant'});
  }
}
for (const link of document.querySelectorAll('.house-link')) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState({fromShowcase: true}, '', link.hash);
    routeProject();
  });
}
project.querySelector('.back').addEventListener('click', leaveProject);
project.querySelector('.dismiss').addEventListener('click', leaveProject);
project.addEventListener('cancel', event => {
  event.preventDefault();
  leaveProject();
});
project.querySelector('a').addEventListener('click', event => {
  event.preventDefault();
  projectSelect.value = currentHouse.id;
  choosePack(packIndex, false);
  changeView(album, () => {
    history.pushState(null, '', '#build');
    project.close();
    $('#build').scrollIntoView({behavior: 'instant'});
    projectSelect.focus({preventScroll: true});
  }, $('.room-photo'));
});
window.addEventListener('hashchange', routeProject);
routeProject();

const variants = $('.variant-list');
for (const button of variants.children) {
  button.addEventListener('click', () => {
    for (const item of variants.children) item.setAttribute('aria-pressed', item === button);
    const base = 'assets/projects/' + button.dataset.slug;
    const name = button.querySelector('span').textContent;
    replacePhoto($('.panorama'), base + '/front.webp', button.textContent.trim());
    replacePhoto($('.detail'), base + '/detail.webp', name + ', деревянные детали входа');
  });
}

// У всех частей один исходный кадр. Прокрутка определяет степень
// готовности конструкции, а не запускает последовательность таймеров.
const story = $('#technology');
const stage = $('.build-stage');
const camera = $('.camera');
const controls = [...$('.sequence').children];
const steps = [
  $('.construction figcaption p').textContent,
  'Возводим стены и перегородки, оставляем проёмы для окон и дверей.',
  'Монтируем стропила, укладываем кровлю, устанавливаем окна и входную дверь.',
  'Прокладываем электрику, трубы отопления и водоснабжения. Проверяем работу систем.',
  'Завершаем отделку и вместе с владельцами осматриваем дом перед передачей ключей.'
];
const clamp = value => Math.max(0, Math.min(1, value));
const stepSize = 1 / (steps.length - 1);
let stepIndex = -1;
let progress = -1;
let pendingFrame = false;
let distance = 0;

function renderStage(value) {
  if (value === progress) return;
  progress = value;
  const phase = (from, to) => clamp((value - from) / (to - from));
  const closeUp = phase(.54, .74) - phase(.79, .98);
  const set = (key, n) => camera.style.setProperty('--' + key, n.toFixed(4));
  set('walls', phase(.045, .235));
  set('truss', phase(.29, .367));
  set('roof', phase(.38, .475));
  set('finish', phase(.39, .50));
  set('windows', phase(.39, .5) - phase(.84, .965));
  set('systems', phase(.62, .72) - phase(.81, .93));
  set('close', closeUp);
  set('zoom', .07 * (phase(.02, .38) - phase(.81, 1)) + .66 * closeUp);
  $('.sequence').style.setProperty('--progress', value);
  const index = Math.round(value / stepSize);
  if (stepIndex === index) return;
  stepIndex = index;
  const label = controls[index].textContent;
  $('.step-index span').textContent = String(index + 1).padStart(2, '0');
  $('.construction h3').textContent = label;
  $('.construction figcaption p').textContent = steps[index];
  $('#progress-shot').setAttribute('aria-label', 'Ладога 120, ' + label);
  controls.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
}

function syncStage() {
  pendingFrame = false;
  if (!distance) return;
  renderStage(clamp((mast.offsetHeight - story.getBoundingClientRect().top) / distance));
}
function measureStage() {
  const pinned = !reduced.matches && stage.offsetHeight <= innerHeight - mast.offsetHeight + 1;
  story.classList.toggle('has-story', pinned);
  distance = pinned ? story.offsetHeight - stage.offsetHeight : 0;
  if (distance) syncStage();
  else renderStage(Math.max(0, stepIndex) * stepSize);
}
controls.forEach((control, index) => {
  control.addEventListener('click', () => {
    const value = index * stepSize;
    if (!distance) return renderStage(value);
    const start = scrollY + story.getBoundingClientRect().top - mast.offsetHeight;
    window.scrollTo({top: start + distance * value, behavior: 'smooth'});
  });
});
window.addEventListener('scroll', () => {
  if (pendingFrame || !distance) return;
  pendingFrame = true;
  requestAnimationFrame(syncStage);
}, {passive: true});
window.addEventListener('resize', measureStage);
window.addEventListener('pageshow', measureStage);
reduced.addEventListener('change', measureStage);
new ResizeObserver(measureStage).observe(stage);
measureStage();

for (const dialog of document.querySelectorAll('dialog:not(#project-view)')) {
  dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
}
for (const link of document.querySelectorAll('[data-document]')) {
  link.addEventListener('click', event => {
    event.preventDefault();
    $(link.hash).showModal();
  });
}

const brief = $('#brief');
const briefForm = $('#brief-form');
const briefName = $('#brief-name');
const briefPhone = $('#brief-phone');
const briefEmail = $('#brief-email');
const briefInterest = $('#brief-interest');
const briefProject = $('#brief-project');
const message = $('#message');
const feedback = $('#copy-result');
const manualCopy = $('#brief-copy');
const drafts = new Map();
let briefEstimate = null;
for (const house of houses) briefProject.add(new Option(title(house), house.id));

function clearBriefFeedback() {
  briefPhone.setCustomValidity('');
  briefName.setCustomValidity('');
  feedback.textContent = '';
  manualCopy.hidden = true;
  manualCopy.value = '';
}

for (const button of document.querySelectorAll('[data-discuss]')) {
  button.addEventListener('click', () => {
    const pack = packages[packIndex];
    const topic = button.textContent.trim();
    briefEstimate = button.id === 'discuss-package' ? {
      house: configHouse.id,
      text: 'Комплектация «' + pack.title + '». Предварительный расчёт ' + cost(configHouse, pack) + '.'
    } : null;
    briefProject.value = briefEstimate?.house ?? (button.classList.contains('plain') ? 'custom' : '');
    const draftKey = [topic, briefProject.value, briefEstimate?.text].join('|');
    $('#brief-title').textContent = topic;
    message.value = drafts.get(draftKey) ?? '';
    clearBriefFeedback();
    brief.showModal();
    brief.addEventListener('close', () => drafts.set(draftKey, message.value), { once: true });
  });
}

briefForm.addEventListener('input', clearBriefFeedback);
briefForm.addEventListener('submit', async event => {
  event.preventDefault();
  const name = briefName.value.trim();
  const phone = briefPhone.value.trim();
  const email = briefEmail.value.trim();
  if (!name) {
    briefName.setCustomValidity('Укажите имя.');
    briefName.reportValidity();
    return;
  }
  if (!phone && !email) {
    briefPhone.setCustomValidity('Укажите телефон или почту.');
    briefPhone.reportValidity();
    return;
  }

  const text = [
    $('#brief-title').textContent,
    'Имя: ' + name,
    phone && 'Телефон: ' + phone,
    email && 'Почта: ' + email,
    briefInterest.checked && 'Хочу обсудить дом/проект.',
    briefProject.value && 'Дом или проект: ' + briefProject.selectedOptions[0].textContent,
    briefEstimate?.house === briefProject.value && briefEstimate.text,
    message.value.trim() && 'Комментарий: ' + message.value.trim()
  ].filter(Boolean).join('\n');

  try {
    await navigator.clipboard.writeText(text);
    feedback.textContent = 'Заявка скопирована.';
  } catch {
    manualCopy.value = text;
    manualCopy.hidden = false;
    manualCopy.select();
    feedback.textContent = 'Текст выделен. Скопируйте его через меню устройства.';
  }
});
