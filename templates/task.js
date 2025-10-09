// On create: if Task, prefill description with manager-style template
const entities = require('@jetbrains/youtrack-scripting-api/entities');

exports.rule = entities.Issue.onChange({
  title: 'Task: template on create (only Tasks)',
  guard: (ctx) => {
    const i = ctx.issue;
    if (i.isNew !== true) return false;

    // Read type via dot-notation
    const typeField = i.fields.Type || i.fields.IssueType || null;
    const typeName = typeField && typeField.name ? typeField.name : '';

    // Only Tasks
    return typeName === 'Task';
  },
  action: (ctx) => {
    const i = ctx.issue;

    // Manager-style template (Markdown)
    const template = `
1. **Description**
   Кратко: что сделать и какой результат должен получиться.

2. **Specs & References**
   <ссылка на KB/доку задачи: контракт/макет/модуль>

3. **Details**
   1. Контракт версия: <vX.Y.Z / N/A>
   2. Компонент/эндпоинт: <имя/путь>
   3. Данные/источники: <что берём, форматы, период>
   4. Зависимости: <эпики/истории/сервисы>
   5. Срок/итерация: <Due Date / Target Version>
   6. Ответственный: <имя>

4. **Acceptance**
   1. Функционал и состояния закрыты (loading/error/empty/ready).
   2. Тесты пройдены (unit/контракт/e2e при наличии).
   3. Перф и логи соответствуют ожиданиям; ссылки в KB обновлены.
`.trim();

    // Set only if empty
    const current = (i.description || '').trim();
    if (current === '') i.description = template;
  },
  requirements: {}
});
