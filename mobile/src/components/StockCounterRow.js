import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, RADIUS } from '../theme/colors';

export function StockCounterRow({ label, sublabel, value, onChange, max = 9999 }) {
  const decrement = (step) => onChange(Math.max(0, value - step));
  const increment = (step) => onChange(Math.min(max, value + step));

  return (
    <View style={styles.row}>
      <View style={styles.info}>
        <Text style={styles.label}>{label}</Text>
        {sublabel ? <Text style={styles.sublabel}>{sublabel}</Text> : null}
      </View>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.stepBtn} onPress={() => decrement(5)}>
          <Text style={styles.stepText}>-5</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.stepBtn} onPress={() => decrement(1)}>
          <Text style={styles.stepText}>-</Text>
        </TouchableOpacity>

        <View style={styles.valueBox}>
          <Text style={styles.valueText}>{value}</Text>
        </View>

        <TouchableOpacity style={[styles.stepBtn, styles.stepBtnAdd]} onPress={() => increment(1)}>
          <Text style={[styles.stepText, styles.stepTextAdd]}>+</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.stepBtn, styles.stepBtnAdd]} onPress={() => increment(5)}>
          <Text style={[styles.stepText, styles.stepTextAdd]}>+5</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 10
  },
  info: {
    flex: 1,
    paddingRight: 8
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary
  },
  sublabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5
  },
  stepBtn: {
    width: 34,
    height: 36,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.gray200
  },
  stepBtnAdd: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primaryBorder
  },
  stepText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.gray700
  },
  stepTextAdd: {
    color: COLORS.primary
  },
  valueBox: {
    minWidth: 40,
    alignItems: 'center',
    justifyContent: 'center'
  },
  valueText: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary
  }
});
