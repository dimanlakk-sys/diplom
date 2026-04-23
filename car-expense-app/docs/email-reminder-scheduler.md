# Автоматическая отправка email-уведомлений

В проекте есть защищенный route для проверки и отправки email-напоминаний:

```http
POST /api/reminders/send-email-notifications
x-cron-secret: значение_CRON_SECRET_из_env
```

Route можно безопасно вызывать каждый час. При каждом вызове приложение проверяет напоминания на сегодня и ближайшие 3 дня. Если подходящих напоминаний нет, route возвращает успешный ответ без ошибки.

Повторная отправка защищена полем `lastEmailSentAt`: одно и то же напоминание не отправляется чаще одного раза в день.

Пример ручного hourly-вызова в PowerShell:

```powershell
$headers = @{ "x-cron-secret" = "change_me_for_local_cron" }
Invoke-RestMethod -Method Post -Uri "http://localhost:3000/api/reminders/send-email-notifications" -Headers $headers
```

Пример ответа:

```json
{
  "success": true,
  "checked": 3,
  "sent": 1,
  "skipped": 2,
  "message": "Проверка завершена. Отправлено писем: 1."
}
```

Пример команды для Windows Task Scheduler:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "Invoke-RestMethod -Method Post -Uri 'http://localhost:3000/api/reminders/send-email-notifications' -Headers @{ 'x-cron-secret' = 'change_me_for_local_cron' }"
```

В Windows Task Scheduler создайте задачу с триггером `Daily`, затем в настройках триггера включите повтор каждые `1 hour` в течение `1 day`.

Перед запуском по расписанию приложение должно быть запущено и доступно по указанному URL.
