# AGENTS.md

Сайт для просмотра недвижимости (квартиры, коттеджи, таунхаусы). Nuxt 4 (SSR), Vue 3, TypeScript, Pinia, Tailwind CSS 3 + SCSS.
Бизнес-API работает отдельно (`https://admin.gkufa.ru/api/`). В репозитории находятся фронтенд и серверные маршруты Nitro для SEO.

## Статус проекта и планы

- **Legacy-код.** Многие технические решения спорные, есть заметное дублирование кода (писалось в спешке).
- **В планах:** постепенный рефакторинг. Новый код пишем «как надо» (см. ниже),
  старый переносим по мере того, как его трогаем. Без отдельной просьбы большие рефакторинги не начинаем:
  если задача касается legacy-участка, правим в рамках задачи и отдельно отмечаем, что стоит переделать.
- Проблемы, которые серьёзно влияют на работоспособность, можно исправлять сразу, по ходу задачи (сообщая пользователю об этом).
- Nuxt 4.7.1 с `future.compatibilityVersion: 5`, Vue 3 и Pinia 3. Версии пакетов зафиксированы в `package-lock.json`.
- `srcDir: '.'` в `nuxt.config.ts` задаёт корень проекта как каталог приложения. `pages/`, `components/`, `layouts/` и `plugins/` находятся в корне, туда же указывают `@/` и `~/`.
- **Node 26 LTS** для разработки, сборки и запуска. Точная версия указана в `.nvmrc`. Используйте `nvm use` из корня проекта и `npm ci` для установки зависимостей.

## Команды

```bash
npm run dev       # dev-сервер, http://localhost:3000
npm run typecheck # проверка типов приложения и серверного кода
npm run build     # production-сборка (.output)
npm run preview   # предпросмотр сборки
```

Автотесты и ESLint отсутствуют. Prettier настроен (`.prettierrc.json`: без `;`, одинарные кавычки, `trailingComma: es5`),
но код в основном написан **с точками с запятой**, так что следуем стилю файла, который правим, и не переформатируем файлы целиком.
Работу интерфейса проверяем в браузере через `npm run dev` или `npm run preview` после сборки.

Nuxt генерирует TypeScript-конфиги в `.nuxt/` при `nuxt prepare`. Корневой `tsconfig.json` ссылается на конфиги приложения, сервера, общего кода и Node. Для импорта типов используем `import type`. В компонентах динамических страниц можно уточнить маршрут через `useRoute<'complexes-id'>()`.

## Части приложения

| Часть | Роуты | Layout | Модули |
|---|---|---|---|
| Публичный сайт: квартиры (ЖК), коттеджи/таунхаусы (посёлки), новости, акции, ход строительства, ипотека, покупка и т.д. | всё, кроме `/lk/**` | `default` | `other-modules/` |
| ЛК клиента (**b2c**): объекты, заявки (бронь/ипотека), обращения, профиль | `/lk/b2c/**` | `lk-client` | `lk-modules/b2c/` |
| ЛК агента (**b2t**): закрепление клиентов, объекты, акции, рейтинги, мотивация, избранное | `/lk/b2t/**` | `lk-b2t` | `lk-modules/b2t/` |
| ЛК агентства (**b2y**): объекты, акции, рейтинги, мотивация, отчёт агентства | `/lk/b2y/**` | `lk-b2y` | `lk-modules/b2y/` |

- Тип пользователя: `UserType = 'b2c' | 'b2t' | 'b2y'` (`types/user`). Эти же префиксы используются в путях API (`b2t/...`, `b2c/...`).
- Общие для нескольких ЛК модули лежат в корне `lk-modules/` (`rating-list`, `stat-month`, `rank-month`, `motivation-list`, `promotion-list`, `credit-program-list` и т.д.).
- Страницы ЛК помечаются `definePageMeta({ layout: 'lk-b2t', middleware: ['auth'] })`.
- `routeRules` (`config-parts/useRouteRules.ts`): `/lk/**`, `/favorites`, `/debug/**` работают без SSR; там же подключаются 301-редиректы из `seo/301/*`.
- **Статичные заглушки, не связанные с бэком:** layout `lk.vue` и страницы на нём (`pages/lk/b2y/action.vue`, `favorites.vue`, `clients/**`). Данных с API они не получают, в навигации ЛК их нет. Не ориентируемся на них и не развиваем, при рефакторинге — кандидаты на удаление.

## Структура и назначение папок

