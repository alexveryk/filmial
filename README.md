# Filmial

Filmial — вебзастосунок для пошуку фільмів і серіалів та ведення власної
медіатеки. Каталог і деталі тайтлів завантажуються з TMDB, а користувач може
позначати переглянуте, зберігати цікаве на потім і створювати власні списки.

## Можливості

- Перегляд популярних фільмів і серіалів та пошук за назвою.
- Фільтрування каталогу за жанром, роком і мінімальним рейтингом; сортування
  за популярністю, рейтингом або новизною.
- Сторінки з описом, рейтингом, акторським складом і трейлерами; для фільмів —
  також доступна інформація про платформи перегляду в Україні.
- Персональна медіатека: обране, переглянуте, «Дивлюся зараз» і
  «Подивитися пізніше». Для серіалів можна відстежувати перегляд серій.
- Власні списки фільмів і серіалів.
- Вхід через Google, синхронізація медіатеки з Firebase, пошук друзів і спільні
  кінодобірки.

## Технології

- React 19 та Vite
- Redux Toolkit і RTK Query
- Tailwind CSS
- TMDB API
- Firebase Authentication та Cloud Firestore

## Запуск локально

Потрібен Node.js, сумісний із Vite 7.

1. Встановіть залежності:

   ```sh
   npm install
   ```

2. Створіть у корені проєкту файл `.env.local` і додайте потрібні ключі:

   ```dotenv
   VITE_TMDB_API_KEY=
   VITE_GOOGLE_CLIENT_ID=
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   VITE_FIREBASE_DATABASE_ID=
   ```

   `VITE_TMDB_API_KEY` — Bearer-токен доступу до TMDB API. Firebase-змінні та
   `VITE_GOOGLE_CLIENT_ID` потрібні для входу, синхронізації й соціальних
   функцій. `VITE_FIREBASE_DATABASE_ID` необов'язкова: без неї застосунок
   використовує базу Firestore за замовчуванням.

3. Запустіть застосунок:

   ```sh
   npm run dev
   ```

Firebase Authentication має мати ввімкнений Google-провайдер. Для роботи
списків, друзів і спільних добірок також налаштуйте Cloud Firestore та розгорніть
правила й індекси з `firestore.rules` і `firestore.indexes.json`.

## Команди

```sh
npm run dev      # локальний сервер розробки
npm run build    # production-збірка
npm run preview  # перегляд production-збірки
npm run lint     # перевірка ESLint
```
