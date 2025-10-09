const entities = require('@jetbrains/youtrack-scripting-api/entities');
const workflow = require('@jetbrains/youtrack-scripting-api/workflow');

// Field name to guard
const FIELD_NAME = 'Analyst Stage';

// Allowed transitions map
const ALLOWED = Object.freeze({
  'Backlog': ['To Do'],
  'To Do': ['In Progress', 'Backlog'],
  'In Progress': ['On Review', 'To Do'],
  'On Review': ['Done', 'To Fix'],
  'Done': ['To Fix'],
  'To Fix': ['In Progress']
});

function listAllowed(from) {
  const next = ALLOWED[from] || [];
  return next.length ? next.join(' / ') : '—';
}

exports.rule = entities.Issue.onChange({
  title: 'Validator: Analyst Stage FSM',
  guard: (ctx) => {
    const i = ctx.issue;

    // React only when Analyst Stage changed
    if (!i.fields.isChanged || !i.fields.isChanged(FIELD_NAME)) return false;

    // Skip drafts and the very first assignment (no previous value)
    if (i.isNew === true) return false;
    const prev = i.fields.oldValue(FIELD_NAME);
    if (!prev || !prev.name) return false;

    return true;
  },
  action: (ctx) => {
    const i = ctx.issue;

    const prevObj = i.fields.oldValue(FIELD_NAME);
    const prev = prevObj && prevObj.name ? prevObj.name : '';
    const curObj = i.fields[FIELD_NAME];
    const cur = curObj && curObj.name ? curObj.name : '';

    // Allow only defined transitions
    const allowedNext = ALLOWED[prev] || [];
    const ok = allowedNext.includes(cur);

    if (ok) return;

    // Revert to previous value
    i.applyCommand(`${FIELD_NAME}: ${prev}`);

    // Toaster warning
    const hint = listAllowed(prev);
    workflow.check(false, `Illegal "${FIELD_NAME}" change: ${prev} → ${cur}. Allowed: ${hint}.`);
  },
  requirements: {}
});
