сервис учета задач сотрудников
- 'backend' - API на 'Node.js + Express'
- 'frontend' - сайт на 'React'
- база данных - 'PostgreSQL'

ниже инструкция для новичка на Windows (PowerShell).



1. Что нужно установить

установите:
- Node.js (LTS)
- PostgreSQL
- Git

проверка в PowerShell:

node -v; npm -v; psql --version; git --version

если какая-то команда не работает, значит программа не установлена или не добавлена в 'PATH'.



2. Как настроить базу данных

откройте PowerShell и перейдите в папку проекта:

cd C:\Users\"ваше имя пользователя"\Desktop\workESOFT

создайте базу:

psql -U postgres -c "CREATE DATABASE tasks_db;"

создайте таблицу 'tasks' из файла проекта:

psql -U postgres -d tasks_db -f backend\schema.sql

проверьте что таблица успешно создана:

psql -U postgres -d tasks_db -c "\dt"

в списке должна быть таблица 'tasks'.



3. как запустить backend

откройте отдельный PowerShell:

cd C:\Users\"ваше имя пользователя"\Desktop\workESOFT\backend
copy .env.example .env
npm install
npm run dev

если пароль PostgreSQL не 'postgres', откройте файл 'backend\.env' и укажите свой:

env
DB_PASSWORD=ваш_пароль


проверка backend:
- откройте `http://localhost:5000/tasks`
- должен открыться JSON (например '[]' или список задач)



4. как запустить frontend

Откройте еще один PowerShell:

cd C:\Users\"ваше имя пользователя"\Desktop\workESOFT\frontend
copy .env.example .env
npm install
npm run dev

откройте в браузере:
- `http://localhost:5173`



5. как проверить, что все работает

1) в форме введите название задачи и `ID сотрудника`.
2) нажмите `Добавить` - задача должна появиться в списке.
3) нажмите `Выполнено` - статус должен поменяться.
4) нажмите `Удалить` - задача должна исчезнуть.

если это работает, значит проект запущен полностью.