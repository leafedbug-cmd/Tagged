import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Share,
  Copy,
  ExternalLink,
} from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';

export default function EntryDetailScreen() {
  const params = useLocalSearchParams();
  const { id, plateNumber, timestamp, latitude, longitude, imageUrl } = params;

  const handleCopyPlateNumber = async () => {
    await Clipboard.setStringAsync(plateNumber as string);
    Alert.alert('Copied', 'License plate number copied to clipboard');
  };

  const handleCopyCoordinates = async () => {
    if (latitude && longitude) {
      const coordinates = `${latitude}, ${longitude}`;
      await Clipboard.setStringAsync(coordinates);
      Alert.alert('Copied', 'Coordinates copied to clipboard');
    }
  };

  const handleOpenMap = () => {
    if (latitude && longitude) {
      const url = `https://maps.google.com/?q=${latitude},${longitude}`;
      Alert.alert(
        'Open in Maps',
        'This will open the location in your default maps app.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Open',
            onPress: () => {
              // In a real app, you would use Linking.openURL(url)
              console.log('Opening maps with:', url);
            },
          },
        ]
      );
    }
  };

  const handleShare = () => {
    const shareText = `License Plate: ${plateNumber}\nScanned: ${new Date(
      timestamp as string
    ).toLocaleString()}${
      latitude && longitude ? `\nLocation: ${latitude}, ${longitude}` : ''
    }`;

    Alert.alert(
      'Share Entry',
      'This would share the license plate information.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Share',
          onPress: () => console.log('Sharing:', shareText),
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  };

  const { date, time } = formatDate(timestamp as string);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={router.back}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.title}>Entry Details</Text>
        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
          <Share size={24} color="#111827" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.plateContainer}>
          <Text style={styles.plateLabel}>License Plate</Text>
          <View style={styles.plateDisplay}>
            <Text style={styles.plateNumber}>{plateNumber}</Text>
            <TouchableOpacity
              style={styles.copyButton}
              onPress={handleCopyPlateNumber}
            >
              <Copy size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </View>

        {imageUrl && typeof imageUrl === 'string' && (
          <View style={styles.imageContainer}>
            <Text style={styles.sectionTitle}>Captured Image</Text>
            <Image source={{ uri: imageUrl }} style={styles.image} />
          </View>
        )}

        <View style={styles.metadataContainer}>
          <Text style={styles.sectionTitle}>Scan Information</Text>

          <View style={styles.metadataItem}>
            <View style={styles.metadataIcon}>
              <Calendar size={20} color="#2563EB" />
            </View>
            <View style={styles.metadataContent}>
              <Text style={styles.metadataLabel}>Date & Time</Text>
              <Text style={styles.metadataValue}>
                {date} at {time}
              </Text>
            </View>
          </View>

          {latitude && longitude && (
            <View style={styles.metadataItem}>
              <View style={styles.metadataIcon}>
                <MapPin size={20} color="#2563EB" />
              </View>
              <View style={styles.metadataContent}>
                <Text style={styles.metadataLabel}>Location</Text>
                <Text style={styles.metadataValue}>
                  {parseFloat(latitude as string).toFixed(6)},{' '}
                  {parseFloat(longitude as string).toFixed(6)}
                </Text>
              </View>
              <View style={styles.metadataActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={handleCopyCoordinates}
                >
                  <Copy size={16} color="#6B7280" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={handleOpenMap}
                >
                  <ExternalLink size={16} color="#6B7280" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionCard} onPress={handleShare}>
            <Share size={24} color="#2563EB" />
            <Text style={styles.actionText}>Share Entry</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={handleCopyPlateNumber}>
            <Copy size={24} color="#059669" />
            <Text style={styles.actionText}>Copy Plate</Text>
          </TouchableOpacity>
        </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  shareButton: {
    padding: 8,
  },
  content: {
    padding: 20,
  },
  plateContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  plateLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    textAlign: 'center',
  },
  plateDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  plateNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
    letterSpacing: 4,
    fontFamily: 'monospace',
  },
  copyButton: {
    marginLeft: 16,
    padding: 8,
  },
  imageContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  metadataContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  metadataIcon: {
    marginRight: 16,
  },
  metadataContent: {
    flex: 1,
  },
  metadataLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 2,
  },
  metadataValue: {
    fontSize: 16,
    color: '#111827',
  },
  metadataActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    flex: 0.48,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginTop: 8,
  },
});