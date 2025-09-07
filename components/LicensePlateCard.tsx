import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Calendar, MapPin, Trash2 } from 'lucide-react-native';

interface PlateEntry {
  id: string;
  plate_number: string;
  timestamp: string;
  latitude?: number;
  longitude?: number;
  image_url?: string;
  verified: boolean;
}

interface LicensePlateCardProps {
  entry: PlateEntry;
  onPress: () => void;
  onDelete: () => void;
}

export const LicensePlateCard: React.FC<LicensePlateCardProps> = ({
  entry,
  onPress,
  onDelete,
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today at ' + date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } else if (diffDays === 1) {
      return 'Yesterday at ' + date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.plateContainer}>
            <Text style={styles.plateNumber}>{entry.plate_number}</Text>
            {entry.verified && <View style={styles.verifiedBadge} />}
          </View>
          
          <TouchableOpacity 
            style={styles.deleteButton} 
            onPress={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <Trash2 size={18} color="#DC2626" />
          </TouchableOpacity>
        </View>

        <View style={styles.metadata}>
          <View style={styles.metadataItem}>
            <Calendar size={14} color="#6B7280" />
            <Text style={styles.metadataText}>
              {formatDate(entry.timestamp)}
            </Text>
          </View>

          {entry.latitude && entry.longitude && (
            <View style={styles.metadataItem}>
              <MapPin size={14} color="#6B7280" />
              <Text style={styles.metadataText}>
                {entry.latitude.toFixed(4)}, {entry.longitude.toFixed(4)}
              </Text>
            </View>
          )}
        </View>

        {entry.image_url && (
          <View style={styles.imagePreview}>
            <Image source={{ uri: entry.image_url }} style={styles.image} />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  plateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  plateNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  verifiedBadge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#059669',
    marginLeft: 8,
  },
  deleteButton: {
    padding: 8,
  },
  metadata: {
    flexDirection: 'column',
    gap: 8,
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metadataText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 6,
  },
  imagePreview: {
    marginTop: 12,
    borderRadius: 8,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 100,
    backgroundColor: '#F3F4F6',
  },
});