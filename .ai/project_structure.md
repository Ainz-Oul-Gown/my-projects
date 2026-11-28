# Структура проекта `my-projects`

## Назначение
Однофайловая статическая витрина и архив всех проектов Владa (`Ainz-Oul-Gown`) для публикации на GitHub Pages.

## Структура файлов
```
my-projects/
├── index.html                  # Самодостаточная веб-страница портфолио (HTML + CSS + JS + массив PROJECTS)
├── README.md                   # Заголовок репозитория
├── tests/
│   └── portfolio.test.mjs      # Автотесты (node --test) для проверки данных, сортировки, фильтрации и экранирования
└── .ai/
    └── project_structure.md    # Описание архитектуры проекта для ИИ-агентов
```

## Ключевые особенности `index.html`
- **Без внешних зависимостей для работы (Zero runtime deps):** вся логика рендеринга, поиска, фильтрации и сортировки встроена в `index.html`.
- **Контакты и адаптивность:** в шапке ссылки на Telegram (`@guru_niki`), GitHub и GitVerse; адаптивная вёрстка под мобильные экраны (`@media (max-width: 680px)` и `480px`, `16px` инпуты без автозума на iOS, отсутствие горизонтального скролла).
- **Данные (`PROJECTS`):** массив из 50 уникальных проектов (2021–2026) без дублей, с полями `id`, `title`, `kicker`, `status`, `statusText`, `featured`, `openSource`, `repoUrl`, `demoUrl`, `releaseUrl`, `platform`, `startDate`, `endDate`, `tags`, `stack`, `description`.
- **Кнопки в карточке:** в зависимости от полей отображаются `Live Demo ↗` (`demoUrl`, 13 проектов на GitHub Pages, включая `PixelMagic` и `cats-vs-mice`), `Скачать билд ↗` (`releaseUrl`, для сборок в GitHub Releases — `hton1` и `uv-k1-k5v3-firmware-custom`) и `GitHub ↗` (`repoUrl`).
- **Фильтрация и сортировка:**
  - Поиск по названию, описанию, стеку и биркам.
  - Фильтры по статусу (`all`, `featured`, `active`, `done`, `proto`, `fun`, `study`, `opensource`) и направлениям (`Backend`, `Frontend / Web`, `AI / ИИ`, `GameDev`, `Telegram`, `Desktop C#`, `Железо / Сети`, `Колледж / Тесты`).
  - Кликабельные теги стека внутри каждой карточки.
  - Сортировка: ключевые + свежие, по дате завершения (`end_desc`/`end_asc`), по дате начала (`start_desc`/`start_asc`), по названию (`title_asc`).
- **Безопасность:** все текстовые поля проходят через `escapeHtml()` перед вставкой в DOM.
