import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppDispatch, RootState } from '../store';
import { addProduct, setUploading, setUploadProgress } from '../store/productSlice';
import { productService } from '../services/productService';
import Button from '../components/Button';
import Input from '../components/Input';
import LoadingSpinner from '../components/LoadingSpinner';

const ProductUploadScreen: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    image: null as string | null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation();
  const { products, loading, isUploading, uploadProgress, error } = useSelector(
    (state: RootState) => state.products
  );

  const MAX_PRODUCTS = 5;
  const isLimitReached = products.length >= MAX_PRODUCTS;

  useEffect(() => {
    if (isLimitReached) {
      Alert.alert(
        'Product Limit Reached',
        `You have reached the maximum limit of ${MAX_PRODUCTS} products. Please delete a product before adding a new one.`,
        [{ text: 'OK' }]
      );
    }
  }, [isLimitReached]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Product name is required';
    } else if (formData.name.length < 2) {
      newErrors.name = 'Product name must be at least 2 characters';
    }

    if (!formData.price.trim()) {
      newErrors.price = 'Price is required';
    } else {
      const price = parseFloat(formData.price);
      if (isNaN(price) || price <= 0) {
        newErrors.price = 'Please enter a valid price';
      }
    }

    if (!formData.image) {
      newErrors.image = 'Product image is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const requestImagePermission = async (): Promise<boolean> => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'We need access to your photo library to upload product images.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestImagePermission();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: false,
    });

    if (!result.canceled && result.assets[0]) {
      const imageUri = result.assets[0].uri;
      setFormData(prev => ({ ...prev, image: imageUri }));
      setImagePreview(imageUri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'We need access to your camera to take product photos.',
        [{ text: 'OK' }]
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: false,
    });

    if (!result.canceled && result.assets[0]) {
      const imageUri = result.assets[0].uri;
      setFormData(prev => ({ ...prev, image: imageUri }));
      setImagePreview(imageUri);
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      'Select Image',
      'Choose how you want to add a product image',
      [
        { text: 'Camera', onPress: takePhoto },
        { text: 'Photo Library', onPress: pickImage },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleSubmit = async () => {
    if (isLimitReached) {
      Alert.alert('Limit Reached', 'You have reached the maximum number of products.');
      return;
    }

    if (!validateForm()) return;

    try {
      await dispatch(addProduct(formData)).unwrap();
      
      // Reset form
      setFormData({ name: '', price: '', image: null });
      setImagePreview(null);
      setErrors({});
      
      Alert.alert('Success', 'Product added successfully!', [
        {
          text: 'OK',
          onPress: () => {
            // Navigate to Products tab (home screen)
            navigation.navigate('Products' as never);
          }
        }
      ]);
    } catch (error) {
      Alert.alert('Error', error as string);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', price: '', image: null });
    setImagePreview(null);
    setErrors({});
  };

  if (loading && !isUploading) {
    return <LoadingSpinner text="Loading..." overlay />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <LinearGradient
          colors={['#020617', '#020617']}
          style={styles.background}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
          <View style={styles.headerRow}>
            <View style={styles.headerTextGroup}>
              <Text style={styles.title}>New product</Text>
              <Text style={styles.subtitle}>
                Craft a clean card with a clear photo and price.
              </Text>
            </View>
            <View style={styles.counterPill}>
              <Ionicons name="cube-outline" size={18} color="#38bdf8" />
              <Text style={styles.counterText}>
                {products.length}/{MAX_PRODUCTS}
              </Text>
            </View>
          </View>

          <View style={styles.surface}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionTitleRow}>
                <View style={styles.sectionDot} />
                <Text style={styles.sectionTitle}>Product image</Text>
              </View>
              <Text style={styles.sectionHint}>Square ratio works best</Text>
            </View>

            {imagePreview ? (
              <View style={styles.imagePreviewContainer}>
                <Image source={{ uri: imagePreview }} style={styles.imagePreview} />
                <View style={styles.imageActionsRow}>
                  <TouchableOpacity
                    style={styles.secondaryChip}
                    onPress={showImageOptions}
                  >
                    <Ionicons name="camera-outline" size={16} color="#e5e7eb" />
                    <Text style={styles.secondaryChipText}>Change image</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.ghostChip}
                    onPress={resetForm}
                  >
                    <Ionicons name="trash-outline" size={16} color="#9ca3af" />
                    <Text style={styles.ghostChipText}>Clear</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.imageDrop}
                onPress={showImageOptions}
              >
                <View style={styles.imageIconBadge}>
                  <Ionicons name="camera-outline" size={22} color="#0f172a" />
                </View>
                <Text style={styles.imageDropTitle}>Add a product photo</Text>
                <Text style={styles.imageDropSubtitle}>
                  Use your camera or pick from your library.
                </Text>
              </TouchableOpacity>
            )}

            {errors.image && (
              <Text style={styles.inlineError}>{errors.image}</Text>
            )}
          </View>

          <View style={styles.surface}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionTitleRow}>
                <View style={styles.sectionDot} />
                <Text style={styles.sectionTitle}>Details</Text>
              </View>
              <Text style={styles.sectionHint}>Name and price shown to buyers</Text>
            </View>

            <Input
              label="Product name"
              value={formData.name}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
              placeholder="e.g. Minimal desk lamp"
              leftIcon="cube"
              error={errors.name}
            />

            <Input
              label="Price"
              value={formData.price}
              onChangeText={(text) => setFormData(prev => ({ ...prev, price: text }))}
              placeholder="0.00"
              keyboardType="numeric"
              leftIcon="cash"
              error={errors.price}
            />

            {isUploading && (
              <View style={styles.progressContainer}>
                <View style={styles.progressHeaderRow}>
                  <Text style={styles.progressLabel}>Uploading image</Text>
                  <Text style={styles.progressValue}>{Math.round(uploadProgress)}%</Text>
                </View>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${uploadProgress}%` },
                    ]}
                  />
                </View>
              </View>
            )}

            {error && (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={16} color="#f97373" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <View style={styles.actionsRow}>
              <Button
                title="Publish product"
                onPress={handleSubmit}
                loading={loading}
                disabled={isLimitReached}
                variant="secondary"
                style={[styles.primaryAction, styles.publishButton]}
              />
              <Button
                title="Clear form"
                onPress={resetForm}
                variant="outline"
                size="small"
                style={[styles.secondaryAction, styles.clearButton]}
              />
            </View>

            {isLimitReached && (
              <View style={styles.limitWarning}>
                <Ionicons name="warning-outline" size={18} color="#fbbf24" />
                <Text style={styles.limitWarningText}>
                  You’ve reached the limit of {MAX_PRODUCTS} products. Remove one to add more.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </LinearGradient>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#020617',
  },
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  background: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  headerTextGroup: {
    flex: 1,
    paddingRight: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#e5e7eb',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#9ca3af',
  },
  counterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.6)',
  },
  counterText: {
    marginLeft: 6,
    fontSize: 13,
    color: '#e5e7eb',
    fontWeight: '500',
  },
  surface: {
    backgroundColor: '#020617',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.45)',
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#38bdf8',
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#e5e7eb',
  },
  sectionHint: {
    fontSize: 12,
    color: '#9ca3af',
  },
  imageDrop: {
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.6)',
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#020617',
  },
  imageIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  imageDropTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#e5e7eb',
  },
  imageDropSubtitle: {
    fontSize: 13,
    color: '#9ca3af',
    marginTop: 4,
    textAlign: 'center',
  },
  imagePreviewContainer: {
    alignItems: 'center',
  },
  imagePreview: {
    width: 200,
    height: 200,
    borderRadius: 16,
    marginBottom: 16,
  },
  imageActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  secondaryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.7)',
    marginRight: 8,
  },
  secondaryChipText: {
    color: '#e5e7eb',
    fontSize: 13,
    fontWeight: '500',
    marginLeft: 6,
  },
  ghostChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  ghostChipText: {
    color: '#9ca3af',
    fontSize: 13,
    marginLeft: 4,
  },
  progressContainer: {
    marginTop: 16,
    marginBottom: 8,
  },
  progressHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 12,
    color: '#9ca3af',
  },
  progressValue: {
    fontSize: 12,
    color: '#e5e7eb',
    fontWeight: '500',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#020617',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#38bdf8',
    borderRadius: 2,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#451a1a',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  errorText: {
    color: '#fecaca',
    fontSize: 13,
    marginLeft: 8,
    flex: 1,
  },
  inlineError: {
    marginTop: 8,
    fontSize: 12,
    color: '#fecaca',
  },
  actionsRow: {
    marginTop: 20,
  },
  primaryAction: {
    marginBottom: 10,
  },
  secondaryAction: {
    alignSelf: 'flex-start',
  },
  publishButton: {
    backgroundColor: '#22c55e',
    borderWidth: 1,
    borderColor: '#16a34a',
  },
  clearButton: {
    borderColor: '#4b5563',
  },
  limitWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#451a03',
    padding: 10,
    borderRadius: 10,
    marginTop: 16,
  },
  limitWarningText: {
    color: '#fbbf24',
    fontSize: 13,
    marginLeft: 8,
    flex: 1,
  },
});

export default ProductUploadScreen;