- `pages/` — роуты. Страница в идеале только собирает модули, задаёт SEO, хлебные крошки и `definePageMeta`.
- `other-modules/<name>/` — самодостаточные блоки публичного сайта (фильтры, карточки, шапка/подвал, генпланы, формы...).
- `lk-modules/` — то же для личных кабинетов.
  Типичная структура модуля:
  ```
  index.vue            # точка входа (иногда index.ts с реэкспортом)
  components/          # внутренние компоненты модуля (в flat-card папка называется с опечаткой: componenets/)
  store/index.ts       # pinia-store модуля (legacy, см. «Архитектура модулей»)
  composables/, types/, helpers/, assets/
  ```
  Модули **не авто-импортируются**, их подключают явно: `import TownCard from '@/other-modules/town-card/index.vue'`.

### Архитектура модулей: legacy и целевой подход

- **Legacy:** бизнес-логика модуля вынесена в отдельный pinia-store модуля, а внутренние компоненты берут данные прямо из него.
  Это признано неудачным решением: глобальное состояние нужно сбрасывать вручную, поток данных неочевиден, id сторов конфликтуют.
- **Целевой подход (для нового кода и при переписывании модулей):**
  - бизнес-логика пишется в **composables** модуля (`<module>/composables/use*.ts`);
  - корень модуля (`index.vue`) вызывает composable и передаёт данные **вниз через props**, дочерние компоненты сообщают об изменениях **наверх через emits** (`defineModel` / `v-model` для двусторонних значений);
  - **новых pinia-сторов в модулях не создаём.** Pinia остаётся только для действительно глобального состояния (`stores/`: auth, избранное, справочники ЖК/посёлков, notify и т.п.).
- Если меняешь существующий модуль на сторе, не переписывай его на composables без запроса, только предложи.
- `components/` — авто-импортируемые компоненты, общие для разных сущностей (`Estate/*`, `cards/*`, `modals/*`, `genplan/*` ...).
  Имена формируются из пути: `components/Estate/Cards/Flat.vue` → `<EstateCardsFlat>`.
- `components/base/` — базовый UI-кит: `BaseButton`, `BaseInput`, `BaseModal`, `BaseIcon`, `BaseSkeleton`, `BaseSelect`,
  `BaseTabsGroup`/`BaseTabsGroupItem`, `BaseRange`, `BaseCheckbox` и т.д. Перед тем как писать новый UI-элемент, проверь, нет ли его здесь. Модалки и уведомления используют `Teleport` в `#teleports`.
- `components/auth/` — авторизация и регистрация. Это **модальное окно, а не страница**: `<Auth />` в `layouts/default.vue`, состояние в `stores/auth` (`openPopup`, `type: 'signIn' | 'register'`, `selectRole`). Шаги входа/регистрации лежат в `signIn/`, `register/{buyer,agent,agency,owner}/`.
- `stores/` — глобальные pinia-сторы: `auth`, `complexes`, `towns`, `slugs`, `favorites`, `menu`, `contacts`, `breadcrumbs`, `notify`, `loaders`, `pages/*`.
- `repositories/` + `plugins/01.fetch.ts` + `plugins/02.api.ts` — **новый** HTTP-слой (см. ниже).
- `composables/` — авто-импортируемые хелперы (`useDataOrFail`, `usePageSeo`, `useJsonLd`, `useGoal`, legacy `useDataFetch` / `useSeqDataFetch`...).
- `utils/api.ts` — `unpackData()` (авто-импорт).
- `types/` — общие типы сущностей (`estate/*`, `response` с `Response<T>` / `ResponseSimple<T>` / `Meta` и т.д.).
- `helpers/tokens.ts` — работа с токеном в cookies (`token`, `type`).
- `seo/pages/*` — статические метаданные страниц, `seo/schema.ts` — построители JSON-LD, `seo/301/*` — карты редиректов.
- `server/` — маршруты Nitro и их утилиты. Серверные зависимости импортируем явно, например `defineEventHandler` из `h3` и `useRuntimeConfig` из `nuxt/server`.
- `scripts/*` — сторонние скрипты (Я.Карты, Я.Метрика, Roistat, Envybox, пиксели, SmartCaptcha), подключаются в `nuxt.config.ts` (большая часть только в `$production`).
- `assets/icons/*.svg` — SVG-спрайт (`vite-plugin-svg-icons`), используется через `<BaseIcon name="..." />` (id `icon-[dir]-[name]`).
- `directives/`, `plugins/` — `v-click-outside`, `v-pretty`, Maska 3 (`maska/vue`), vee-validate 4, `$notify`, `$loaders`, форматирование дат и сумм.
- `plugins/swiper.ts` регистрирует `<Swiper>` и `<SwiperSlide>` из `swiper/vue`, подключает модули `Autoplay`, `EffectFade`, `Navigation`, `Pagination` и нужные стили. Настройки слайдера задаём в компоненте.

