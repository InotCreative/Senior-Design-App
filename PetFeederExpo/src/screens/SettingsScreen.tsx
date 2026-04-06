import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

interface SettingsScreenProps {
  onNavigate: (screen: string) => void;
}

export default function SettingsScreen({ onNavigate }: SettingsScreenProps) {
  const { isDark, themeMode, setThemeMode, colors } = useTheme();

  // Animations
  const contentOpacity = useSharedValue(0);
  const contentY = useSharedValue(20);

  React.useEffect(() => {
    contentOpacity.value = withDelay(200, withTiming(1, { duration: 600 }));
    contentY.value = withDelay(200, withTiming(0, { duration: 600 }));
  }, []);

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: contentY.value }],
  }));

  const handleThemeChange = (mode: 'light' | 'dark' | 'system') => {
    setThemeMode(mode);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <LinearGradient
        colors={[colors.primary, colors.primaryLight]}
        style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => onNavigate('home')}>
            <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={styles.placeholder} />
        </View>
      </LinearGradient>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={contentAnimatedStyle}>
          {/* Appearance Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Appearance
            </Text>
            <View style={[styles.card, { backgroundColor: colors.card }]}>
              {/* Light Mode */}
              <TouchableOpacity
                style={[
                  styles.themeOption,
                  { borderBottomColor: colors.border },
                ]}
                onPress={() => handleThemeChange('light')}>
                <View style={styles.themeOptionLeft}>
                  <View
                    style={[
                      styles.themeIcon,
                      { backgroundColor: `${colors.secondary}20` },
                    ]}>
                    <MaterialIcons
                      name="light-mode"
                      size={24}
                      color={colors.secondary}
                    />
                  </View>
                  <View>
                    <Text style={[styles.themeTitle, { color: colors.text }]}>
                      Light Mode
                    </Text>
                    <Text
                      style={[
                        styles.themeSubtitle,
                        { color: colors.textSecondary },
                      ]}>
                      Bright and clear
                    </Text>
                  </View>
                </View>
                {themeMode === 'light' && (
                  <MaterialIcons
                    name="check-circle"
                    size={24}
                    color={colors.primary}
                  />
                )}
              </TouchableOpacity>

              {/* Dark Mode */}
              <TouchableOpacity
                style={[
                  styles.themeOption,
                  { borderBottomColor: colors.border },
                ]}
                onPress={() => handleThemeChange('dark')}>
                <View style={styles.themeOptionLeft}>
                  <View
                    style={[
                      styles.themeIcon,
                      { backgroundColor: `${colors.primary}20` },
                    ]}>
                    <MaterialIcons
                      name="dark-mode"
                      size={24}
                      color={colors.primary}
                    />
                  </View>
                  <View>
                    <Text style={[styles.themeTitle, { color: colors.text }]}>
                      Dark Mode
                    </Text>
                    <Text
                      style={[
                        styles.themeSubtitle,
                        { color: colors.textSecondary },
                      ]}>
                      Easy on the eyes
                    </Text>
                  </View>
                </View>
                {themeMode === 'dark' && (
                  <MaterialIcons
                    name="check-circle"
                    size={24}
                    color={colors.primary}
                  />
                )}
              </TouchableOpacity>

              {/* System Mode */}
              <TouchableOpacity
                style={styles.themeOption}
                onPress={() => handleThemeChange('system')}>
                <View style={styles.themeOptionLeft}>
                  <View
                    style={[
                      styles.themeIcon,
                      { backgroundColor: `${colors.info}20` },
                    ]}>
                    <MaterialIcons
                      name="phone-android"
                      size={24}
                      color={colors.info}
                    />
                  </View>
                  <View>
                    <Text style={[styles.themeTitle, { color: colors.text }]}>
                      System Default
                    </Text>
                    <Text
                      style={[
                        styles.themeSubtitle,
                        { color: colors.textSecondary },
                      ]}>
                      Match device settings
                    </Text>
                  </View>
                </View>
                {themeMode === 'system' && (
                  <MaterialIcons
                    name="check-circle"
                    size={24}
                    color={colors.primary}
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* App Preferences */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Preferences
            </Text>
            <View style={[styles.card, { backgroundColor: colors.card }]}>
              <View
                style={[
                  styles.settingItem,
                  { borderBottomColor: colors.border },
                ]}>
                <View style={styles.settingLeft}>
                  <View
                    style={[
                      styles.settingIcon,
                      { backgroundColor: `${colors.primary}20` },
                    ]}>
                    <MaterialIcons
                      name="notifications"
                      size={20}
                      color={colors.primary}
                    />
                  </View>
                  <View>
                    <Text style={[styles.settingTitle, { color: colors.text }]}>
                      Push Notifications
                    </Text>
                    <Text
                      style={[
                        styles.settingSubtitle,
                        { color: colors.textSecondary },
                      ]}>
                      Get feeding alerts
                    </Text>
                  </View>
                </View>
                <Switch
                  value={true}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.settingItem}>
                <View style={styles.settingLeft}>
                  <View
                    style={[
                      styles.settingIcon,
                      { backgroundColor: `${colors.secondary}20` },
                    ]}>
                    <MaterialIcons
                      name="language"
                      size={20}
                      color={colors.secondary}
                    />
                  </View>
                  <View>
                    <Text style={[styles.settingTitle, { color: colors.text }]}>
                      Units
                    </Text>
                    <Text
                      style={[
                        styles.settingSubtitle,
                        { color: colors.textSecondary },
                      ]}>
                      Grams (g)
                    </Text>
                  </View>
                </View>
                <MaterialIcons
                  name="chevron-right"
                  size={20}
                  color={colors.textMuted}
                />
              </View>
            </View>
          </View>

          {/* About */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              About
            </Text>
            <View style={[styles.card, { backgroundColor: colors.card }]}>
              <View style={styles.settingItem}>
                <View style={styles.settingLeft}>
                  <View
                    style={[
                      styles.settingIcon,
                      { backgroundColor: colors.surface },
                    ]}>
                    <Text style={styles.appIcon}>🍽️</Text>
                  </View>
                  <View>
                    <Text style={[styles.settingTitle, { color: colors.text }]}>
                      Pet Feeder App
                    </Text>
                    <Text
                      style={[
                        styles.settingSubtitle,
                        { color: colors.textSecondary },
                      ]}>
                      Version 1.0.0
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 32,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  section: {
    paddingVertical: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  themeOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  themeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  themeTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  themeSubtitle: {
    fontSize: 14,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  appIcon: {
    fontSize: 20,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
  },
});