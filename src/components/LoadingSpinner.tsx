import React from 'react';
import { View, ActivityIndicator, Text, ViewStyle, TextStyle } from 'react-native';

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  color?: string;
  text?: string;
  overlay?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'large',
  color = '#3b82f6',
  text,
  overlay = false,
  style,
  textStyle,
}) => {
  const getContainerStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    };

    if (overlay) {
      return {
        ...baseStyle,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        zIndex: 1000,
      };
    }

    return {
      ...baseStyle,
      ...style,
    };
  };

  const getTextStyle = (): TextStyle => {
    return {
      marginTop: 12,
      fontSize: 16,
      color: '#64748b',
      textAlign: 'center',
      ...textStyle,
    };
  };

  return (
    <View style={getContainerStyle()}>
      <ActivityIndicator size={size} color={color} />
      {text && <Text style={getTextStyle()}>{text}</Text>}
    </View>
  );
};

export default LoadingSpinner;