## Работа с API: целевой подход

Все **новые** запросы делаем только так:

1. Создаём репозиторий в `repositories/` в виде фабрики от `appFetch`, рядом описываем типы ответа:
   ```ts
   import type { ResponseSimple } from '@/types/response';

   export default function(appFetch: typeof $fetch) {
     return {
       notes() {
         return appFetch<ResponseSimple<NoteItem[]>>('lobby/press-center/notes');
       },
     };
   }

   export interface NoteItem { /* ... */ }
   ```
2. Регистрируем его в `plugins/02.api.ts`. Вложенные группы собираются через фабрики в `plugins/lk-parts/*`, `plugins/estate-parts/*`
   (например, `$api.b2t.motivationStrategies`, `$api.towns.projects`).
3. В компоненте используем нативный `useAsyncData`, передаём туда метод репозитория и оборачиваем результат в `useDataOrFail`:
   ```ts
   const api = useNuxtApp().$api;
   const res = await useAsyncData(
     unpackData(() => api.b2t.motivationStrategies.list(targetArea.value)),
     { watch: [ targetArea ] },
   );
   const items = useDataOrFail(res);   // Ref<T>, при ошибке бросает fatal createError
   const loading = res.pending;
   ```
   `unpackData` достаёт `.data` из ответа вида `{ data: T }`.
   В Nuxt 4 данные `useAsyncData` и `useFetch` по умолчанию поверхностно реактивны. Если нужно обновить вложенное поле или дописать элементы, присваивай новое значение `data.value`.
4. Мутации (POST и т.п.) вызываем напрямую: `await api.purchase.bindReferral(body)` в `try/catch` + `notify.create(...)`.

Эталонные примеры: `pages/documents.vue`, `lk-modules/motivation-strategies-list/index.vue`,
`other-modules/home-slider/index.vue`, `other-modules/project-card/index.vue`,
`other-modules/purchase/components/discont/FormReferral/FormValues.vue`.

**Важно про baseURL:** `$appFetch` использует `runtimeConfig.public.rootApi` (`.../api/`), поэтому публичные эндпоинты в репозиториях пишутся
с префиксом `lobby/` (`lobby/estate/...`), а эндпоинты ЛК — с префиксом роли (`b2t/...`, `b2c/...`).
`$appFetch` подставляет `Authorization: Bearer <token>` из cookie через `options.headers.set()`. В общем случае при 401 чистит токены и ведёт на `/`. Для истёкшей сессии на `/lk/b2t` дополнительно сохраняет адрес возврата и открывает форму входа агента.

### Legacy-подходы (переносим на репозитории, когда трогаем код)

- `useDataFetch` (~90 файлов, в основном внутри pinia-сторов модулей) — обёртка над `useFetch` с `baseURL = public.baseURL` (`.../api/lobby/`, поэтому пути **без** `lobby/`).
  Токен читается один раз при вызове. Ключ запроса формирует Nuxt через `createUseFetch`.
- `useSeqDataFetch` / `useSeqPagination` — подгрузка списков «показать ещё» (дочитывание идёт через `$appFetch`).
- `useAppFetch` — `useFetch` с `$appFetch` (промежуточный вариант, используется в паре мест).
- Голые `$fetch(...)` с ручной сборкой `baseURL` и заголовков (например `stores/auth` → `checkTokenValid`).

## Авторизация

- Токен и тип пользователя хранятся в cookies `token` / `type` на 30 дней (`helpers/tokens.ts`).
- `middleware/01.setup.global.ts`: если есть токен, проверяет его через `GET {type}/ping` и выставляет `authStore.isAuth` / `userType`.
- `middleware/auth.ts` запоминает `failedRoutePath` для гостя. При клиентской навигации в ЛК открывает форму входа и отменяет переход. При прямом открытии ссылки ведёт на `/` и открывает форму после `app:mounted`. После входа `authStore.showLK()` ведёт на сохранённый путь или на `/lk/{userType}`.
- `logout()` чистит cookies и делает полную перезагрузку страницы.

## Прочие глобальные механики

