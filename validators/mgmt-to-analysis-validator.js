const entities = require('@jetbrains/youtrack-scripting-api/entities');
const workflow = require('@jetbrains/youtrack-scripting-api/workflow');

exports.rule = entities.Issue.onChange({
  title: 'Validator: Mgmt → Analysis requires Analyst & Target Version',
  guard: (ctx) => {
    const i = ctx.issue;

    // Fire only when Stage was changed
    if (!i.fields.isChanged || !i.fields.isChanged('Stage')) return false;
    
    
    // Skip drafts / first creation cycle
    if (i.isNew === true) return false;

    // Only for Epic / User Story
    const t = i.fields.Type && i.fields.Type.name;
    return t === 'Epic' || t === 'User Story';
  },
  action: (ctx) => {
    const i = ctx.issue;

    // Required fields
    const hasAnalyst = !!i.fields.Analyst;
    const hasTarget = !!i.fields['Target Version'];
    const allowed = hasAnalyst && hasTarget;
    if (allowed) return;

    // Revert to previous Stage (only if we know it)
    const prevStageObj = i.fields.oldValue('Stage');
    if (prevStageObj && prevStageObj.name) {
      i.applyCommand(`Stage: ${prevStageObj.name}`);
    }

    // Toaster warning (non-blocking UX, but we already reverted)
    const missing =
      (hasAnalyst ? '' : 'Analyst') +
      (!hasAnalyst && !hasTarget ? ' & ' : '') +
      (hasTarget ? '' : 'Target Version');

    workflow.check(false, `Cannot move to "In Analysis". Please fill: ${missing}.`);
  },
  requirements: {}
});
