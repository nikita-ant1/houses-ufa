# CLAUDE.md

Сайт для просмотра недвидимости (квартиры, коттеджи, таунхаусы). Nuxt 3 (SSR), Vue 3, TypeScript, Pinia, Tailwind + SCSS.
Бэкенд — отдельный API (`https://admin.gkufa.ru/api/`), в этом репозитории только фронт.

## Статус проекта и планы

- **Legacy-код.** Многие технические решения спорные, есть заметное дублирование кода (писалось в спешке).
- **В планах:** обновление до свежей версии Nuxt и постепенный рефакторинг. Новый код пишем «как надо» (см. ниже),
  старый переносим по мере того, как его трогаем. Без отдельной просьбы большие рефакторинги не начинаем:
  если задача касается legacy-участка, правим в рамках задачи и отдельно отмечаем, что стоит переделать.
- Проблемы, которые серьёзно влияют на работоспособность, можно исправлять сразу, по ходу задачи (сообщая пользователю об этом).
- Версии в `node_modules`: nuxt 3.6.2, vue 3.3.4 (в `package.json` стоит `overrides: { vue: "latest" }`, а `@nuxt/devtools` указан как `latest`, поэтому установка нестабильна).
- **Node 18** (`nvm use 18`), на ней проект разрабатывался. После обновления Nuxt переходим на актуальную LTS.

## Команды

```bash
npm run dev       # dev-сервер, http://localhost:3000
npm run build     # production-сборка (.output)
npm run preview   # предпросмотр сборки
```

Тестов, ESLint и `vue-tsc` нет. Prettier настроен (`.prettierrc.json`: без `;`, одинарные кавычки, `trailingComma: es5`),
но код в основном написан **с точками с запятой**, так что следуем стилю файла, который правим, и не переформатируем файлы целиком.
Проверить, что всё работает, можно только через `npm run build` / `npm run dev`.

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
  `BaseTabsGroup`/`BaseTabsGroupItem`, `BaseRange`, `BaseCheckbox` и т.д. Перед тем как писать новый UI-элемент, проверь, нет ли его здесь.
- `components/auth/` — авторизация и регистрация. Это **модальное окно, а не страница**: `<Auth />` в `layouts/default.vue`, состояние в `stores/auth` (`openPopup`, `type: 'signIn' | 'register'`, `selectRole`). Шаги входа/регистрации лежат в `signIn/`, `register/{buyer,agent,agency,owner}/`.
- `stores/` — глобальные pinia-сторы: `auth`, `complexes`, `towns`, `slugs`, `favorites`, `menu`, `contacts`, `breadcrumbs`, `notify`, `loaders`, `pages/*`.
- `repositories/` + `plugins/01.fetch.ts` + `plugins/02.api.ts` — **новый** HTTP-слой (см. ниже).
- `composables/` — авто-импортируемые хелперы (`useDataOrFail`, `usePageSeo`, `usePageMicro`, `useGoal`, legacy `useDataFetch` / `useSeqDataFetch`...).
- `utils/api.ts` — `unpackData()` (авто-импорт).
- `types/` — общие типы сущностей (`estate/*`, `response` с `Response<T>` / `ResponseSimple<T>` / `Meta` и т.д.).
- `helpers/tokens.ts` — работа с токеном в cookies (`token`, `type`).
- `seo/pages/*` — статические фолбэки мета-тегов, `seo/301/*` — карты редиректов.
- `scripts/*` — сторонние скрипты (Я.Карты, Я.Метрика, Roistat, Envybox, пиксели, SmartCaptcha), подключаются в `nuxt.config.ts` (большая часть только в `$production`).
- `assets/icons/*.svg` — SVG-спрайт (`vite-plugin-svg-icons`), используется через `<BaseIcon name="..." />` (id `icon-[dir]-[name]`).
- `directives/`, `plugins/` — `v-click-outside`, `v-pretty`, maska, vee-validate, `$notify`, `$loaders`, форматирование дат и сумм.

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
4. Мутации (POST и т.п.) вызываем напрямую: `await api.purchase.bindReferral(body)` в `try/catch` + `notify.create(...)`.

