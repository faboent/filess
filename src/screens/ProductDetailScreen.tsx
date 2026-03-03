import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Modal,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useRoute, useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppDispatch, RootState } from '../store';
import { updateProduct, deleteProduct } from '../store/productSlice';
import { Product, ProductFormData } from '../types';
import Button from '../components/Button';
import Input from '../components/Input';
import LoadingSpinner from '../components/LoadingSpinner';

const ProductDetailScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  
  const { product, mode = 'view' } = route.params as { 
    product: Product; 
    mode: 'view' | 'edit' 
  };
  
  const { loading } = useSelector((state: RootState) => state.products);
  
  const [isEditMode, setIsEditMode] = useState(mode === 'edit');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [formData, setFormData] = useState<ProductFormData>({
    name: product.name,
    price: product.price.toString(),
    image: product.image,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(price);
  };

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      await dispatch(updateProduct({
        id: product.id,
        productData: formData,
      })).unwrap();
      
      setIsEditMode(false);
      Alert.alert('Success', 'Product updated successfully!');
    } catch (error) {
      Alert.alert('Error', error as string);
    }
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteProduct(product.id)).unwrap();
      setShowDeleteModal(false);
      navigation.goBack();
      Alert.alert('Success', 'Product deleted successfully!');
    } catch (error) {
      Alert.alert('Error', error as string);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: product.name,
      price: product.price.toString(),
      image: product.image,
    });
    setErrors({});
    setIsEditMode(false);
  };

  if (loading) {
    return <LoadingSpinner text="Loading..." overlay />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header Image */}
          <View style={styles.imageContainer}>
            <Image source={{ uri: product.image }} style={styles.productImage} />
            <LinearGradient
              colors={['rgba(15,23,42,0.1)', 'rgba(15,23,42,0.95)']}
              style={styles.imageGradient}
            />

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => navigation.goBack()}
              >
                <Ionicons name="arrow-back" size={22} color="#e5e7eb" />
              </TouchableOpacity>

              <View style={styles.rightActions}>
                {!isEditMode && (
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => setIsEditMode(true)}
                  >
                    <Ionicons name="pencil" size={20} color="#e5e7eb" />
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => setShowDeleteModal(true)}
                >
                  <Ionicons name="trash" size={20} color="#f97373" />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Content */}
          <View style={styles.content}>
            {isEditMode ? (
              <View style={styles.editForm}>
                <Text style={styles.sectionTitle}>Edit product</Text>

                <Input
                  label="Product name"
                  value={formData.name}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
                  placeholder="Enter product name"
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

                <View style={styles.editButtons}>
                  <Button
                    title="Save changes"
                    onPress={handleSave}
                    loading={loading}
                    style={styles.saveButton}
                  />
                  <Button
                    title="Cancel"
                    onPress={handleCancel}
                    variant="outline"
                    style={styles.cancelButton}
                  />
                </View>
              </View>
            ) : (
              <View style={styles.viewContent}>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productPrice}>{formatPrice(product.price)}</Text>

                <View style={styles.detailsSection}>
                  <Text style={styles.sectionTitle}>Product details</Text>

                  <View style={styles.detailRow}>
                    <Ionicons name="calendar-outline" size={18} color="#9ca3af" />
                    <Text style={styles.detailLabel}>Created</Text>
                    <Text style={styles.detailValue}>
                      {formatDate(product.createdAt)}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Ionicons name="time-outline" size={18} color="#9ca3af" />
                    <Text style={styles.detailLabel}>Last updated</Text>
                    <Text style={styles.detailValue}>
                      {formatDate(product.updatedAt)}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Ionicons name="pricetag-outline" size={18} color="#9ca3af" />
                    <Text style={styles.detailLabel}>Product ID</Text>
                    <Text style={styles.detailValue}>{product.id}</Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Delete Confirmation Modal */}
        <Modal
          visible={showDeleteModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDeleteModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View style={styles.modalIconBadge}>
                  <Ionicons name="warning-outline" size={24} color="#f97373" />
                </View>
                <Text style={styles.modalTitle}>Delete product</Text>
                <Text style={styles.modalMessage}>
                  Are you sure you want to delete "{product.name}"? This can’t be undone.
                </Text>
              </View>

              <View style={styles.modalButtons}>
                <Button
                  title="Cancel"
                  onPress={() => setShowDeleteModal(false)}
                  variant="outline"
                  style={styles.modalButton}
                />
                <Button
                  title="Delete"
                  onPress={handleDelete}
                  variant="danger"
                  style={styles.modalButton}
                />
              </View>
            </View>
          </View>
        </Modal>
      </View>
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
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    height: 300,
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  imageGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  actionButtons: {
    position: 'absolute',
    top: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  rightActions: {
    flexDirection: 'row',
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  content: {
    flex: 1,
    backgroundColor: '#020617',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
  },
  viewContent: {
    flex: 1,
    paddingBottom: 20,
  },
  productName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#e5e7eb',
    marginBottom: 8,
  },
  productPrice: {
    fontSize: 24,
    fontWeight: '700',
    color: '#38bdf8',
    marginBottom: 24,
  },
  detailsSection: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e5e7eb',
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#111827',
  },
  detailLabel: {
    fontSize: 13,
    color: '#9ca3af',
    marginLeft: 12,
    marginRight: 8,
    minWidth: 96,
  },
  detailValue: {
    fontSize: 14,
    color: '#e5e7eb',
    flex: 1,
  },
  editForm: {
    flex: 1,
  },
  editButtons: {
    marginTop: 24,
  },
  saveButton: {
    marginBottom: 12,
  },
  cancelButton: {
    marginBottom: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#020617',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.6)',
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#451a1a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#e5e7eb',
    marginTop: 16,
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    marginHorizontal: 8,
  },
});

export default ProductDetailScreen;
