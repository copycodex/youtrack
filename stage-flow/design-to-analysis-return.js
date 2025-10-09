const entities = require('@jetbrains/youtrack-scripting-api/entities');

exports.rule = entities.Issue.onChange({
  title: 'Design → Analysis (Story & Task, return to analysts)',
  guard: (ctx) => {
    const i = ctx.issue;

    // Only User Story or Task
    const typeName = (i.fields.Type && i.fields.Type.name) || '';
    const isStoryOrTask = typeName === 'User Story' || typeName === 'Task';
    if (!isStoryOrTask) return false;

    // Current Stage must be "In Design"
    const stageName = i.fields.Stage ? i.fields.Stage.name : '';
    if (stageName !== 'In Design') return false;

    // React only when Analyst Stage changed to "To Fix"
    if (!i.fields.isChanged('Analyst Stage')) return false;
    const analystStage = i.fields['Analyst Stage'] ? i.fields['Analyst Stage'].name : '';
    if (analystStage !== 'To Fix') return false;

    return true;
  },
  action: (ctx) => {
    const i = ctx.issue;
    i.applyCommand('Stage: In Analysis');
    i.applyCommand('Design Stage: On Pause');
  },
  requirements: {}
});