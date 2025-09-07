import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import {
  User,
  Database,
  MapPin,
  Camera,
  Trash2,
  Download,
  Info,
  ChevronRight,
} from 'lucide-react-native';
import { useSupabaseClient } from '@/hooks/useSupabaseClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
  const [locationEnabled, setLocationEnabled] = useState<boolean>(true);
  const [autoSave, setAutoSave] = useState<boolean>(true);
  const [flashEnabled, setFlashEnabled] = useState<boolean>(false);
  const [totalEntries, setTotalEntries] = useState<number>(0);
  const supabase = useSupabaseClient();

  useEffect(() => {
    loadSettings();
    loadStats();
  }, []);

  const loadSettings = async () => {
    try {
      const location = await AsyncStorage.getItem('locationEnabled');
      const autoSaveSettings = await AsyncStorage.getItem('autoSave');
      const flash = await AsyncStorage.getItem('flashEnabled');

      if (location !== null) setLocationEnabled(JSON.parse(location));
      if (autoSaveSettings !== null) setAutoSave(JSON.parse(autoSaveSettings));
      if (flash !== null) setFlashEnabled(JSON.parse(flash));
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const loadStats = async () => {
    try {
      const { count, error } = await supabase
        .from('license_plates')
        .select('*', { count: 'exact', head: true });

      if (error) throw error;
      setTotalEntries(count || 0);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const saveSetting = async (key: string, value: boolean) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error saving setting:', error);
    }
  };

  const handleLocationToggle = (value: boolean) => {
    setLocationEnabled(value);
    saveSetting('locationEnabled', value);
  };

  const handleAutoSaveToggle = (value: boolean) => {
    setAutoSave(value);
    saveSetting('autoSave', value);
  };

  const handleFlashToggle = (value: boolean) => {
    setFlashEnabled(value);
    saveSetting('flashEnabled', value);
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all scanned license plates. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('license_plates')
                .delete()
                .neq('id', '00000000-0000-0000-0000-000000000000');

              if (error) throw error;

              setTotalEntries(0);
              Alert.alert('Success', 'All data has been cleared');
            } catch (error) {
              console.error('Error clearing data:', error);
              Alert.alert('Error', 'Failed to clear data');
            }
          },
        },
      ]
    );
  };

  const handleExportData = () => {
    Alert.alert(
      'Export Data',
      'This feature will export all your license plate data to a CSV file.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: () => {
            // Implementation would go here
            Alert.alert('Coming Soon', 'Export functionality will be available in a future update');
          },
        },
      ]
    );
  };

  const SettingItem = ({
    icon,
    title,
    subtitle,
    rightComponent,
    onPress,
  }: {
    icon: React.ReactNode;
    title: string;
    subtitle?: string;
    rightComponent?: React.ReactNode;
    onPress?: () => void;
  }) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
      <View style={styles.settingLeft}>
        <View style={styles.settingIcon}>{icon}</View>
        <View>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      <View style={styles.settingRight}>
        {rightComponent}
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Scanning Preferences</Text>
        
        <SettingItem
          icon={<MapPin size={20} color="#2563EB" />}
          title="Location Services"
          subtitle="Save GPS coordinates with scans"
          rightComponent={
            <Switch
              value={locationEnabled}
              onValueChange={handleLocationToggle}
              trackColor={{ false: '#E5E7EB', true: '#93C5FD' }}
              thumbColor={locationEnabled ? '#2563EB' : '#6B7280'}
            />
          }
        />

        <SettingItem
          icon={<Database size={20} color="#2563EB" />}
          title="Auto-Save"
          subtitle="Automatically save scanned plates"
          rightComponent={
            <Switch
              value={autoSave}
              onValueChange={handleAutoSaveToggle}
              trackColor={{ false: '#E5E7EB', true: '#93C5FD' }}
              thumbColor={autoSave ? '#2563EB' : '#6B7280'}
            />
          }
        />

        <SettingItem
          icon={<Camera size={20} color="#2563EB" />}
          title="Default Flash"
          subtitle="Enable flash by default"
          rightComponent={
            <Switch
              value={flashEnabled}
              onValueChange={handleFlashToggle}
              trackColor={{ false: '#E5E7EB', true: '#93C5FD' }}
              thumbColor={flashEnabled ? '#2563EB' : '#6B7280'}
            />
          }
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Management</Text>
        
        <SettingItem
          icon={<Database size={20} color="#059669" />}
          title="Total Entries"
          subtitle={`${totalEntries} license plates scanned`}
          rightComponent={<ChevronRight size={16} color="#9CA3AF" />}
          onPress={loadStats}
        />

        <SettingItem
          icon={<Download size={20} color="#059669" />}
          title="Export Data"
          subtitle="Download your data as CSV"
          rightComponent={<ChevronRight size={16} color="#9CA3AF" />}
          onPress={handleExportData}
        />

        <SettingItem
          icon={<Trash2 size={20} color="#DC2626" />}
          title="Clear All Data"
          subtitle="Permanently delete all entries"
          rightComponent={<ChevronRight size={16} color="#9CA3AF" />}
          onPress={handleClearData}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        
        <SettingItem
          icon={<Info size={20} color="#6B7280" />}
          title="App Version"
          subtitle="1.0.0"
        />

        <SettingItem
          icon={<User size={20} color="#6B7280" />}
          title="Privacy Policy"
          rightComponent={<ChevronRight size={16} color="#9CA3AF" />}
          onPress={() => {
            Alert.alert('Privacy Policy', 'Your privacy policy content would go here.');
          }}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          License Plate Scanner & Logger v1.0.0
        </Text>
        <Text style={styles.footerSubtext}>
          Built with ❤️ for efficient vehicle tracking
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#F9FAFB',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  settingRight: {
    alignItems: 'center',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  footerText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#9CA3AF',
  },
});