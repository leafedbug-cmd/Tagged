import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Save, X, MapPin, Calendar } from 'lucide-react-native';
import { useSupabaseClient } from '@/hooks/useSupabaseClient';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import uuid from 'react-native-uuid';

export default function ConfirmationScreen() {
  const params = useLocalSearchParams();
  const { imageUri, recognizedText, latitude, longitude } = params;
  
  const [plateNumber, setPlateNumber] = useState<string>(
    Array.isArray(recognizedText) ? recognizedText[0] : recognizedText || ''
  );
  const [saving, setSaving] = useState<boolean>(false);
  const supabase = useSupabaseClient();

  const handleSave = async () => {
    if (!plateNumber.trim()) {
      Alert.alert('Error', 'Please enter a license plate number');
      return;
    }

    setSaving(true);
    try {
      const entryId = uuid.v4() as string;
      const timestamp = new Date().toISOString();

      // Upload image if available
      let imageUrl = null;
      if (imageUri && typeof imageUri === 'string') {
        try {
          // Create form data for image upload
          const formData = new FormData();
          formData.append('file', {
            uri: imageUri,
            type: 'image/jpeg',
            name: `plate_${entryId}.jpg`,
          } as any);

          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('license-plates')
            .upload(`plates/${entryId}.jpg`, formData, {
              contentType: 'image/jpeg',
            });

          if (uploadError) throw uploadError;

          const { data: urlData } = supabase.storage
            .from('license-plates')
            .getPublicUrl(uploadData.path);

          imageUrl = urlData.publicUrl;
        } catch (error) {
          console.log('Image upload failed:', error);
          // Continue without image
        }
      }

      // Save entry to database
      const entryData = {
        id: entryId,
        plate_number: plateNumber.trim().toUpperCase(),
        timestamp,
        latitude: latitude && typeof latitude === 'string' ? parseFloat(latitude) : null,
        longitude: longitude && typeof longitude === 'string' ? parseFloat(longitude) : null,
        image_url: imageUrl,
        verified: true,
        created_at: timestamp,
      };

      const { error } = await supabase
        .from('license_plates')
        .insert([entryData]);

      if (error) throw error;

      Alert.alert(
        'Success',
        'License plate saved successfully!',
        [
          {
            text: 'View History',
            onPress: () => router.replace('/(tabs)/history'),
          },
          {
            text: 'Scan Another',
            onPress: () => router.replace('/(tabs)/'),
          },
        ]
      );
    } catch (error) {
      console.error('Error saving entry:', error);
      Alert.alert('Error', 'Failed to save license plate. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Discard Scan',
      'Are you sure you want to discard this scan?',
      [
        { text: 'Keep Editing', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => router.back(),
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleCancel}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.title}>Confirm Details</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.content}>
        {imageUri && typeof imageUri === 'string' && (
          <View style={styles.imageContainer}>
            <Image source={{ uri: imageUri }} style={styles.image} />
          </View>
        )}

        <View style={styles.formContainer}>
          <Text style={styles.label}>License Plate Number</Text>
          <TextInput
            style={styles.textInput}
            value={plateNumber}
            onChangeText={setPlateNumber}
            placeholder="Enter license plate number"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={10}
          />
          <Text style={styles.hint}>
            Please verify and correct if needed
          </Text>
        </View>

        <View style={styles.metadataContainer}>
          <View style={styles.metadataItem}>
            <Calendar size={20} color="#6B7280" />
            <Text style={styles.metadataText}>
              {new Date().toLocaleString()}
            </Text>
          </View>

          {latitude && longitude && (
            <View style={styles.metadataItem}>
              <MapPin size={20} color="#6B7280" />
              <Text style={styles.metadataText}>
                {parseFloat(latitude as string).toFixed(6)}, {parseFloat(longitude as string).toFixed(6)}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancel}
            disabled={saving}
          >
            <X size={20} color="#6B7280" />
            <Text style={styles.cancelButtonText}>Discard</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <LoadingSpinner color="#FFFFFF" size="small" />
            ) : (
              <Save size={20} color="#FFFFFF" />
            )}
            <Text style={styles.saveButtonText}>
              {saving ? 'Saving...' : 'Save Entry'}
            </Text>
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
  placeholder: {
    width: 40,
  },
  content: {
    padding: 20,
  },
  imageContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  formContainer: {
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
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
    textAlign: 'center',
    backgroundColor: '#F9FAFB',
  },
  hint: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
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
    marginBottom: 12,
  },
  metadataText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 12,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 8,
    flex: 0.45,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginLeft: 8,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 8,
    flex: 0.5,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  saveButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
});