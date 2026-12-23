# Wordly

Персональное приложение для изучения английских слов с двусторонними карточками и интервальным повторением.

## Статус на 24 декабря 2026

Бэкенд MVP настроен в Supabase. Основные SQL-тесты и вход по email/паролю (HTTP 200) прошли. Фронтенд ещё не создан. Полная проверка интервалов, интеграции через Data API и пограничных сценариев остаётся на этапе разработки клиента.

## Стек

- React, TypeScript, Vite (планируемый фронтенд).
- Supabase: PostgreSQL, Auth, Data API, RPC, RLS. Отдельный сервер NestJS не нужен.
- Адаптивный интерфейс для компьютера и iPhone.

## Функциональность MVP

Добавление собственных слов и переводов, просмотр, редактирование и удаление слов. Карточка показывает слово на одном языке; по нажатию открывается перевод. Пользователь самостоятельно оценивает ответ двумя кнопками (рабочие названия: «Ответил», «Не ответил»). Направления EN → RU и RU → EN независимы.

Режимы:
- `today`: все слова, добавленные сегодня по Москве, без ограничения количества и независимо от прогресса. Можно повторять многократно.
- `review`: только слова, добавленные раньше. Сначала последний ответ неправильный, затем наступившая дата повторения, затем остальные, включая неповторявшиеся. Внутри группы — `last_reviewed_at ASC NULLS FIRST`, затем `created_at`, затем `id`. По умолчанию 10 карточек.

## Supabase

Проект Wordly, Free, регион Europe. Data API включён; автоматическая выдача API-прав новым таблицам отключена, автоматический RLS включён. Realtime для таблиц выключен. Регистрация разрешена, Confirm email выключен, anonymous sign-ins и manual linking выключены. Один тестовый пользователь оставлен; второй удалён после проверки изоляции.

### public.words

| Поле | Тип | Ограничения / default |
|---|---|---|
| id | bigint | PK, identity |
| created_at | timestamptz | default now() |
| english | text | NOT NULL |
| russian | text | NOT NULL |
| user_id | uuid | NOT NULL, default auth.uid(), FK auth.users(id), ON DELETE CASCADE |

### public.word_progress

| Поле | Тип | Ограничения / default |
|---|---|---|
| id | bigint | PK, identity |
| created_at | timestamptz | default now() |
| word_id | bigint | NOT NULL, FK words(id), ON DELETE CASCADE |
| direction | text | NOT NULL, en_to_ru / ru_to_en |
| is_correct | boolean | nullable |
| last_reviewed_at | timestamptz | nullable |
| next_review_at | timestamptz | nullable |
| correct_streak | integer | NOT NULL, default 0, >= 0 |
| last_streak_increment_at | timestamptz | nullable |

UNIQUE (word_id, direction). Хранится текущее состояние, а не история всех ответов. FK: ON UPDATE NO ACTION. Поле last_reviewed_at было переименовано и разрешён NULL; next_review_at и is_correct также допускают NULL. Типы стандартных полей id/created_at следует сверить при экспорте схемы.

### Доступ

RLS включён на обеих таблицах. authenticated имеет SELECT/INSERT/UPDATE/DELETE на words, политика FOR ALL с USING и WITH CHECK `auth.uid() = user_id`. Для word_progress выдан SELECT, политика проверяет принадлежность связанного слова текущему пользователю. Запись прогресса через RPC, не напрямую. RPC EXECUTE выдан authenticated, отозван у PUBLIC и anon. submit_review использует SECURITY DEFINER, пустой search_path, проверку владельца и блокировки строк; get_words_for_review — SECURITY INVOKER.

## RPC API

### get_words_for_review

```ts
const { data, error } = await supabase.rpc('get_words_for_review', {
  p_mode: 'today', // или review
  p_direction: 'en_to_ru', // или ru_to_en
  p_limit: 10,
  p_timezone: 'Europe/Moscow',
})
```

Возвращает массив строк words. p_limit должен быть положительным, в today игнорируется. p_timezone по умолчанию Europe/Moscow; клиенту следует использовать Москву для согласованности с submit_review.

### submit_review

```ts
const { data, error } = await supabase.rpc('submit_review', {
  p_word_id: wordId,
  p_direction: 'en_to_ru',
  p_is_correct: true,
})
```

Возвращает обновлённую строку word_progress. Создаёт запись при первом ответе, обновляет последнюю оценку и дату, серию и следующий повтор. Неправильный ответ обнуляет серию. Правильный увеличивает её максимум один раз за московский календарный день. Если после увеличения была ошибка, повторное увеличение возможно только на следующий день. Повторный правильный ответ с неизменной серией сохраняет назначенную дату. При ошибке дата пересчитывается от текущего времени.

| Серия | Интервал |
|---|---|
| 0 / ошибка | 1 день |
| 1 | 3 дня |
| 2 | 7 дней |
| 3 | 14 дней |
| 4 | 30 дней |
| 5+ | 60 дней |

Просроченные карточки не исчезают, серия не сбрасывается автоматически после перерыва. Дата — приоритет, а не запрет на повтор: режим review может выдавать и слова раньше срока. Интервалы предварительные, меняются в SQL-функции без изменения API.

## Подключение фронтенда

```bash
npm create vite@latest wordly -- --template react-ts
cd wordly
npm install
npm install @supabase/supabase-js
npm run dev
```

В `.env.local`:

```dotenv
VITE_SUPABASE_URL=YOUR_PROJECT_URL
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

```ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
)
```

Publishable Key допустим в браузере. Secret Key, service_role и пароль базы никогда не помещать во фронтенд или репозиторий. Реальные значения не включены в этот README.

Вход: `supabase.auth.signInWithPassword({ email, password })`; выход: `supabase.auth.signOut()`. Сессия: getSession / onAuthStateChange. Слова: `supabase.from('words')` с select/insert/update/delete; user_id при вставке не передавать, используется default. Прогресс: SELECT или RPC. Обрабатывать error и состояния загрузки; не переходить к следующей карточке до успешного сохранения ответа.

## Проверки

- [x] Создание таблиц, ограничений, политик и RPC.
- [x] SQL-тест: добавление слова, today, правильный ответ, повторный правильный ответ в тот же день, ошибка, обратное направление, review.
- [x] SQL-тест изоляции: чтение чужих слов и прогресса, выдача чужой карточки, изменение, удаление и submit_review для чужого слова.
- [x] Реальный вход через Auth API, HTTP 200 (PowerShell).
- [ ] Интеграция клиента с Data API, проверка сессии, выход, CRUD через браузер.
- [ ] Все интервалы, переход через полночь Москвы, повтор после ошибки, просроченные карточки, конкурентные запросы и отказ неавторизованным запросам.

SQL-тесты выполнялись в транзакциях с ROLLBACK. Проверки подтверждены результатами, сообщёнными пользователем; прямого доступа к базе при составлении README не было.

## Следующий этап: фронтенд

1. Создать Vite-проект и подключить Supabase.
2. Реализовать вход, выход и защищённые экраны.
3. Реализовать словарь и форму добавления/редактирования слов.
4. Сделать выбор режима, направления и количества карточек.
5. Реализовать переворот карточки, две кнопки ответа, сохранение прогресса и завершение тренировки.
6. Проверить адаптивность и интеграцию, затем уточнить интервалы по результатам использования.

Названия экранов, визуальный дизайн, библиотека UI и размещение фронтенда пока не утверждены.
