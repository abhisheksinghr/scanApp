export const getInsights = (data) => {
  const total = data.length;

  const failures = data.filter(d => d.status === "fail");
  const suspicious = data.filter(d => d.authenticity === "suspicious");
  const failureRate = ((failures.length / total) * 100).toFixed(2);

  // --- Partner breakdown ---
  const partnerMap = {};
  failures.forEach(d => {
    partnerMap[d.partner_id] = (partnerMap[d.partner_id] || 0) + 1;
  });

  // --- Operator breakdown ---
  const operatorFailMap = {};
  const operatorTotalMap = {};
  data.forEach(d => {
    operatorTotalMap[d.operator_id] = (operatorTotalMap[d.operator_id] || 0) + 1;
  });
  failures.forEach(d => {
    operatorFailMap[d.operator_id] = (operatorFailMap[d.operator_id] || 0) + 1;
  });
  // Build operator stats sorted by operator ID ascending (O1, O2, ...)
  const operatorStats = Object.keys(operatorTotalMap)
    .map(op => ({
      operator_id: op,
      total: operatorTotalMap[op],
      failures: operatorFailMap[op] || 0,
      failureRate: (((operatorFailMap[op] || 0) / operatorTotalMap[op]) * 100).toFixed(0),
    }))
    .sort((a, b) => a.operator_id.localeCompare(b.operator_id, undefined, { numeric: true }));

  // --- Action breakdown ---
  const actionFailMap = {};
  const actionTotalMap = {};
  data.forEach(d => {
    actionTotalMap[d.action] = (actionTotalMap[d.action] || 0) + 1;
  });
  failures.forEach(d => {
    actionFailMap[d.action] = (actionFailMap[d.action] || 0) + 1;
  });
  const actionStats = Object.keys(actionTotalMap).map(action => ({
    action,
    total: actionTotalMap[action],
    failures: actionFailMap[action] || 0,
  }));

  // --- Failure reason breakdown ---
  const failureReasonMap = {};
  failures.forEach(d => {
    const reason = d.failure_reason || "unknown";
    failureReasonMap[reason] = (failureReasonMap[reason] || 0) + 1;
  });

  // --- Session breakdown ---
  const sessionMap = {};
  data.forEach(d => {
    if (!sessionMap[d.session_id]) {
      sessionMap[d.session_id] = { scans: [], hasFail: false };
    }
    sessionMap[d.session_id].scans.push(d);
    if (d.status === "fail") sessionMap[d.session_id].hasFail = true;
  });
  const brokenSessions = Object.values(sessionMap).filter(s => s.hasFail).length;
  const totalSessions = Object.keys(sessionMap).length;

  // --- Location anomalies (accuracy > 100m) ---
  const poorLocationScans = data.filter(d => d.location.accuracy > 100);

  // --- Ownership anomalies: dispatch with no ownership transfer ---
  const suspiciousOwnership = data.filter(
    d => d.action === "dispatch" && d.ownership_transferred === false
  );

  // --- App version breakdown ---
  const outdatedApps = data.filter(d => d.app_version === "1.0.0");
  const missingVersion = data.filter(d => d.app_version === null);

  // --- Partner-operator mismatch (operator's canonical partner ≠ scan's partner_id) ---
  const operatorPartnerMap = {
    O1: "P1", O2: "P1",
    O3: "P2", O4: "P2",
    O5: "P3",
    O6: "P4", O7: "P4",
    O8: "P5", O9: "P5", O10: "P5",
  };
  const mismatchedScans = data.filter(
    d => operatorPartnerMap[d.operator_id] &&
         operatorPartnerMap[d.operator_id] !== d.partner_id
  );

  // --- Alerts ---
  const alerts = [];
  if (parseFloat(failureRate) > 30)
    alerts.push(`High failure rate: ${failureRate}% (${failures.length}/${total} scans)`);
  if (suspicious.length > 5)
    alerts.push(`${suspicious.length} suspicious scans detected`);
  if (outdatedApps.length > 10)
    alerts.push(`${outdatedApps.length} scans from outdated app v1.0.0`);
  if (mismatchedScans.length > 0)
    alerts.push(`${mismatchedScans.length} scans with operator-partner mismatch`);
  if (suspiciousOwnership.length > 3)
    alerts.push(`${suspiciousOwnership.length} dispatches with no ownership transfer`);
  if (poorLocationScans.length > 5)
    alerts.push(`${poorLocationScans.length} scans with poor GPS accuracy (>100m)`);

  return {
    total,
    failures: failures.length,
    failureRate,
    suspicious: suspicious.length,
    partnerMap,
    operatorStats,
    actionStats,
    failureReasonMap,
    brokenSessions,
    totalSessions,
    outdatedApps: outdatedApps.length,
    missingVersion: missingVersion.length,
    poorLocationScans: poorLocationScans.length,
    suspiciousOwnership: suspiciousOwnership.length,
    mismatchedScans: mismatchedScans.length,
    alerts,
  };
};
