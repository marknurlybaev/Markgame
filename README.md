# MarkGames и Mark Strike

Исходный код продакшен-сайта MarkGames и онлайн 3D-шутера Mark Strike. Коммиты в ветку `main` автоматически деплоятся на живой VPS MarkGames / Mark Strike.

## Структура

- `index.html` — главная страница MarkGames со списком игр.
- `common.css`, `common.js` — общие стили, звук и сохранение рекордов.
- `privacy.html` — политика конфиденциальности Mark Strike.
- `sw.js`, `markstrike.webmanifest`, `icon-*.png` — PWA Mark Strike (установка на Android и Windows).
- `polarstar-promo.jpg` — баннер мастерской «Полярная звезда» на главной.
- `js/three.min.js` — Three.js для 3D-игр.
- `js/markgame-account.js` — аккаунты и облачное сохранение прогресса.
- `js/markgame-pay.js` — платёжная кнопка и выдача по одноразовому коду.
- `games/standoff.html` — страница Mark Strike: лобби, матч, кейсы, установка приложения.
- `games/ms-3d.js` — 3D-рендер Mark Strike на Three.js: карты, операторы, viewmodel, оружие и CS2-подобные руки в перчатках.
- `games/ms-engine.js` — игровой движок Mark Strike: оружие, гранаты, HUD, лобби, мультиплеер и сохранения.
- `games/ms-art.js` — процедурные canvas-карточки оружия, ножей, гранат и кейсов.
- `games/ms-cases.js` — кейсы, редкости, износ, StatTrak и каталог скинов.
- `games/ms-maps.js` — 10 карт Mark Strike, процедурные текстуры и превью.
- `games/cases.html` — редирект на кейсы внутри Mark Strike.
- `games/racer.html`, `games/shooter.html`, `games/sias.html`, `games/survival.html`, `games/drag.html`, `games/aim.html`, `games/football.html` и `games/football-match.js` — остальные браузерные игры MarkGames, включая 3D-игру «Футбол».

## Деплой

После попадания изменений в `main` сайт на VPS обновляется автоматически. Отдельная ручная выкладка не нужна.
