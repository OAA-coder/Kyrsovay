# Коллекционер — C2C Маркетплейс для коллекционеров

Курсовой проект по дисциплине «Технология разработки программного обеспечения»  
Траектория: Django REST + React SPA + PostgreSQL + Docker + WebSockets

[Репозиторий проекта](https://github.com/OAA-coder/Kyrsovay)

---

## Содержание

1. [О проекте](#1-о-проекте)
2. [Технологический стек](#2-технологический-стек)
3. [Структура репозитория](#3-структура-репозитория)
4. [Требования к окружению](#4-требования-к-окружению)
5. [Установка и запуск (Docker)](#5-установка-и-запуск-docker)
6. [Локальная разработка (Без Docker)](#6-локальная-разработка-без-docker)
7. [Переменные окружения](#7-переменные-окружения)
8. [API — эндпоинты и документация](#8-api--эндпоинты-и-документация)
9. [Функциональность](#9-функциональность)
10. [Безопасность](#10-безопасность)
11. [Тестирование](#11-тестирование)
12. [Статистика разработки](#12-статистика-разработки)
---
## 1. О проекте

**Коллекционер** — современная C2C (Client-to-Client) веб-платформа, предназначенная для купли-продажи и обмена предметами коллекционирования (нумизматика, букинистика, антиквариат и др.). 

Приложение построено на Headless-архитектуре с полным разделением клиентской и серверной частей. Ключевой особенностью является встроенная подсистема мгновенного обмена сообщениями (чат) для обсуждения деталей сделки в реальном времени.

---

## 2. Технологический стек

### Backend (REST API + WebSockets)
| Компонент | Технология |
|---|---|
| Язык | Python 3.13 |
| Фреймворк | Django 5.0 + Django REST Framework |
| Аутентификация | JWT (access в памяти, refresh в HttpOnly cookie) |
| WebSocket | Django Channels + Daphne |
| Брокер сообщений | Redis 7 |
| База данных | PostgreSQL 15 |

### Frontend (SPA)
| Компонент | Технология |
|---|---|
| Язык | JavaScript (ES2022) + JSX |
| Фреймворк | React 18 |
| Сборщик | Vite |
| Маршрутизация | React Router 6 |
| HTTP-клиент | Axios (с интерцепторами для refresh токенов) |
| Управление состоянием| React Context API |

### Инфраструктура и QA
| Компонент | Технология |
|---|---|
| Контейнеризация | Docker + Docker Compose |
| Веб-сервер | Nginx (Reverse proxy + раздача статики) |
| CI/CD | GitHub Actions |
| Тестирование | pytest (Unit), Jest (UI), Cypress (E2E), Artillery.io (Stress) |

---

## 3. Структура репозитория

```text
Kyrsovay/
├── backend/                    # Django REST API + Channels
│   ├── config/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── asgi.py             # ASGI + WebSocket маршрутизация
│   ├── users/                  # Кастомная модель пользователя и JWT
│   ├── store/                  # Бизнес-логика маркетплейса (Лоты, Категории)
│   │   ├── models.py
│   │   ├── views.py
│   │   └── consumers.py        # WebSocket ChatConsumer
│   ├── requirements.txt
│   └── Dockerfile              # Образ для бэкенда (Daphne)
│
├── frontend/                   # React SPA
│   ├── src/
│   │   ├── components/         # Переиспользуемые UI-компоненты
│   │   ├── pages/              # Каталог, Профиль, Чат
│   │   ├── contexts/           # AuthContext
│   │   ├── hooks/              # useWebSocket, useDebounce
│   │   └── services/           # Настройка Axios
│   ├── package.json
│   ├── nginx.conf              # Конфигурация Nginx для продакшена
│   └── Dockerfile              # Multi-stage сборка (Node -> Nginx)
│
├── .github/workflows/          # CI/CD пайплайны
├── docker-compose.yml          # Оркестрация контейнеров
├── .gitignore
└── README.md
```

---

## 4. Требования к окружению

Для запуска в режиме Production требуется только:
* **Docker** (Engine 20.10+)
* **Docker Compose** (v2+)

Для локальной разработки (без контейнеров):
* Python ≥ 3.11
* Node.js ≥ 18.0
* PostgreSQL ≥ 14
* Redis ≥ 7.0

---

## 5. Установка и запуск (Docker)

Это рекомендуемый способ запуска проекта, гарантирующий консистентность окружения.

**1. Клонирование репозитория:**
```bash
git clone [https://github.com/OAA-coder/Kyrsovay.git](https://github.com/OAA-coder/Kyrsovay.git)
cd Kyrsovay
```

**2. Настройка переменных окружения:**
```bash
cp .env.example .env
# Обязательно задайте пароли для БД в файле .env
```

**3. Сборка и запуск контейнеров:**
```bash
docker-compose up -d --build
```

**4. Применение миграций и сбор статики:**
```bash
docker-compose exec backend python manage.py migrate
docker-compose exec backend python manage.py collectstatic --noinput
```

**5. Создание администратора:**
```bash
docker-compose exec backend python manage.py createsuperuser
```

Приложение будет доступно по адресу: **http://localhost**

---

## 6. Локальная разработка (Без Docker)

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
daphne -b 0.0.0.0 -p 8000 config.asgi:application
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 7. Переменные окружения

Файл `.env` должен находиться в корне проекта. Пример (`.env.example`):

```env
POSTGRES_DB=collector_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=supersecret_password
SECRET_KEY=django-insecure-your-secret-key
DEBUG=False
ALLOWED_HOSTS=localhost,127.0.0.1,backend
REDIS_URL=redis://redis:6379/0
CORS_ALLOWED_ORIGINS=http://localhost,[http://127.0.0.1](http://127.0.0.1)
```

---

## 8. API — эндпоинты и документация

При запущенном бэкенде документация доступна по адресам:
* **Swagger UI:** `http://localhost:8000/api/docs/`
* **Схема YAML:** `http://localhost:8000/api/schema/`

### Основные HTTP маршруты
| Метод | Эндпоинт | Доступ | Описание |
|---|---|---|---|
| POST | `/api/token/` | Все | Вход (получение Access токена и HttpOnly Refresh куки) |
| POST | `/api/token/refresh/` | Все | Авто-обновление токена |
| GET | `/api/items/` | Все | Каталог лотов (пагинация, поиск, фильтры) |
| POST | `/api/items/` | Авторизован | Создание нового лота |
| DELETE | `/api/items/{id}/` | Владелец | Удаление лота |

### WebSockets (Чаты)
| URL | Описание |
|---|---|
| `ws://localhost/ws/chat/?token=<access_token>` | Подключение к чату. |

---

## 9. Функциональность

### Неавторизованный пользователь
* Просмотр общего каталога лотов.
* Текстовый поиск (оптимизирован с помощью Debounce).
* Просмотр детальной карточки товара и профиля продавца.
* Регистрация и авторизация.

### Авторизованный пользователь
* Публикация собственных лотов с фотографиями.
* Редактирование и удаление своих записей.
* Добавление лотов в "Избранное" (реализован Optimistic UI).
* Инициация переписки с продавцом (Real-time чат).

### Администратор
* Полный доступ к CRUD операциям через панель администрирования (`/admin/`).
* Модерация пользователей, лотов и категорий.

---

## 10. Безопасность

* **Защита от XSS:** Refresh-токен не доступен JavaScript (HttpOnly cookie, SameSite=Lax).
* **Защита от CSRF:** Жесткие политики CORS_ALLOWED_ORIGINS.
* **Защита сокетов:** Кастомный `JwtAuthMiddleware` перехватывает Handshake и валидирует JWT.
* **SQL Injection:** Использование ORM и параметризованных запросов.

---

## 11. Тестирование

Проект покрыт многоуровневыми автотестами:

```bash
# Backend (Unit & Integration)
pytest --cov=.

# Frontend (Unit & Hooks)
npm test

# E2E Тесты (Сквозные)
npx cypress run

# Нагрузочное тестирование WebSocket
artillery run load-test.yml
```

---

## 12. Статистика разработки

* **Период активной разработки:** Февраль 2026 — Июнь 2026
* **Объем исходного кода:** ~3500 KLOC.
* **Оценка трудозатрат (COCOMO):** Проект реализован в рамках 8.8 человеко-месяцев усилий.

---
*Проект выполнен студенткой Осинцевой*