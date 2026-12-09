export type Rarity='Common'|'Uncommon'|'Rare'|'Epic'|'Legendary'|'Mythic';
export type Ball={id:number;name:string;rarity:Rarity;color:string;accent:string;hp:number;power:number;speed:number;mass:number;skill:string;desc:string;effect:string;icon:string;premium?:boolean;stars?:number};
export const balls:Ball[]=[
{id:1,name:'Искра',rarity:'Common',color:'#ff9c32',accent:'#ffe08a',hp:100,power:10,speed:5.3,mass:1,skill:'Огненный след',desc:'Оставляет короткий огненный след, наносящий урон при касании.',effect:'burn',icon:'🔥'},
{id:2,name:'Ледышка',rarity:'Common',color:'#53cfff',accent:'#d8f8ff',hp:110,power:9,speed:4.8,mass:1.1,skill:'Морозный удар',desc:'Замедляет противника после столкновения.',effect:'slow',icon:'❄️'},
{id:3,name:'Камешек',rarity:'Common',color:'#8996a8',accent:'#dce3ec',hp:125,power:8,speed:4.2,mass:1.4,skill:'Каменная кожа',desc:'На время снижает входящий урон.',effect:'armor',icon:'🪨'},
{id:4,name:'Пузырь',rarity:'Common',color:'#66e6c4',accent:'#d8fff5',hp:95,power:9,speed:5.7,mass:.85,skill:'Пружина',desc:'Мгновенно отскакивает от ближайшей стены.',effect:'bounce',icon:'🫧'},
{id:5,name:'Желе',rarity:'Common',color:'#d98bff',accent:'#f7dfff',hp:105,power:9,speed:5.1,mass:.9,skill:'Липкий след',desc:'На короткое время снижает скорость врага.',effect:'slow',icon:'🍇'},
{id:6,name:'Медик',rarity:'Common',color:'#ff7f9e',accent:'#ffe0e8',hp:100,power:7,speed:4.9,mass:1,skill:'Первая помощь',desc:'Восстанавливает часть собственного здоровья.',effect:'heal',icon:'✚'},
{id:7,name:'Медь',rarity:'Common',color:'#c98250',accent:'#ffdbb8',hp:108,power:10,speed:4.7,mass:1.1,skill:'Рикошет',desc:'Следующий удар сильнее после отскока.',effect:'charge',icon:'🟠'},
{id:8,name:'Токсик',rarity:'Uncommon',color:'#8de33e',accent:'#e5ffad',hp:100,power:10,speed:5.2,mass:1,skill:'Ядовитый контакт',desc:'Накладывает периодический урон.',effect:'poison',icon:'☠️'},
{id:9,name:'Вольт',rarity:'Uncommon',color:'#ffe14c',accent:'#fff6b5',hp:95,power:11,speed:5.6,mass:.9,skill:'Разряд',desc:'Выпускает электрическую дугу при активации.',effect:'shock',icon:'⚡'},
{id:10,name:'Тень',rarity:'Uncommon',color:'#7958c9',accent:'#c9b7ff',hp:95,power:11,speed:6,mass:.85,skill:'Фантомный рывок',desc:'Делает быстрый рывок в сторону соперника.',effect:'dash',icon:'🌑'},
{id:11,name:'Шип',rarity:'Uncommon',color:'#e85d74',accent:'#ffc0ca',hp:105,power:12,speed:4.8,mass:1.15,skill:'Колючий панцирь',desc:'Отражает часть урона при контакте.',effect:'thorn',icon:'🌵'},
{id:12,name:'Ветер',rarity:'Uncommon',color:'#a4e7ff',accent:'#ffffff',hp:90,power:9,speed:6.2,mass:.8,skill:'Порыв',desc:'Создаёт воздушный толчок вокруг себя.',effect:'gust',icon:'💨'},
{id:13,name:'Магнит',rarity:'Uncommon',color:'#ef668e',accent:'#ffe0ec',hp:110,power:9,speed:4.7,mass:1.2,skill:'Притяжение',desc:'Притягивает соперника к себе.',effect:'pull',icon:'🧲'},
{id:14,name:'Плазма',rarity:'Rare',color:'#50aaff',accent:'#c5e8ff',hp:100,power:13,speed:5.2,mass:1,skill:'Плазменный импульс',desc:'Выпускает энергетический импульс.',effect:'blast',icon:'💠'},
{id:15,name:'Ниндзя',rarity:'Rare',color:'#30384d',accent:'#a8c4ff',hp:95,power:12,speed:6.1,mass:.9,skill:'Теневой выпад',desc:'Телеподобный рывок с усиленным следующим ударом.',effect:'dash',icon:'🥷'},
{id:16,name:'Лава',rarity:'Rare',color:'#f04c22',accent:'#ffcf48',hp:115,power:13,speed:4.6,mass:1.25,skill:'Лавовый всплеск',desc:'Взрывная волна вокруг шара.',effect:'burn',icon:'🌋'},
{id:17,name:'Призма',rarity:'Rare',color:'#b66bff',accent:'#fff0ff',hp:100,power:11,speed:5.3,mass:1,skill:'Расщепление',desc:'Создаёт три световых осколка вокруг себя.',effect:'shock',icon:'🔮'},
{id:18,name:'Гром',rarity:'Rare',color:'#5376ff',accent:'#d4ddff',hp:105,power:14,speed:5,mass:1.05,skill:'Цепная молния',desc:'Молния наносит дополнительный урон сопернику.',effect:'shock',icon:'🌩️'},
{id:19,name:'Страж',rarity:'Epic',color:'#37c6a5',accent:'#c6fff0',hp:135,power:11,speed:4.4,mass:1.45,skill:'Купол защиты',desc:'Сильно уменьшает урон на несколько секунд.',effect:'armor',icon:'🛡️'},
{id:20,name:'Комета',rarity:'Epic',color:'#ffb84b',accent:'#fff0bd',hp:100,power:15,speed:6,mass:.95,skill:'Кометный разгон',desc:'Разгоняется и оставляет ударный след.',effect:'dash',icon:'☄️'},
{id:21,name:'Призрак',rarity:'Epic',color:'#9da9cf',accent:'#f0f4ff',hp:100,power:13,speed:5.7,mass:.9,skill:'Фазовый сдвиг',desc:'На миг становится неуязвимым.',effect:'phase',icon:'👻'},
{id:22,name:'Дракон',rarity:'Epic',color:'#e94c43',accent:'#ffc27c',hp:115,power:15,speed:5,mass:1.15,skill:'Дыхание дракона',desc:'Огненная волна наносит урон и поджигает.',effect:'burn',icon:'🐉'},
{id:23,name:'Сингулярность',rarity:'Legendary',color:'#6c5ce7',accent:'#c6baff',hp:115,power:14,speed:5.1,mass:1.15,skill:'Гравитационная яма',desc:'Создаёт поле, стягивающее соперника.',effect:'gravity',icon:'🌀'},
{id:24,name:'Солнце',rarity:'Legendary',color:'#ffb52e',accent:'#fff2a8',hp:120,power:15,speed:4.9,mass:1.2,skill:'Солнечная вспышка',desc:'Выпускает круговую волну света.',effect:'blast',icon:'☀️'},
{id:25,name:'Космос',rarity:'Mythic',color:'#a06bff',accent:'#f4dcff',hp:120,power:15,speed:5.4,mass:1.1,skill:'Большой взрыв',desc:'Космическая ударная волна и краткое притяжение.',effect:'gravity',icon:'🌌'}
,{id:26,name:'Паук',rarity:'Epic',color:'#9b83ff',accent:'#f0e5ff',hp:112,power:13,speed:5.2,mass:1,skill:'Паучий след',desc:'Оставляет светящиеся нити на траектории рикошетов. Нити опасны для соперника.',effect:'poison',icon:'🕷️'}
,{id:27,name:'Титан',rarity:'Legendary',color:'#e4a84e',accent:'#fff0b0',hp:155,power:13,speed:4.4,mass:1.45,skill:'Несокрушимый корпус',desc:'Тяжёлый золотой шар с огромным запасом прочности.',effect:'armor',icon:'🪨'}
,{id:28,name:'Канонир',rarity:'Legendary',color:'#ff6e55',accent:'#ffe0c5',hp:118,power:17,speed:5.1,mass:1.05,skill:'Залп',desc:'Алый боевой шар с мощным импульсным ударом.',effect:'blast',icon:'💣'}
,{id:29,name:'НЕБЕСНЫЙ ИМПЕРАТОР',rarity:'Mythic',color:'#42d9ff',accent:'#f2ffff',hp:170,power:22,speed:5.9,mass:1.12,skill:'Корона звёзд',desc:'Премиальный шар Telegram Stars. Переливчатая небесная броня и усиленные характеристики.',effect:'gravity',icon:'👑',premium:true,stars:199}
,{id:30,name:'КИБЕР-ФЕНИКС',rarity:'Mythic',color:'#ff4f9a',accent:'#fff0a8',hp:155,power:25,speed:6.4,mass:.94,skill:'Возрождение плазмы',desc:'Премиальный шар Telegram Stars. Неоновое пламя, высокая скорость и сила удара.',effect:'burn',icon:'🔥',premium:true,stars:249}
,{id:31,name:'АБСОЛЮТ НУЛЯ',rarity:'Mythic',color:'#8d9dff',accent:'#f3fbff',hp:190,power:20,speed:5.5,mass:1.32,skill:'Ледяная сингулярность',desc:'Премиальный шар Telegram Stars. Космический ледяной корпус и огромная живучесть.',effect:'phase',icon:'❄️',premium:true,stars:299}

];
export const rarityColor:Record<Rarity,string>={Common:'#aab6c8',Uncommon:'#51d99b',Rare:'#55aaff',Epic:'#bf78ff',Legendary:'#ffbd4b',Mythic:'#ff65cf'};
