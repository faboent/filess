import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppDispatch, RootState } from '../store';
import { fetchProducts, deleteProduct, clearError } from '../store/productSlice';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const ProductListScreen: React.FC = ({ navigation }: any) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [refreshing, setRefreshing] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const { products, loading, error } = useSelector((state: RootState) => state.products);

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchProducts());
    }, [dispatch])
  );

  useEffect(() => {
    if (error) {
      Alert.alert('Error', error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      console.log('Refreshing products...');
      const result = await dispatch(fetchProducts()).unwrap();
      console.log('Products refreshed successfully:', result.length, 'products');
    } catch (error) {
      console.error('Error refreshing products:', error);
      Alert.alert('Error', 'Failed to refresh products');
    } finally {
      setRefreshing(false);
    }
  };

  const handleDeleteProduct = (product: Product) => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${product.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(deleteProduct(product.id)).unwrap();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete product');
            }
          },
        },
      ]
    );
  };

  const handleEditProduct = (product: Product) => {
    // Navigate to edit screen or show edit modal
    navigation.navigate('ProductDetail', { 
      product, 
      mode: 'edit' 
    });
  };

  const handleViewProduct = (product: Product) => {
    navigation.navigate('ProductDetail', { 
      product, 
      mode: 'view' 
    });
  };

  const filteredProducts = products.filter(product => {
    try {
      console.log('Filtering product:', {
        id: product.id,
        name: product.name,
        searchQuery: searchQuery
      });
      return product.name.toLowerCase().includes(searchQuery.toLowerCase());
    } catch (error) {
      console.error('Error filtering product:', error, product);
      return false;
    }
  });

  console.log('Filtered products count:', filteredProducts.length);

  const renderProduct = ({ item, index }: { item: Product; index: number }) => {
    try {
      console.log(`Rendering product at index ${index}:`, {
        id: item.id,
        name: item.name,
        price: item.price,
        hasImage: !!item.image
      });
      
      return (
        <ProductCard
          product={item}
          onPress={() => handleViewProduct(item)}
          onEdit={() => handleEditProduct(item)}
          onDelete={() => handleDeleteProduct(item)}
          variant={viewMode}
        />
      );
    } catch (error) {
      console.error(`Error rendering product at index ${index}:`, error);
      console.error('Product data:', item);
      return null;
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTopRow}>
        <View style={styles.headerTitleGroup}>
          <Text style={styles.screenTitle}>Your products</Text>
          <Text style={styles.screenSubtitle}>
            Browse, search, and manage everything you’ve published.
          </Text>
        </View>
        <View style={styles.countPill}>
          <Ionicons name="cube-outline" size={16} color="#38bdf8" />
          <Text style={styles.countPillText}>
            {filteredProducts.length}
          </Text>
        </View>
      </View>

      <View style={styles.toolbar}>
        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={18}
            color="#64748b"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name…"
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#6b7280"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}
            >
              <Ionicons name="close-circle" size={18} color="#6b7280" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.toolbarRight}>
          <View style={styles.viewModeContainer}>
            <TouchableOpacity
              style={[
                styles.viewModeButton,
                viewMode === 'grid' && styles.viewModeButtonActive,
              ]}
              onPress={() => setViewMode('grid')}
            >
              <Ionicons
                name="grid"
                size={16}
                color={viewMode === 'grid' ? '#0f172a' : '#9ca3af'}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.viewModeButton,
                viewMode === 'list' && styles.viewModeButtonActive,
              ]}
              onPress={() => setViewMode('list')}
            >
              <Ionicons
                name="list"
                size={16}
                color={viewMode === 'list' ? '#0f172a' : '#9ca3af'}
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.productCount}>
            {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <EmptyState
      title={searchQuery ? "No products found" : "No products yet"}
      description={
        searchQuery 
          ? `No products match "${searchQuery}". Try a different search term.`
          : "Start by adding your first product to get started."
      }
      actionText={searchQuery ? "Clear Search" : "Add Product"}
      onAction={searchQuery ? () => setSearchQuery('') : () => navigation.navigate('Upload')}
    />
  );

  if (loading && products.length === 0) {
    return <LoadingSpinner text="Loading products..." overlay />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <FlatList
          data={filteredProducts}
          renderItem={renderProduct}
          keyExtractor={(item) => item.id}
          numColumns={viewMode === 'grid' ? 2 : 1}
          key={viewMode}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={[
            styles.listContent,
            filteredProducts.length === 0 && styles.emptyListContent,
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#38bdf8']}
              tintColor="#38bdf8"
            />
          }
          showsVerticalScrollIndicator={false}
        />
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
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 4,
  },
  emptyListContent: {
    flex: 1,
  },
  header: {
    marginBottom: 16,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerTitleGroup: {
    flex: 1,
    paddingRight: 12,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#e5e7eb',
    marginBottom: 4,
  },
  screenSubtitle: {
    fontSize: 13,
    color: '#9ca3af',
  },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.7)',
    backgroundColor: '#020617',
  },
  countPillText: {
    marginLeft: 4,
    fontSize: 13,
    color: '#e5e7eb',
    fontWeight: '500',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    backgroundColor: '#020617',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(55, 65, 81, 0.9)',
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#e5e7eb',
  },
  clearButton: {
    padding: 4,
  },
  toolbarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  viewModeContainer: {
    flexDirection: 'row',
    backgroundColor: '#020617',
    borderRadius: 999,
    padding: 3,
    borderWidth: 1,
    borderColor: 'rgba(55, 65, 81, 0.9)',
    marginRight: 10,
  },
  viewModeButton: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 999,
  },
  viewModeButtonActive: {
    backgroundColor: '#38bdf8',
  },
  productCount: {
    fontSize: 13,
    color: '#9ca3af',
    fontWeight: '500',
  },
});

export default ProductListScreen;
