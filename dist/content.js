const profile = {
  name: 'Полина Загоскина', role: 'дизайнерка и классная девчонка',
  bio: [
    'Я графический и бренд-дизайнер. В дизайн пришла из продаж и клиентской поддержки, поэтому думаю о том, как визуал работает на задачу и на людей, которым он адресован.',
    'Работаю с агентствами, НКО и большим бизнесом в сфере FMCG. Создаю айдентику, печатную продукцию и креативные визуалы.',
    'Люблю эксперименты, нестандартные подходы и дизайн, в котором чувствуется характер автора.'
  ],
  email: 'polin.creative@gmail.com',
  contacts: [['Telegram','https://t.me/apollinele'],['Behance','https://www.behance.net/a7063748'],['LinkedIn','https://www.linkedin.com/in/polina-zagoskina']]
};
const projects = [
  {
    "id": "jasmine",
    "tab": "Бренды",
    "title": "Международный чайный бренд",
    "nda": true,
    "category": "Рекламная кампания чая с жасмином",
    "count": 2,
    "desc": "Я разработала концепцию наружной рекламы для международного чайного бренда. Нужно было показать, что в составе зелёного чая есть настоящие цветы жасмина. По брифу в кадре не должно было быть людей, процесса производства и отсылок к Китаю.\nЯ поместила упаковку в сад среди цветов жасмина. В Photoshop заменила сгенерированную пачку на настоящую, перерисовала цветы и настроила свет с учётом брендбука.\nКоманда бренда выбрала мою концепцию из десяти предложений. Позже я создавала визуалы для соцсетей бренда. За время работы агентства охват вырос на 1 343 %, вовлечённость — в пять раз, а на аккаунт подписались ещё более 7 000 человек.",
    "links": [
      [
        "Проект на Behance",
        "https://www.behance.net/gallery/251695573/Tea-Product-Launch-Key-Visual-Design"
      ],
      [
        "Процесс в Figma",
        "https://www.figma.com/design/zseM3nDzY81052eIp1HExB/AMRAN-tea?node-id=168-2"
      ]
    ],
    "bg": "#15371b",
    "pos": "50% 90%",
    "fit": "cover"
  },
  {
    "id": "luu",
    "tab": "Бренды",
    "title": "LƯU Coffee",
    "category": "Айдентика и упаковка",
    "count": 8,
    "desc": "LƯU в переводе с вьетнамского означает «хранить» или «помнить». Я разработала айдентику вьетнамской кофейни для молодой международной аудитории.\nВ основе визуального языка — фин, металлический фильтр для медленного заваривания кофе. Я нарисовала от руки логотип и маскота, придумала серию стикеров и перенесла иллюстрации на стаканы, шоперы и пачки кофе.\nНа упаковке показала, как пользоваться фином. Так знакомство с местной кофейной традицией продолжается дома.",
    "links": [
      [
        "Проект на Behance",
        "https://www.behance.net/gallery/250815245/LUU-coffeeshop-Branding-Packaging-Logo-Design"
      ],
      [
        "Процесс в Figma",
        "https://www.figma.com/design/AfmbrLyjqBXOhQTilf0CNy/LUU?node-id=50-2"
      ]
    ],
    "bg": "#ceb995",
    "pos": "50% 55%",
    "fit": "cover",
    "order": [5, 20, 18, 21, 1, 2, 4, 3],
    "loops": [
      20,
      21
    ]
  },
  {
    "id": "bear",
    "tab": "Соцсети",
    "title": "ARCTLAND",
    "category": "Баннеры для детского бренда",
    "count": 4,
    "desc": "Для акции в соцсетях не было готового шаблона. Нужно было разместить предложение на пёстрых фотографиях так, чтобы текст легко читался.\nЯ превратила белого медведя из айдентики в подложку для текста. Показала несколько вариантов и адаптировала выбранный макет под четыре формата.",
    "links": [
      [
        "Серия баннеров",
        "https://drive.google.com/drive/folders/116X2vGCk7VLuhKKhTBTg8HZOOiJiSn6m?usp=sharing"
      ],
      [
        "Процесс в Figma",
        "https://www.figma.com/design/knmGStLXRdb5LgCJAdhr8Z/ARCTLAND-portfolio?node-id=6-2"
      ]
    ],
    "bg": "#252e47",
    "pos": "14% 50%",
    "fit": "cover"
  },
  {
    "id": "reels",
    "tab": "Нейровидео",
    "title": "Нейровидео",
    "category": "Генерация, ретушь и монтаж",
    "count": 6,
    "desc": "Для коротких роликов я разбиваю идею на сцены, подбираю ракурсы, генерирую и ретуширую кадры. Затем анимирую их и собираю монтаж.\nВ подборке пять роликов для международного чайного бренда и один о недвижимости. На сайте логотип чайного бренда скрыт по NDA.",
    "links": [
      [
        "Все 6 роликов на Google Диске",
        "https://drive.google.com/drive/folders/1plDb3ETfhftdp9bLkiaS3-pkRy8dmmTm?usp=sharing"
      ]
    ],
    "bg": "#cae7f7",
    "pos": "50% 54%",
    "fit": "cover",
    "video": true,
    "names": [
      "Вязаная зима",
      "Кино за чаем",
      "Рождество в горах",
      "Алиса в Стране чудес",
      "Чай и десерты",
      "Недвижимость"
    ]
  },
  {
    "id": "feedback",
    "tab": "Соцсети",
    "title": "Что делать с негативом?",
    "category": "Карусель для Instagram",
    "count": 7,
    "desc": "Разложила советы по работе с негативными комментариями на короткие шаги. Примеры переписок и иллюстрации с котами чередуются с текстовыми карточками.",
    "links": [
      [
        "Работа с негативом",
        "https://drive.google.com/drive/folders/14B6qF6J2KvQQ2loLPQ51Lid-KBzTcpIY?usp=sharing"
      ]
    ],
    "bg": "#e48b28",
    "pos": "50% 100%",
    "fit": "cover"
  },
  {
    "id": "rihanna",
    "tab": "Соцсети",
    "title": "Рианна и Fenty Beauty",
    "category": "Карточки для Telegram",
    "count": 6,
    "desc": "Оформила историю о том, как Рианна пришла от музыки к собственному бьюти-бренду. В серии чередуются крупные портреты, вырезки из фотографий и красно-белые текстовые развороты.",
    "links": [
      [
        "Рианна",
        "https://drive.google.com/drive/folders/18LuFIa_WEthhRXzkHPbksm8kx4XByOYT?usp=sharing"
      ]
    ],
    "bg": "#c02b24",
    "pos": "50% 99%",
    "fit": "cover"
  },
  {
    "id": "energy",
    "tab": "Соцсети",
    "title": "Усталость от решений",
    "category": "Карусель для Instagram",
    "count": 5,
    "desc": "Оформила англоязычную карусель о том, почему к вечеру сложнее принимать решения. На первой и последней карточках — фантастический пейзаж. В середине серии оставила больше места для текста и коротких советов.",
    "links": [
      [
        "Мотивация",
        "https://drive.google.com/drive/folders/1gW-FzP5ku1QR9LNLmdPuaacJe_N0iVYV?usp=sharing"
      ]
    ],
    "bg": "#171b37",
    "pos": "50% 100%",
    "fit": "cover"
  }
];

