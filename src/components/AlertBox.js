import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function AlertBox({ alerts }) {
  if (!alerts.length) {
    return (
      <View style={styles.card}>
        <Text>No major issues ✅</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Alerts</Text>
      {alerts.map((a, i) => (
        <Text key={i} style={styles.alert}>
          • {a}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  title: {
    fontWeight: "bold",
    marginBottom: 6,
  },
  alert: {
    color: "red",
  },
});