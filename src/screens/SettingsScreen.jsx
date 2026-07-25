/**
 * Screen 4 — Settings
 *
 * Profile section, dark mode toggle, app info, logout, and footer.
 * Footer: "Built for Digital Heroes Training Task"
 */

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
  Alert,
  Linking,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppStore } from '../store/appStore';
import { useOrderStore } from '../store/orderStore';
import { useTheme } from '../hooks/useTheme';
import { Card } from '../components/Card';
import { clearAllData } from '../services/storageService';

export function SettingsScreen() {
  const { colors, isDarkMode } = useTheme();
  const toggleDarkMode = useAppStore((state) => state.toggleDarkMode);
  const clearStore = useOrderStore((state) => state.clearStore);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout? All local data will be cleared.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            clearStore();
            Alert.alert('Logged Out', 'All local data has been cleared.');
          },
        },
      ],
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Section */}
      <Card style={styles.profileCard}>
        <View
          style={[styles.avatar, { backgroundColor: colors.primaryLight }]}
        >
          <MaterialCommunityIcons
            name="account"
            size={40}
            color={colors.primary}
          />
        </View>
        <Text style={[styles.profileName, { color: colors.text }]}>
          John Doe
        </Text>
        <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>
          john.doe@example.com
        </Text>
      </Card>

      {/* Preferences */}
      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
        PREFERENCES
      </Text>
      <Card style={styles.settingsGroup}>
        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <MaterialCommunityIcons
              name="weather-night"
              size={22}
              color={colors.primary}
            />
            <Text style={[styles.settingText, { color: colors.text }]}>
              Dark Mode
            </Text>
          </View>
          <Switch
            value={isDarkMode}
            onValueChange={toggleDarkMode}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </Card>

      {/* App Info */}
      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
        ABOUT
      </Text>
      <Card style={styles.settingsGroup}>
        <View style={[styles.settingRow, styles.settingRowBorder, { borderBottomColor: colors.divider }]}>
          <View style={styles.settingLeft}>
            <MaterialCommunityIcons
              name="information-outline"
              size={22}
              color={colors.primary}
            />
            <Text style={[styles.settingText, { color: colors.text }]}>
              App Version
            </Text>
          </View>
          <Text style={[styles.settingValue, { color: colors.textSecondary }]}>
            1.0.0
          </Text>
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <MaterialCommunityIcons
              name="shield-check-outline"
              size={22}
              color={colors.primary}
            />
            <Text style={[styles.settingText, { color: colors.text }]}>
              About
            </Text>
          </View>
          <Text
            style={[
              styles.settingValue,
              { color: colors.textSecondary, flex: 1, textAlign: 'right' },
            ]}
            numberOfLines={2}
          >
            Offline-first order management application
          </Text>
        </View>
      </Card>

      {/* Logout */}
      <TouchableOpacity
        style={[styles.logoutButton, { borderColor: colors.error }]}
        activeOpacity={0.7}
        onPress={handleLogout}
      >
        <MaterialCommunityIcons
          name="logout"
          size={20}
          color={colors.error}
        />
        <Text style={[styles.logoutText, { color: colors.error }]}>
          Logout
        </Text>
      </TouchableOpacity>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textTertiary }]}>
          Built for{' '}
        </Text>
        <TouchableOpacity
          onPress={() =>
            Linking.openURL('https://digitalheroesco.com')
          }
        >
          <Text
            style={[styles.footerLink, { color: colors.primary }]}
          >
            Digital Heroes Training Task
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: 24,
    marginBottom: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 8,
    paddingLeft: 4,
  },
  settingsGroup: {
    marginBottom: 24,
    padding: 0,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingRowBorder: {
    borderBottomWidth: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingText: {
    fontSize: 16,
  },
  settingValue: {
    fontSize: 14,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 8,
    marginBottom: 32,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingVertical: 16,
  },
  footerText: {
    fontSize: 13,
  },
  footerLink: {
    fontSize: 13,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