- `middleware/estates.global.ts` загружает отсутствующие в сторе списки ЖК и посёлков. На них опираются меню и фильтры.
- `middleware/favorite.global.ts`: для гостя избранное хранится в localStorage, для авторизованного синхронизируется с бэком.
- `middleware/trilling-route-slash.global.ts`: 301-редирект с URL со слешем на конце (только на сервере).
- Цели Метрики: `useGoal('<goal>').execute()`, список целей в `composables/useGoal/data.ts`, срабатывают только в PROD.
- Брейкпоинты (`nuxt-viewport`, desktop-first, `maxWidth`): `lg` 1420.9, `md` 1023.9, `sm` 767.9. В SCSS они автоматически доступны как миксины `@include lg/md/sm` (`assets/css/mixins/screens.scss`).

## SEO и sitemap

- `usePageSeo(input, options)` принимает метаданные из `seo/pages/` или из ответа API. Он задаёт теги и canonical. Через `options` можно передать хлебные крошки, явно указать сохраняемые в canonical параметры запроса и добавить JSON-LD. Разметку формируют `useJsonLd` и построители из `seo/schema.ts`.
- Ссылки на ЖК и посёлки формируем через `getEstatePath()` из `utils/estate-paths.ts`. Функция использует slug, а если он пуст, подставляет ID. `useEstateDetails` учитывает старые ID и позволяет перенаправить на канонический URL.
- `/robots.txt` читает правила из `server/assets/robots.txt` и добавляет ссылку на карту. Для robots, sitemap и canonical можно задать канонический домен через `NUXT_PUBLIC_SITE_URL`. По умолчанию используется origin запроса.
- `/sitemap.xml` отдаёт снимок из `.data/sitemap.json`. Путь можно переопределить через `NUXT_SITEMAP_FILE`. Для проверки первого сбора укажи путь к ещё не созданному файлу. При запросе без снимка или со снимком старше 12 часов начинается фоновое обновление через `repositories/sitemap.ts`. Пока первого снимка нет, маршрут возвращает `503`. Если уже есть снимок, он доступен и во время обновления. Успешный ответ поддерживает повторную проверку по `ETag` и `Last-Modified`.
- Первый сбор может занять несколько минут. Очередь в `server/utils/sitemap-requests.ts` выполняет до двух запросов за партию с паузой в 10 секунд между партиями. Ошибки обновления записываются в журнал сервера с префиксом `[sitemap] Failed to refresh:`.

## Стили

- Tailwind с **префиксом `tw-`** (`tw-flex`, `lg:tw-w-[507px]`), кастомные цвета/типографика в `tailwind.config.js`
  (`tw-text-h5`, `tw-text-body_s`, `tw-text-primary`, `tw-text-text02`...). Стандартная палитра Tailwind **переопределена**, поэтому используем только цвета из конфига.
- Широко используется `<style scoped lang="scss">` с `@apply`.
- При добавлении новой папки с шаблонами не забудь добавить её в `content` в `tailwind.config.js`, иначе классы `tw-*` из неё не попадут в CSS.

## Известные проблемы / подводные камни

- id pinia-сторов должны быть уникальны: при совпадении pinia отдаёт уже созданный экземпляр другого стора. Раньше были дубли, их исправили
  (копии получили id `townProgress`, `b2tBindObject*`, `b2tClientProfile`).
- Копипаста: `lk-modules/b2t/bind-object` — копия `other-modules/main-filter`; `b2c/ipoteka` ≈ `b2t/ipoteka`, `b2c/book` ≈ `b2t/book`, `PersonalData*` и т.д. Если чинишь баг в одной копии, проверь остальные и скажи о них пользователю.
- Есть неиспользуемые импорты и закомментированный код (например, `components/auth/index.vue`). Это нормальное состояние legacy, отдельно не чистим, если об этом не просили.
- Значения API по умолчанию заданы в `definePublicConfig()` в `nuxt.config.ts`. Параметры `runtimeConfig` можно переопределять переменными окружения Nuxt, например `NUXT_PUBLIC_ROOT_API` и `NUXT_PUBLIC_BASE_URL` для двух базовых адресов API.

## Git

- Основная ветка `main`, работа в feature-ветках.
- Коммиты на русском, формат: `<type>: <модуль/раздел> - <что делает в 3-м лице>`, тип не обязателен.
  Примеры: `feat: consult-form - закрывает форму при успешной отправке`, `fix: apart-filter - сбрасывает house_id, при смене комплекса`, `ipoteka - обновляет контент страницы`.
