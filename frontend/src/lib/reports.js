// Helpers that turn scanner results into prioritized fix lists and lead metadata.

const RANK = { fail: 0, warn: 1 };

function rankIssues(checks, limit = 5) {
  const seen = new Set();
  return checks
    .filter((c) => c && (c.status === "fail" || c.status === "warn"))
    .sort((a, b) => RANK[a.status] - RANK[b.status])
    .filter((c) => {
      if (seen.has(c.id)) return false;
      seen.add(c.id);
      return true;
    })
    .slice(0, limit);
}

/** One sentence for the email group when the checks were run for the main domain instead of the name typed. */
export function emailNote(report) {
  if (!report?.emailDomain || report.emailDomain === report.domain) return "";
  return `Checked for ${report.emailDomain}, where this business’s email is set up. ${report.domain} has no mail records of its own.`;
}

export function securityMeta(report) {
  if (!report) return null;
  return {
    sourceTool: "security-check",
    toolScore: `Grade ${report.grade} · ${report.score}/100`,
    topIssues: rankIssues(report.checks || []).map((c) => c.title).join(", "),
  };
}

export function dpdpMeta(report) {
  if (!report) return null;
  const all = (report.groups || []).flatMap((g) => g.checks || []);
  return {
    sourceTool: "dpdp-website-check",
    toolScore: `${report.summary.inPlace}/${report.summary.total} signals (${report.summary.level})`,
    topIssues: rankIssues(all).map((c) => c.title).join(", "),
  };
}

/** Highest-priority fixes across both scans, with overlapping safeguard checks deduplicated. */
export function combinedTopFixes(security, dpdp, limit = 5) {
  const tagged = [
    ...(security?.checks || []).map((c) => ({ ...c, source: c.group === "email" ? "Email" : "Website" })),
    ...(dpdp?.groups || []).flatMap((g) => (g.checks || []).map((c) => ({ ...c, source: g.title }))),
  ];
  return rankIssues(tagged, limit);
}

export function combinedMeta(security, dpdp) {
  if (!security && !dpdp) return null;
  const parts = [];
  if (security) parts.push(`Security Grade ${security.grade} (${security.score}/100)`);
  if (dpdp) parts.push(`DPDP ${dpdp.summary.inPlace}/${dpdp.summary.total} (${dpdp.summary.level})`);
  return {
    sourceTool: "combined-check",
    toolScore: parts.join(" · "),
    topIssues: combinedTopFixes(security, dpdp).map((c) => c.title).join(", "),
  };
}
