const partners = ["P1", "P2", "P3", "P4", "P5"];
const operators = Array.from({ length: 10 }, (_, i) => `O${i + 1}`);
const actions = ["receive", "dispatch", "verify", "return"];
const authenticityTypes = ["verified", "suspicious", "unknown"];
const appVersions = ["1.0.0", "1.0.1", "1.0.2", null]; // null = missing version (real inconsistency)
const failureReasons = [
  "network_error",
  "timeout",
  "device_mismatch",
  "auth_failed",
  "gps_unavailable",
  "duplicate_scan",
  null, // some failures have no recorded reason (real inconsistency)
];

// Each operator is tied to a specific partner (operators belong to partners)
const operatorPartnerMap = {
  O1: "P1", O2: "P1",
  O3: "P2", O4: "P2",
  O5: "P3",
  O6: "P4", O7: "P4",
  O8: "P5", O9: "P5", O10: "P5",
};

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function weightedRandom(items, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function randomLocation(degraded = false) {
  return {
    lat: 20 + Math.random() * 10,
    lng: 70 + Math.random() * 10,
    // degraded GPS accuracy for some operators (real inconsistency)
    accuracy: degraded
      ? 150 + Math.floor(Math.random() * 200)
      : Math.floor(Math.random() * 50),
  };
}

// Simulate a realistic overnight window (last 10 hours) with activity clusters
function randomTimestamp() {
  const now = Date.now();
  const tenHoursAgo = now - 10 * 60 * 60 * 1000;
  // Cluster activity: heavy early morning, quiet mid-night
  const clusterBias = Math.random();
  if (clusterBias < 0.4) {
    // Early morning burst (0–2 hrs ago)
    return now - Math.random() * 2 * 60 * 60 * 1000;
  } else if (clusterBias < 0.6) {
    // Mid-shift (4–7 hrs ago)
    return now - (4 + Math.random() * 3) * 60 * 60 * 1000;
  } else {
    // Spread across full window
    return tenHoursAgo + Math.random() * (now - tenHoursAgo);
  }
}

export const generateData = (count = 100) => {
  const data = [];
  let scanIndex = 0;

  // O7 is a "bad actor" operator — higher failure + suspicious rate
  // O3 has GPS issues — degraded location accuracy
  // P3 has an outdated app problem — mostly on 1.0.0
  // Some sessions will have mixed partner_ids (real inconsistency — operator reassigned mid-session)

  const sessionCount = Math.ceil(count / 5);

  for (let sess = 0; sess < sessionCount; sess++) {
    const sessionId = `SESS${sess}`;
    const sessionOperator = randomItem(operators);
    const canonicalPartner = operatorPartnerMap[sessionOperator];

    const scansInSession = 3 + Math.floor(Math.random() * 5); // 3–7 scans per session

    for (let s = 0; s < scansInSession && scanIndex < count; s++) {
      const operator = sessionOperator;

      // Inconsistency: ~8% chance the partner_id doesn't match the operator's partner
      const partner =
        Math.random() < 0.08 ? randomItem(partners) : canonicalPartner;

      const isBadOperator = operator === "O7";
      const isGPSOperator = operator === "O3";
      const isP3Partner = partner === "P3";

      // Status: O7 fails 60% of the time, others ~25%
      const failChance = isBadOperator ? 0.6 : 0.25;
      const status = Math.random() < failChance ? "fail" : "success";

      // failure_reason: varied, sometimes null even on fail
      const failure_reason =
        status === "fail" ? randomItem(failureReasons) : null;

      // Authenticity: O7 skews suspicious
      const authenticity = isBadOperator
        ? weightedRandom(authenticityTypes, [1, 5, 2])
        : weightedRandom(authenticityTypes, [6, 1, 2]);

      // ownership_transferred: only meaningful on dispatch/return actions
      const action = randomItem(actions);
      const ownership_transferred =
        action === "dispatch"
          ? Math.random() < 0.85  // usually transferred on dispatch
          : action === "return"
          ? Math.random() < 0.7   // often transferred on return
          : Math.random() < 0.1;  // rarely on receive/verify

      // app_version: P3 operators mostly on old version
      const app_version = isP3Partner
        ? weightedRandom(appVersions, [6, 1, 1, 1])
        : weightedRandom(appVersions, [1, 6, 2, 1]);

      data.push({
        scan_id: `S${scanIndex}`,
        session_id: sessionId,
        operator_id: operator,
        partner_id: partner,
        device_id: `D${Math.floor(Math.random() * 5)}`,
        timestamp: randomTimestamp(),
        action,
        status,
        failure_reason,
        authenticity,
        location: randomLocation(isGPSOperator),
        ownership_transferred,
        app_version,
      });

      scanIndex++;
    }
  }

  return data;
};
