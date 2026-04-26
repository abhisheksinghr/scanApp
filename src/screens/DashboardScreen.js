import React from "react";
import { ScrollView, Text, View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { generateData } from "../data/mockData";
import { getInsights } from "../utils/analytics";

import AlertBox from "../components/AlertBox";
import SummaryCard from "../components/SummaryCard";
import Section from "../components/Section";

const data = generateData(100);
const insights = getInsights(data);

export default function DashboardScreen() {
  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: "#f0f2f5" }}>
      <ScrollView contentContainerStyle={styles.scroll}>

        <Text style={styles.heading}>📊 Dashboard</Text>
        <Text style={styles.subheading}>Overnight activity summary</Text>

        {/* Alerts */}
        <AlertBox alerts={insights.alerts} />

        {/* Summary stats */}
        <SummaryCard insights={insights} />

        {/* Partner failures */}
        <Section title="Failures by Partner">
          {Object.entries(insights.partnerMap)
            .sort((a, b) => a[0].localeCompare(b[0]))
            .map(([partner, count]) => (
              <View key={partner} style={styles.row}>
                <Text style={styles.rowLabel}>{partner}</Text>
                <Text style={styles.rowValue}>{count} failures</Text>
              </View>
            ))}
        </Section>

        {/* Operator breakdown */}
        <Section title="Operator Breakdown">
          <View style={styles.tableHeader}>
            <Text style={[styles.tableCell, styles.tableHeadText]}>Operator</Text>
            <Text style={[styles.tableCell, styles.tableHeadText]}>Total</Text>
            <Text style={[styles.tableCell, styles.tableHeadText]}>Fails</Text>
            <Text style={[styles.tableCell, styles.tableHeadText]}>Rate</Text>
          </View>
          {insights.operatorStats.map(op => (
            <View
              key={op.operator_id}
              style={[
                styles.tableRow,
                parseInt(op.failureRate) >= 50 && styles.tableRowHighlight,
              ]}
            >
              <Text style={styles.tableCell}>{op.operator_id}</Text>
              <Text style={styles.tableCell}>{op.total}</Text>
              <Text style={styles.tableCell}>{op.failures}</Text>
              <Text style={[
                styles.tableCell,
                parseInt(op.failureRate) >= 50 && styles.redText,
              ]}>
                {op.failureRate}%
              </Text>
            </View>
          ))}
        </Section>

        {/* Action breakdown */}
        <Section title="Failures by Action">
          {insights.actionStats
            .sort((a, b) => b.failures - a.failures)
            .map(a => (
              <View key={a.action} style={styles.row}>
                <Text style={styles.rowLabel}>{a.action}</Text>
                <Text style={styles.rowValue}>
                  {a.failures} / {a.total} failed
                </Text>
              </View>
            ))}
        </Section>

        {/* Failure reasons */}
        <Section title="Failure Reasons">
          {Object.entries(insights.failureReasonMap)
            .sort((a, b) => b[1] - a[1])
            .map(([reason, count]) => (
              <View key={reason} style={styles.row}>
                <Text style={styles.rowLabel}>{reason}</Text>
                <Text style={styles.rowValue}>{count}</Text>
              </View>
            ))}
        </Section>

        {/* Sessions */}
        <Section title="Sessions">
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Total Sessions</Text>
            <Text style={styles.rowValue}>{insights.totalSessions}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Broken Sessions</Text>
            <Text style={[styles.rowValue, styles.redText]}>{insights.brokenSessions}</Text>
          </View>
        </Section>

        {/* Data quality */}
        <Section title="Data Quality Issues">
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Poor GPS accuracy (&gt;100m)</Text>
            <Text style={styles.rowValue}>{insights.poorLocationScans}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Missing app version</Text>
            <Text style={styles.rowValue}>{insights.missingVersion}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Operator-partner mismatch</Text>
            <Text style={[styles.rowValue, styles.redText]}>{insights.mismatchedScans}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Dispatches without ownership transfer</Text>
            <Text style={[styles.rowValue, styles.redText]}>{insights.suspiciousOwnership}</Text>
          </View>
        </Section>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    paddingBottom: 32,
  },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 2,
  },
  subheading: {
    fontSize: 13,
    color: "#888",
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  rowLabel: {
    color: "#444",
    fontSize: 13,
  },
  rowValue: {
    fontWeight: "600",
    fontSize: 13,
    color: "#333",
  },
  redText: {
    color: "#c0392b",
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    paddingBottom: 4,
    marginBottom: 4,
  },
  tableHeadText: {
    fontWeight: "bold",
    color: "#555",
    fontSize: 12,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#f5f5f5",
  },
  tableRowHighlight: {
    backgroundColor: "#fff5f5",
  },
  tableCell: {
    flex: 1,
    fontSize: 13,
    color: "#333",
  },
});
