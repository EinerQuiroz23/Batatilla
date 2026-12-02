import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../theme/colors';

export function StatCard({ label, value, hint, highlight = false }) {
  return (
    <View style={[styles.card, highlight && styles.cardHighlight]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, highlight && styles.valueHighlight]}>{value}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    minWidth: 140
  },
  cardHighlight: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primaryBorder
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary
  },
  value: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 4
  },
  valueHighlight: {
    color: COLORS.primary
  },
  hint: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 4
  }
});
