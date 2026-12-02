import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { COLORS, RADIUS } from '../theme/colors';

export function PrimaryButton({ title, onPress, variant = 'primary', disabled = false, style }) {
  const isSecondary = variant === 'secondary';
  const isDanger = variant === 'danger';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
      style={[
        styles.btn,
        isSecondary && styles.btnSecondary,
        isDanger && styles.btnDanger,
        disabled && styles.btnDisabled,
        style
      ]}
    >
      <Text
        style={[
          styles.text,
          isSecondary && styles.textSecondary,
          isDanger && styles.textDanger
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center'
  },
  btnSecondary: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primary
  },
  btnDanger: {
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: '#FCA5A5'
  },
  btnDisabled: {
    opacity: 0.5
  },
  text: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700'
  },
  textSecondary: {
    color: COLORS.primary
  },
  textDanger: {
    color: COLORS.danger
  }
});
