// An explicit language in a shared link takes priority over the last choice.
const arcadeEnglish = (() => {
  const url = new URL(location.href);
  const key = 'zagoskina.arcade.lang';
  let lang = url.searchParams.get('lang');
  try {
    if (lang === 'en' || lang === 'ru') localStorage.setItem(key, lang);
    else lang = localStorage.getItem(key);
  } catch {}
  return lang === 'en';
})();
const tr = (ru, en) => arcadeEnglish ? en : ru;
document.documentElement.lang = tr('ru', 'en');

(function translatePage() {
  for (const link of document.querySelectorAll('#language a')) {
    const url = new URL(location.href);
    url.searchParams.set('lang', link.lang);
    link.href = url.href;
    if (link.lang === document.documentElement.lang) {
      link.setAttribute('aria-current', 'true');
      link.removeAttribute('href');
    }
  }
  if (!arcadeEnglish) return;
  document.title = 'Polina Zagoskina · Arcade';
  document.querySelector('meta[name=description]').content =
    'Explore brand identities, social campaigns and short films by designer Polina Zagoskina in an interactive arcade.';
  const copy = {
    'Язык': 'Language',
    'Игровой зал с тёплыми светильниками, синим, розовым и оранжевым автоматами': 'A warmly lit arcade with blue, pink and orange machines',
    'Три игровых автомата': 'Three arcade machines',
    'Портфолио': 'Portfolio',
    'Гача с игрушками': 'Toy dispenser',
    'Обо мне': 'About me',
    'Включить звук': 'Turn sound on',
    'На весь экран': 'Full screen',
    'Разделы портфолио': 'Portfolio categories',
    'Полина Загоскина': 'Polina Zagoskina',
    '3D-фигурка Полины. Потяните, чтобы повернуть.': '3D figure of Polina. Drag to rotate.',
    'Начать игру': 'Start game',
    'Карточка Полины Загоскиной': 'Polina Zagoskina’s card',
    'Полина Загоскина, дизайнерка и классная девчонка': 'Polina Zagoskina, designer and all-round cool girl',
    'Подробнее': 'More about me',
    'Полина Загоскина.png': 'Polina Zagoskina.png',
    'Сохранить карточку в PNG': 'Save card as PNG',
    'Сохранить': 'Save',
    'Прыжки за Полину': 'Run with Polina',
    'Перепрыгивайте препятствия и собирайте звёзды': 'Jump over obstacles and collect stars',
    'Пауза': 'Pause',
    'Пробежала': 'Distance',
    'Звёзды': 'Stars',
    'Очки': 'Score',
    'Рекорд': 'Best',
    '1 м = 1 очко  ·  ★ = 10 очков': '1 m = 1 point  ·  ★ = 10 points',
    'Назад': 'Back',
    'Прыгнуть': 'Jump',
    'Прыжок — пробел, ↑ или касание': 'Press Space, ↑ or tap to jump',
    'Автомат с игрушками': 'Toy dispenser',
    'ГАЧА': 'GACHA',
    'Повернуть ручку и получить игрушку': 'Turn the handle to get a toy',
    'Контакты Полины': 'Contact Polina',
    'Закрыть описание': 'Close bio',
    'дизайнерка и классная девчонка': 'designer and all-round cool girl',
    'Просмотр проекта': 'Project viewer',
    'Закрыть проект': 'Close project',
    'Коллекция карточек': 'Card collection',
    'Закрыть коллекцию': 'Close collection',
    'Коллекция': 'Collection',
    'Персонаж и карточка': 'Character and card',
    'Закрыть': 'Close',
    'Трёхмерная игрушка': '3D toy',
    'Сохранить карточку': 'Save card',
    'Ещё раз': 'Play again',
    'Изображение крупно': 'Full-size image',
    'Закрыть изображение': 'Close image',
    'Изменить масштаб': 'Zoom in or out'
  };
  for (const element of document.querySelectorAll('body *')) {
    for (const attr of ['aria-label', 'title', 'alt', 'download']) {
      const value = element.getAttribute(attr);
      if (value && Object.hasOwn(copy, value)) element.setAttribute(attr, copy[value]);
    }
    if (element.matches('script, style, noscript')) continue;
    for (const node of element.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const key = node.data.trim();
      if (Object.hasOwn(copy, key)) node.data = node.data.replace(key, copy[key]);
    }
  }
})();
