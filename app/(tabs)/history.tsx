import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Search, Filter, Calendar, MapPin, Trash2 } from 'lucide-react-native';
import { useSupabaseClient } from '@/hooks/useSupabaseClient';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { LicensePlateCard } from '@/components/LicensePlateCard';

interface PlateEntry {
  id: string;
  plate_number: string;
  timestamp: string;
  latitude?: number;
  longitude?: number;
  image_url?: string;
  verified: boolean;
}

export default function HistoryScreen() {
  const [entries, setEntries] = useState<PlateEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<PlateEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'alphabetical'>('newest');
  const supabase = useSupabaseClient();

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [])
  );

  useEffect(() => {
    filterAndSortEntries();
  }, [entries, searchQuery, sortOrder]);

  const loadEntries = async () => {
    try {
      const { data, error } = await supabase
        .from('license_plates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setEntries(data || []);
    } catch (error) {
      console.error('Error loading entries:', error);
      Alert.alert('Error', 'Failed to load entries');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filterAndSortEntries = () => {
    let filtered = entries.filter(entry =>
      entry.plate_number.toLowerCase().includes(searchQuery.toLowerCase())
    );

    switch (sortOrder) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        break;
      case 'alphabetical':
        filtered.sort((a, b) => a.plate_number.localeCompare(b.plate_number));
        break;
    }

    setFilteredEntries(filtered);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadEntries();
  };

  const handleDelete = async (id: string) => {
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('license_plates')
                .delete()
                .eq('id', id);

              if (error) throw error;

              setEntries(entries.filter(entry => entry.id !== id));
            } catch (error) {
              console.error('Error deleting entry:', error);
              Alert.alert('Error', 'Failed to delete entry');
            }
          },
        },
      ]
    );
  };

  const handleEntryPress = (entry: PlateEntry) => {
    router.push({
      pathname: '/entry-detail',
      params: {
        id: entry.id,
        plateNumber: entry.plate_number,
        timestamp: entry.timestamp,
        latitude: entry.latitude?.toString() || '',
        longitude: entry.longitude?.toString() || '',
        imageUrl: entry.image_url || '',
      },
    });
  };

  const renderSortButton = (order: typeof sortOrder, label: string) => (
    <TouchableOpacity
      style={[
        styles.sortButton,
        sortOrder === order && styles.sortButtonActive,
      ]}
      onPress={() => setSortOrder(order)}
    >
      <Text
        style={[
          styles.sortButtonText,
          sortOrder === order && styles.sortButtonTextActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingSpinner />
        <Text style={styles.loadingText}>Loading entries...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Scanned Plates</Text>
        <Text style={styles.subtitle}>{entries.length} total entries</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Search size={20} color="#6B7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by plate number..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      <View style={styles.sortContainer}>
        {renderSortButton('newest', 'Newest')}
        {renderSortButton('oldest', 'Oldest')}
        {renderSortButton('alphabetical', 'A-Z')}
      </View>

      <FlatList
        data={filteredEntries}
        renderItem={({ item }) => (
          <LicensePlateCard
            entry={item}
            onPress={() => handleEntryPress(item)}
            onDelete={() => handleDelete(item.id)}
          />
        )}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Search size={48} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No entries found</Text>
            <Text style={styles.emptyText}>
              {searchQuery
                ? 'Try adjusting your search query'
                : 'Start scanning license plates to see them here'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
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
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  searchContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: '#111827',
  },
  sortContainer: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    padding: 16,
    paddingTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  sortButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    marginRight: 8,
    backgroundColor: '#F3F4F6',
  },
  sortButtonActive: {
    backgroundColor: '#2563EB',
  },
  sortButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  sortButtonTextActive: {
    color: '#FFFFFF',
  },
  listContainer: {
    padding: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
});