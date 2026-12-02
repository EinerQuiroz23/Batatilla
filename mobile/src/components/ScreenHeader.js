import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ROLE_LABELS } from '../config/constants';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SPACING } from '../theme/colors';

export function ScreenHeader({ title, subtitle }) {
  const { user, signOut } = useAuth();

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Text style={styles.brand}>AGUA BATATILLA</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>
          {subtitle || (user ? `${user.full_name} · ${ROLE_LABELS[user.role]}` : 'Acandí, Chocó')}
        </Text>
      </View>

      {user ? (
        <TouchableOpacity style={styles.logoutBtn} onPress={signOut} activeOpacity={0.75}>
          <Text style={styles.logoutText}>Salir</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    backgroundColor: COLORS.white
  },
  left: {
    flex: 1,
    paddingRight: 10
  },
  brand: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.primary
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 2
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2
  },
  logoutBtn: {
    backgroundColor: COLORS.surfaceMuted,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.gray200
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.gray700
  }
});
