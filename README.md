# 📚 Knowledge Hub

Универсальная база знаний с 3-колоночным интерфейсом, ручной синхронизацией через GitHub и полностью настраиваемой архитектурой.

![Knowledge Hub](https://img.shields.io/badge/React-19-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-blue)

## ✨ Ключевые возможности

- **🎯 3-слойная архитектура**: Сайдбар → Папки → Контент
- **🔄 Ручная синхронизация**: GitHub API с вводом токена
- **💾 Offline First**: Полная работоспособность без интернета (IndexedDB)
- **🎨 Zero Hardcode**: Все настройки через UI
- **🔍 Глобальный поиск**: Ctrl+K для поиска по всему содержимому
- **🌙 Dark Mode**: Поддержка светлой и тёмной темы
- **📱 Responsive**: Адаптивный дизайн для всех устройств

## 🚀 Быстрый старт

```bash
# Клонирование
git clone https://github.com/YOUR_USERNAME/knowledge-hub.git
cd knowledge-hub

# Установка зависимостей
bun install

# Запуск dev сервера
bun run dev

# Сборка для production
bun run build
```

## 🏗️ Архитектура

### 3-слойный интерфейс

```
┌────────────────┬───────────────────────┬────────────────────────────────┐
│   САЙДБАР      │   ПАПКИ               │   РАБОЧАЯ ОБЛАСТЬ              │
│   (Слой 1)     │   (Слой 2)            │   (Слой 3)                     │
│                │                       │                                │
│  📁 Notes      │  📂 Projects          │  Table | Grid | List           │
│  📋 Prompts    │  📂 Archive           │                                │
│  🔗 Resources  │  [+ New Folder]       │  ┌──────────────────────────┐  │
│  🖥️ Commands  │                       │  │ Content items...         │  │
│                │                       │  └──────────────────────────┘  │
└────────────────┴───────────────────────┴────────────────────────────────┘
```

### Типы контента

| Тип | Иконка | Описание | Формат |
|-----|--------|----------|--------|
| Folder | 📁 | Заметки | Markdown (.md) |
| Card | 📋 | Промты, сниппеты | Название + текст + Copy |
| Link | 🔗 | Ссылки на ресурсы | URL + описание + теги |
| Command | 🖥️ | CLI команды | Команда + описание + Copy |

## 🔄 Синхронизация с GitHub

### Настройка

1. Откройте Settings → Sync
2. Укажите репозиторий в формате `owner/repo`
3. Выберите ветку (по умолчанию `main`)
4. Укажите базовый путь (по умолчанию `data/`)

### Использование

1. Нажмите кнопку **🔄 Sync** в шапке
2. Введите GitHub Personal Access Token
3. Нажмите **Sync Now**
4. Изменения будут сохранены в репозиторий

### Структура в репозитории

```
data/
├── config.json                    # Глобальные настройки
├── workspace-1/
│   ├── _workspace.json            # Метаданные воркспейса
│   ├── notes/
│   │   ├── _meta.json
│   │   └── projects/
│   │       └── note.md
│   ├── prompts/
│   │   └── chatgpt/
│   │       └── system-prompt.md
│   └── commands/
│       └── docker/
│           └── rebuild.md
```

## 📦 Технологии

### Core
- **React 19** - UI Framework
- **TypeScript 5** - Типизация
- **Next.js 16** - Framework с App Router
- **Zustand** - State management
- **Dexie.js** - IndexedDB wrapper

### UI
- **Tailwind CSS 4** - Стилизация
- **shadcn/ui** - UI компоненты
- **Lucide React** - Иконки
- **Framer Motion** - Анимации
- **react-resizable-panels** - Resizable panels

### Data
- **Fuse.js** - Fuzzy search
- **Immer** - Immutable updates
- **Nanoid** - Генерация ID

## 🚀 Деплой на GitHub Pages

### Автоматический деплой через GitHub Actions

1. Создайте файл `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - uses: oven-sh/setup-bun@v1
      
      - run: bun install
      
      - run: bun run build
      
      - name: Setup Pages
        uses: actions/configure-pages@v4
      
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./out

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

2. В настройках репозитория:
   - Перейдите в Settings → Pages
   - Выберите Source: GitHub Actions

### Ручной деплой

```bash
# Сборка проекта
bun run build

# Файлы будут в папке /out
# Загрузите их в ветку gh-pages или используйте GitHub Pages
```

## ⌨️ Горячие клавиши

| Комбинация | Действие |
|------------|----------|
| `Ctrl/Cmd + K` | Глобальный поиск |
| `Ctrl/Cmd + N` | Новый элемент |
| `Ctrl/Cmd + S` | Сохранить |
| `Ctrl/Cmd + Shift + S` | Синхронизация |
| `Escape` | Закрыть модалку |

## 🎨 Настройки

### Темы
- Light
- Dark  
- System (автоматически)

### Цвета
Настройка акцентных цветов для каждого типа контента.

### Редактор
- Размер шрифта
- Межстрочный интервал
- Размер табуляции

## 📁 Структура проекта

```
src/
├── app/
│   ├── page.tsx              # Главная страница
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Глобальные стили
│
├── components/
│   ├── knowledge-hub/
│   │   ├── layout/           # Layout компоненты
│   │   ├── workspace/        # Управление воркспейсами
│   │   ├── sync/             # Синхронизация
│   │   ├── search/           # Поиск
│   │   └── settings/         # Настройки
│   └── ui/                   # shadcn/ui компоненты
│
├── stores/                   # Zustand stores
│   ├── useWorkspaceStore.ts
│   ├── useItemsStore.ts
│   ├── useFoldersStore.ts
│   ├── useContentStore.ts
│   ├── useSyncStore.ts
│   ├── useConfigStore.ts
│   └── useUIStore.ts
│
├── services/
│   └── db/
│       └── database.ts       # Dexie IndexedDB
│
├── types/
│   └── knowledge-hub.ts      # TypeScript типы
│
└── hooks/                    # Custom hooks
```

## 📝 Лицензия

MIT License

---

Built with ❤️ using React, TypeScript, and Tailwind CSS
