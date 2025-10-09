const entities = require('@jetbrains/youtrack-scripting-api/entities');

exports.rule = entities.Issue.onChange({
  title: 'Analysis → Design (Story & Task)',
  guard: (ctx) => {
    const i = ctx.issue;

    // Only User Story or Task
    const typeName = (i.fields.Type && i.fields.Type.name) || '';
    const isStoryOrTask = typeName === 'User Story' || typeName === 'Task';
    if (!isStoryOrTask) return false;

    // Current Stage must be "In Analysis"
    const stageName = i.fields.Stage ? i.fields.Stage.name : '';
    if (stageName !== 'In Analysis') return false;

    // Required department stages:
    // - Analyst Stage must be Done
    // - Design Stage can be Backlog OR On Pause
    const analystStage = i.fields['Analyst Stage'] ? i.fields['Analyst Stage'].name : '';
    const designStage = i.fields['Design Stage'] ? i.fields['Design Stage'].name : '';
    if (analystStage !== 'Done') return false;
    if (!(designStage === 'Backlog' || designStage === 'On Pause')) return false;

    // Trigger only when relevant fields changed
    return i.fields.isChanged('Analyst Stage') || i.fields.isChanged('Design Stage');
  },
  action: (ctx) => {
    ctx.issue.applyCommand('Stage: In Design');
  },
  requirements: {}
});
