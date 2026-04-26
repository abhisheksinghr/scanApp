import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function SummaryCard({ insights }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Summary</Text>
      <View style={styles.grid}>
        <StatItem label="Total Scans" value={insights.total} />
        <StatItem label="Failures" value={insights.failures} highlight />
        <StatItem label="Failure Rate" value={`${insights.failureRate}%`} highlight />
        <StatItem label="Suspicious" value={insights.suspicious} highlight />
        <StatItem label="Sessions" value={insights.totalSessions} />
        <StatItem label="Broken Sessions" value={insights.brokenSessions} highlight />
        <StatItem label="Outdated App" value={insights.outdatedApps} />
        <StatItem label="Missing Version" value={insights.missingVersion} />
        <StatItem label="Poor GPS" value={insights.poorLocationScans} />
        <StatItem label="Bad Dispatches" value={insights.suspiciousOwnership} highlight />
        <StatItem label="Partner Mismatch" value={insights.mismatchedScans} highlight />
      </View>
    </View>
  );
}

function StatItem({ label, value, highlight }) {
  return (
    <View style={styles.statItem}>
      <Text style={[styles.statValue, highlight && styles.highlightValue]}>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
  },
  title: {
    fontWeight: "bold",
    fontSize: 15,
    marginBottom: 10,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  statItem: {
    width: "30%",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    padding: 8,
    alignItems: "center",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  highlightValue: {
    color: "#c0392b",
  },
  statLabel: {
    fontSize: 10,
    color: "#666",
    textAlign: "center",
    marginTop: 2,
  },
});