Эталонные примеры: `pages/documents.vue`, `lk-modules/motivation-strategies-list/index.vue`,
`other-modules/home-slider/index.vue`, `other-modules/project-card/index.vue`,
`other-modules/purchase/components/discont/FormReferral/FormValues.vue`.

**Важно про baseURL:** `$appFetch` использует `runtimeConfig.public.rootApi` (`.../api/`), поэтому публичные эндпоинты в репозиториях пишутся
с префиксом `lobby/` (`lobby/estate/...`), а эндпоинты ЛК — с префиксом роли (`b2t/...`, `b2c/...`).
`$appFetch` сам подставляет `Authorization: Bearer <token>` из cookie, а на 401 чистит токены и редиректит на `/`.

### Legacy-подходы (переносим на репозитории, когда трогаем код)

- `useDataFetch` (~90 файлов, в основном внутри pinia-сторов модулей) — обёртка над `useFetch` с `baseURL = public.baseURL` (`.../api/lobby/`, поэтому пути **без** `lobby/`).
  Токен читается один раз при вызове. `key` по умолчанию равен URL: при computed-URL и в разных сторах есть риск коллизий кеша.
- `useSeqDataFetch` / `useSeqPagination` — подгрузка списков «показать ещё» (дочитывание идёт через голый `$fetch`).
- `useAppFetch` — `useFetch` с `$appFetch` (промежуточный вариант, используется в паре мест).
- Голые `$fetch(...)` с ручной сборкой `baseURL` и заголовков (например `stores/auth` → `checkTokenValid`).

## Авторизация

- Токен и тип пользователя хранятся в cookies `token` / `type` на 30 дней (`helpers/tokens.ts`).
- `middleware/01.setup.global.ts`: если есть токен, проверяет его через `GET {type}/ping` и выставляет `authStore.isAuth` / `userType`.
- `middleware/auth.ts` (вешается на страницы ЛК): без авторизации запоминает `failedRoutePath`, открывает модалку входа и отменяет навигацию.
  После входа `authStore.showLK()` ведёт на сохранённый путь или на `/lk/{userType}`.
- `logout()` чистит cookies и делает полную перезагрузку страницы.

## Прочие глобальные механики

- `middleware/estates.global.ts` при первой навигации грузит списки ЖК, посёлков и слагов (`stores/complexes`, `towns`, `slugs`). На них опираются меню и фильтры.
- `middleware/favorite.global.ts`: для гостя избранное хранится в localStorage, для авторизованного синхронизируется с бэком.
- `middleware/trilling-route-slash.global.ts`: 301-редирект с URL со слешем на конце (только на сервере).
- SEO: `usePageSeo(url, fallback)` и `usePageMicro('<page>.json')` (JSON-LD) тянут данные с отдельного SEO-сервиса `appConfig.seoBase`. Хлебные крошки задаются через `useBreadcrumbsStore().set([...])`.
- Цели Метрики: `useGoal('<goal>').execute()`, список целей в `composables/useGoal/data.ts`, срабатывают только в PROD.
- Брейкпоинты (`nuxt-viewport`, desktop-first, `maxWidth`): `lg` 1420.9, `md` 1023.9, `sm` 767.9. В SCSS они автоматически доступны как миксины `@include lg/md/sm` (`assets/css/mixins/screens.scss`).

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
- Хост бэка и ключи захардкожены в `nuxt.config.ts` → `definePublicConfig()`, `.env` не используется.

## Git

- Основная ветка `main`, работа в feature-ветках.
- Коммиты на русском, формат: `<type>: <модуль/раздел> - <что делает в 3-м лице>`, тип не обязателен.
  Примеры: `feat: consult-form - закрывает форму при успешной отправке`, `fix: apart-filter - сбрасывает house_id, при смене комплекса`, `ipoteka - обновляет контент страницы`.
