const entities = require('@jetbrains/youtrack-scripting-api/entities');

exports.rule = entities.Issue.onChange({
    title: 'Epic: template on create (only Epics)',
    guard: (ctx) => {
        const i = ctx.issue;
        if (i.isNew !== true) return false;

        // Read type via dot-notation
        const typeField = i.fields.Type || i.fields.IssueType || null;
        const typeName = typeField && typeField.name ? typeField.name : '';

        // Only Epics
        return typeName === 'Epic';
    },
    action: (ctx) => {
        const i = ctx.issue;

        // Read type with dot-notation
        const typeField = i.fields.Type || i.fields.IssueType || null;

        // Epic check: enum first, then name fallback
        const isEpic =
            (ctx.Type && ctx.Type.Epic && typeField === ctx.Type.Epic) ||
            (typeField && typeField.name === 'Epic');

        if (!isEpic) return;

        const template = `
        1. **Description**
           Кратко и по делу: зачем нужен Epic и что он решает.
           Пишется как управленческое задание, например:
           Разработать новый модуль аналитики макро-сентимента.
           В рамках Epic объединяются все User Stories, связанные с визуализацией глобальных рыночных индикаторов.

        2. **Specs & References**

           1. Epic Spec
              1. Contracts (User stories)
              2. Interface (User stories)
              3. Runtime (User stories)
              4. Storage (User stories)
              5. Ops (User stories)
              6. QA (User stories)

        3. **Details**

           1. Источник бизнес-сигнала: <описание, например “новая аналитическая метрика для Crypto Dashboard”>
           2. Зависимости: <упомянуть смежные эпики или модули>
           3. Сроки/итерация: <Sprint N / Target Version>
           4. Ответственный аналитик: <имя>
           5. Примечание: <доп. контекст, если нужен>
        `.trim();

        // Set template only if description is empty
        const current = (i.description || '').trim();
        if (current === '') {
            i.description = template;
        }
    },
    requirements: {}
});
