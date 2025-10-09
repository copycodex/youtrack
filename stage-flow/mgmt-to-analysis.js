const entities = require('@jetbrains/youtrack-scripting-api/entities');

exports.rule = entities.Issue.onChange({
  title: 'Mgmt → Analysis (Epic & User Story)',
  guard: (ctx) => {
    const i = ctx.issue;

 	// Only Epic or User Story
    const typeName = (i.fields.Type && i.fields.Type.name) || '';
    const isEpicOrStory =
      typeName === 'Epic' || typeName === 'User Story';
    if (!isEpicOrStory) return false;

    // Required fields
    const hasAnalyst = !!i.fields.Analyst;
    const hasTargetVersion = !!i.fields['Target Version'];
    if (!hasAnalyst || !hasTargetVersion) return false;

    // Stage must be "In Management"
    const stageName = i.fields.Stage ? i.fields.Stage.name : '';
    if (stageName !== 'In Management') return false;

    // Trigger on first fill or later edits
    return (
      i.fields.isChanged('Analyst') ||
      i.fields.isChanged('Target Version') ||
      i.fields.isChanged('Analyst Stage')
    );
  },
  action: (ctx) => {
  	ctx.issue.applyCommand('Stage: In Analysis');
  	ctx.issue.applyCommand('Analyst Stage: Backlog');
    
  },
  requirements: {}
});