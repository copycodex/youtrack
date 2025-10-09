const entities = require('@jetbrains/youtrack-scripting-api/entities');

exports.rule = entities.Issue.onChange({
  title: 'UserStory: template on create (only User Stories)',
  guard: (ctx) => {
    const i = ctx.issue;
    if (i.isNew !== true) return false;

    // Read type via dot-notation
    const typeField = i.fields.Type || i.fields.IssueType || null;
    const typeName = typeField && typeField.name ? typeField.name : '';

    return typeName === 'User Story';
  },
  action: (ctx) => {
    const i = ctx.issue;

    // Manager-style template (Markdown)
    const template = `
1. **Description**
      Кратко и по делу: что делает User Story и зачем это пользователю/бизнесу.
      Пиши как задачу от менеджера, с ожидаемым результатом (outcome), без реализации.
2. **Specs & References KB Link**
      <ссылка на KB/доку этой User Story>
3. **Details**
      1. Пользователь и цель: <кто, что получает, зачем>
      2. Контекст/границы: <что входит, что не входит (Out of Scope)>
      3. Данные: <источники/периоды/форматы, версия контракта>
      4. Зависимости: <эпики/истории/сервисы>
      5. Срок/итерация: <Due Date N / Target Version>
      6. Ответственный: <аналитик/владелец>
`.trim();

    // Set only if empty
    const current = (i.description || '').trim();
    if (current === '') {
      i.description = template;
      console.log(`[YT][create][USER-STORY] project=${i.project ? i.project.shortName : '<no-project>'} key=${i.id || '<draft>'}`);
    }
  },
  requirements: {}
});
