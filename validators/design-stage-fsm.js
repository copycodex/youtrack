const entities = require('@jetbrains/youtrack-scripting-api/entities');
const workflow = require('@jetbrains/youtrack-scripting-api/workflow');

const FIELD_NAME = 'Design Stage';

// Allowed transitions map (use exact names as in YouTrack)
const ALLOWED = Object.freeze({
  'Backlog': ['To Do'],
  'To Do': ['In Progress', 'Backlog'],
  'In Progress': ['On Review', 'To Do', 'On Pause'],
  'On Pause': ['In Progress'], 
  'On Review': ['Done', 'To Fix'],
  'Done': ['To Fix'],
  'To Fix': ['In Progress']
});

function allowedList(from) {
  const next = ALLOWED[from] || [];
  return next.length ? next.join(' / ') : '—';
}

function isAnalystUser(ctx, issue) {
  // Allow if current user is in Analysts group OR is the assigned Analyst on the issue
  try {
    if (ctx.currentUser && typeof ctx.currentUser.isInGroup === 'function') {
      if (ctx.currentUser.isInGroup('Analysts')) return true;
    }
  } catch (_) {}
  const analyst = issue.fields.Analyst;
  return analyst && ctx.currentUser && analyst.login === ctx.currentUser.login;
}

exports.rule = entities.Issue.onChange({
  title: 'Validator: Design Stage FSM (with analyst To Fix for Tasks)',
  guard: (ctx) => {
    const i = ctx.issue;

    // React only when Design Stage changed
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

    // Special allowance: Analysts can set "In Progress" → "To Fix" for Tasks
    const typeName = (i.fields.Type && i.fields.Type.name) || '';
    const isTask = typeName === 'Task';
    if (prev === 'In Progress' && cur === 'To Fix' && isTask && isAnalystUser(ctx, i)) {
      return; // allowed shortcut
    }

    // Standard FSM check
    const allowedNext = ALLOWED[prev] || [];
    const ok = allowedNext.includes(cur);
    if (ok) return;

    // Revert to previous value
    i.applyCommand(`${FIELD_NAME}: ${prev}`);

    // Toaster warning
    const hint = allowedList(prev);
    workflow.check(false, `Illegal "${FIELD_NAME}" change: ${prev} → ${cur}. Allowed: ${hint}.`);
  },
  requirements: {}
});
