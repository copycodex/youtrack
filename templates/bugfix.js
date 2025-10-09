// On create: if Bug/Bugfix, prefill description with bug report template
const entities = require('@jetbrains/youtrack-scripting-api/entities');

exports.rule = entities.Issue.onChange({
  title: 'Bugfix: template on create (Bug / Bugfix / Defect)',
  guard: (ctx) => {
    const i = ctx.issue;
    if (i.isNew !== true) return false;

    // Read type via dot-notation
    const typeField = i.fields.Type || i.fields.IssueType || null;
    const typeName = typeField && typeField.name ? typeField.name : '';

    // Support common bug-like names
    return typeName === 'Bug' || typeName === 'Bugfix' || typeName === 'Defect';
  },
  action: (ctx) => {
    const i = ctx.issue;

    // Manager-style bug template (Markdown)
    const template = `
1. **Description**
      Кратко и по делу: что сломано и в каком контексте. Одно предложение.
2. **Steps to Reproduce**
      1. …
      2. …
      3. …
3. **Expected Result**
      Что должно происходить.
4. **Actual Result**
      Что происходит фактически (сообщения/скрин/видео).
`.trim();

    // Set only if empty
    const current = (i.description || '').trim();
    if (current === '') {
      i.description = template;
      console.log(`[YT][create][BUGFIX] project=${i.project ? i.project.shortName : '<no-project>'} key=${i.id || '<draft>'}`);
    }
  },
  requirements: {}
});
