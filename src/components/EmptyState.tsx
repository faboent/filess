import React from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionText,
  onAction,
  style,
}) => {
  const getContainerStyle = (): ViewStyle => {
    return {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 32,
      paddingVertical: 48,
      ...style,
    };
  };

  const getIconStyle = (): ViewStyle => {
    return {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: '#f1f5f9',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 24,
    };
  };

  const getTitleStyle = (): TextStyle => {
    return {
      fontSize: 20,
      fontWeight: '600',
      color: 'white',
      textAlign: 'center',
      marginBottom: 8,
    };
  };

  const getDescriptionStyle = (): TextStyle => {
    return {
      fontSize: 16,
      color: '#64748b',
      textAlign: 'center',
      lineHeight: 24,
      marginBottom: 24,
    };
  };

  const getActionButtonStyle = (): ViewStyle => {
    return {
      backgroundColor: '#3b82f6',
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    };
  };

  const getActionTextStyle = (): TextStyle => {
    return {
      fontSize: 16,
      fontWeight: '600',
      color: '#ffffff',
    };
  };

  return (
    <View style={getContainerStyle()}>
      {icon && (
        <View style={getIconStyle()}>
          <Ionicons
            name={icon as keyof typeof Ionicons.glyphMap}
            size={40}
            color="#64748b"
          />
        </View>
      )}
      
      <Text style={getTitleStyle()}>{title}</Text>
      <Text style={getDescriptionStyle()}>{description}</Text>
      
      {actionText && onAction && (
        <TouchableOpacity
          style={getActionButtonStyle()}
          onPress={onAction}
          activeOpacity={0.8}
        >
          <Text style={getActionTextStyle()}>{actionText}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default EmptyState;