if (typeof arcadeEnglish !== 'undefined' && arcadeEnglish) {
  Object.assign(profile, {
    name: 'Polina Zagoskina',
    role: 'designer and all-round cool girl',
    bio: [
      'I’m a graphic and brand designer. I came to design from sales and customer support, so I always start with two questions. Who is this for? What does it need to do for them?',
      'I work with agencies, nonprofits and large consumer goods companies on brand identities, print materials and campaign visuals.',
      'I love experimenting, trying unexpected approaches and seeing a designer’s personality come through in their work.'
    ]
  });
  const english = {
    jasmine: {
      tab: 'Branding', title: 'International tea brand', category: 'Jasmine tea advertising campaign',
      desc: 'I developed an outdoor campaign for an international tea brand. The challenge was to show that its green tea contains real jasmine flowers. The brief ruled out people, production scenes and visual references to China.\nI set the pack in a garden of jasmine blossoms. In Photoshop, I swapped the generated pack for a photo of the real one, redrew the flowers and adjusted the lighting to match the brand guidelines.\nThe client chose my concept from ten proposals. I went on to design social content for the brand. During the agency’s time on the account, reach grew by 1,343%, engagement increased fivefold and the account gained over 7,000 followers.',
      labels: ['View project on Behance', 'See the process in Figma']
    },
    luu: {
      tab: 'Branding', category: 'Visual identity and packaging',
      desc: 'LƯU means “to keep” or “to remember” in Vietnamese. I designed the identity for a Vietnamese coffee shop with a young, international audience.\nThe identity grew out of the phin, a metal filter for slow-drip coffee. I drew the logo and mascot by hand, made a set of stickers and used the illustrations on cups, tote bags and coffee bags.\nThe packaging shows how to brew with a phin, so customers can take a piece of the local coffee tradition home.',
      labels: ['View project on Behance', 'See the process in Figma']
    },
    bear: {
      tab: 'Social media', category: 'Banners for a children’s clothing brand',
      desc: 'This social campaign had no existing template. The challenge was to make the offer easy to read over busy photos.\nI turned the brand’s polar bear into a backdrop for the copy. I presented several options and adapted the chosen design to four formats.',
      labels: ['View the banners', 'See the process in Figma']
    },
    reels: {
      tab: 'AI video', title: 'AI video', category: 'Generation, retouching and editing',
      desc: 'I break each idea into scenes, choose camera angles, then generate and retouch the stills. I animate the frames and edit them into a short film.\nThe collection includes five films for an international tea brand and a real estate film. The tea brand’s logo is masked on this site under an NDA.',
      labels: ['Watch all six films on Google Drive'],
      names: ['A Knitted Winter', 'Tea at the Movies', 'Christmas in the Mountains', 'Alice in Wonderland', 'Tea and Desserts', 'Real Estate']
    },
    feedback: {
      tab: 'Social media', title: 'How to handle negative comments', category: 'Instagram carousel',
      desc: 'I broke down advice on responding to negative comments into short steps. Text slides alternate with sample conversations and cat illustrations.',
      labels: ['View the carousel']
    },
    rihanna: {
      tab: 'Social media', title: 'Rihanna and Fenty Beauty', category: 'Telegram slides',
      desc: 'I designed a visual story about Rihanna’s journey from music to launching her own beauty brand. Close-up portraits and photo cutouts alternate with red and white typography.',
      labels: ['View the series']
    },
    energy: {
      tab: 'Social media', title: 'Decision fatigue', category: 'Instagram carousel',
      desc: 'I designed an English-language carousel about why decisions feel harder at the end of the day. A surreal landscape opens and closes the series. The middle slides give the text and practical tips more room.',
      labels: ['View the carousel']
    }
  };
  for (const project of projects) {
    const { labels, ...copy } = english[project.id];
    Object.assign(project, copy);
    project.links.forEach((link, i) => { link[0] = labels[i]; });
  }
}
