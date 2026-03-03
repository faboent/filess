import React from 'react';
import { View, Text, Image, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  style?: ViewStyle;
  variant?: 'grid' | 'list';
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  onEdit,
  onDelete,
  style,
  variant = 'grid',
}) => {
  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(price);
  };

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  };

  const getContainerStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      backgroundColor: '#ffffff',
      borderRadius: 16,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
      marginBottom: 16,
    };

    if (variant === 'grid') {
      return {
        ...baseStyle,
        width: '48%',
        marginHorizontal: '1%',
      };
    }

    return {
      ...baseStyle,
      flexDirection: 'row',
      padding: 16,
    };
  };

  const getImageStyle = (): ViewStyle => {
    if (variant === 'grid') {
      return {
        width: '100%',
        height: 120,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
      };
    }

    return {
      width: 80,
      height: 80,
      borderRadius: 12,
    };
  };

  const getContentStyle = (): ViewStyle => {
    if (variant === 'grid') {
      return {
        padding: 16,
      };
    }

    return {
      flex: 1,
      marginLeft: 16,
      justifyContent: 'space-between',
    };
  };

  const getTitleStyle = (): TextStyle => {
    return {
      fontSize: variant === 'grid' ? 16 : 18,
      fontWeight: '600',
      color: '#1f2937',
      marginBottom: 4,
    };
  };

  const getPriceStyle = (): TextStyle => {
    return {
      fontSize: variant === 'grid' ? 18 : 20,
      fontWeight: '700',
      color: '#3b82f6',
      marginBottom: 8,
    };
  };

  const getDateStyle = (): TextStyle => {
    return {
      fontSize: 12,
      color: '#64748b',
    };
  };

  const getActionButtonsStyle = (): ViewStyle => {
    if (variant === 'grid') {
      return {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 12,
      };
    }

    return {
      flexDirection: 'row',
      alignItems: 'center',
    };
  };

  const getActionButtonStyle = (): ViewStyle => {
    return {
      padding: 8,
      borderRadius: 8,
      backgroundColor: '#f8fafc',
    };
  };

  return (
    <TouchableOpacity
      style={[getContainerStyle(), style]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Image
        source={{ uri: product.image }}
        style={getImageStyle()}
        resizeMode="cover"
      />
      
      <View style={getContentStyle()}>
        <View>
          <Text style={getTitleStyle()} numberOfLines={variant === 'grid' ? 2 : 1}>
            {product.name}
          </Text>
          <Text style={getPriceStyle()}>{formatPrice(product.price)}</Text>
          <Text style={getDateStyle()}>
            Added {formatDate(product.createdAt)}
          </Text>
        </View>

        <View style={getActionButtonsStyle()}>
          {onEdit && (
            <TouchableOpacity
              style={getActionButtonStyle()}
              onPress={onEdit}
              activeOpacity={0.7}
            >
              <Ionicons name="pencil" size={16} color="#3b82f6" />
            </TouchableOpacity>
          )}
          
          {onDelete && (
            <TouchableOpacity
              style={[getActionButtonStyle(), { marginLeft: 8 }]}
              onPress={onDelete}
              activeOpacity={0.7}
            >
              <Ionicons name="trash" size={16} color="#ef4444" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default ProductCard;
