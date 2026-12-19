// Explicit opt-in baseline snapshots stored only in the visitor's own browser
// (localStorage) so they can re-run a scan after fixing issues and see progress.

const PREFIX = "cyberlab-baseline:v1:";

const keyFor = (kind, domain) => `${PREFIX}${kind}:${String(domain || "").toLowerCase()}`;

export function snapshotChecks(checks = []) {
  const seen = new Set();
  const out = [];
  for (const c of checks) {
    if (!c || !c.id || seen.has(c.id)) continue;
    seen.add(c.id);
    out.push({ id: c.id, title: c.title, status: c.status });
  }
  return out;
}

export function buildSnapshot({ score, total = 100, label = "", checkedAt, checks = [] }) {
  return {
    score: Number(score) || 0,
    total: Number(total) || 100,
    label: String(label || ""),
    checkedAt: checkedAt || new Date().toISOString(),
    checks: snapshotChecks(checks),
  };
}

export function diffSnapshots(previous, current) {
  if (!previous || !current) return null;
  const isIssue = (c) => c.status === "fail" || c.status === "warn";
  const currById = new Map((current.checks || []).map((c) => [c.id, c]));
  const prevById = new Map((previous.checks || []).map((c) => [c.id, c]));

  const fixed = [];
  const stillOpen = [];
  for (const prev of previous.checks || []) {
    if (!isIssue(prev)) continue;
    const now = currById.get(prev.id);
    if (!now || now.status === "pass") fixed.push(prev.title);
    else if (isIssue(now)) stillOpen.push(now.title);
  }
  const newIssues = [];
  for (const now of current.checks || []) {
    if (!isIssue(now)) continue;
    const prev = prevById.get(now.id);
    if (!prev || !isIssue(prev)) newIssues.push(now.title);
  }

  return {
    scoreDelta: previous.total === current.total ? current.score - previous.score : null,
    fixed,
    stillOpen,
    newIssues,
  };
}

export function loadBaseline(kind, domain) {
  try {
    const raw = localStorage.getItem(keyFor(kind, domain));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && Array.isArray(parsed.checks) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveBaseline(kind, domain, snapshot) {
  try {
    localStorage.setItem(keyFor(kind, domain), JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function clearBaseline(kind, domain) {
  try {
    localStorage.removeItem(keyFor(kind, domain));
  } catch {
    /* storage blocked */
  }
}
