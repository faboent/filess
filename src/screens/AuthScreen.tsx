import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  KeyboardAvoidingView, 
  Platform,
  Alert,
  StyleSheet 
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AppDispatch, RootState } from '../store';
import { signIn, signUp, clearAuthError } from '../store/authSlice';
import Button from '../components/Button';
import Input from '../components/Input';
import LoadingSpinner from '../components/LoadingSpinner';

const AuthScreen: React.FC = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!password.trim()) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (isSignUp) {
      if (!displayName.trim()) {
        newErrors.displayName = 'Display name is required';
      }

      if (!confirmPassword.trim()) {
        newErrors.confirmPassword = 'Please confirm your password';
      } else if (password !== confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignIn = async () => {
    if (!validateForm()) return;

    try {
      await dispatch(signIn({ email, password })).unwrap();
    } catch (error) {
      Alert.alert('Sign In Failed', error as string);
    }
  };

  const handleSignUp = async () => {
    if (!validateForm()) return;

    try {
      await dispatch(signUp({ email, password, displayName })).unwrap();
    } catch (error) {
      Alert.alert('Sign Up Failed', error as string);
    }
  };

  const toggleAuthMode = () => {
    setIsSignUp(!isSignUp);
    setErrors({});
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setDisplayName('');
    dispatch(clearAuthError());
  };

  if (loading) {
    return <LoadingSpinner text="Signing you in..." overlay />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={['#020617', '#0f172a']}
        style={styles.background}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandContainer}>
            <View style={styles.brandIcon}>
              <Ionicons name="cloud-upload-outline" size={40} color="#38bdf8" />
            </View>
            <Text style={styles.brandTitle}>Upload Hub</Text>
            <Text style={styles.brandSubtitle}>
              Sign in to manage and publish your products from anywhere.
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.modeSwitchRow}>
              <View style={styles.modeChips}>
                <View
                  style={[
                    styles.modeChip,
                    !isSignUp && styles.modeChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.modeChipLabel,
                      !isSignUp && styles.modeChipLabelActive,
                    ]}
                    onPress={() => !isSignUp ? undefined : toggleAuthMode()}
                  >
                    Sign In
                  </Text>
                </View>
                <View
                  style={[
                    styles.modeChip,
                    isSignUp && styles.modeChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.modeChipLabel,
                      isSignUp && styles.modeChipLabelActive,
                    ]}
                    onPress={() => isSignUp ? undefined : toggleAuthMode()}
                  >
                    Create Account
                  </Text>
                </View>
              </View>
              <Text style={styles.modeDescription}>
                {isSignUp
                  ? 'Create a new workspace to start uploading products.'
                  : 'Welcome back, log in to continue.'}
              </Text>
            </View>

            {isSignUp && (
              <Input
                label="Full Name"
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="How should we call you?"
                leftIcon="person"
                error={errors.displayName}
              />
            )}

            <Input
              label="Work Email"
              value={email}
              onChangeText={setEmail}
              placeholder="you@company.com"
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon="mail"
              error={errors.email}
            />

            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="At least 6 characters"
              isPassword
              leftIcon="lock-closed"
              error={errors.password}
            />

            {isSignUp && (
              <Input
                label="Confirm Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Type your password again"
                isPassword
                leftIcon="lock-closed"
                error={errors.confirmPassword}
              />
            )}

            {error && (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={16} color="#ef4444" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <Button
              title={isSignUp ? 'Create account' : 'Sign in'}
              onPress={isSignUp ? handleSignUp : handleSignIn}
              loading={loading}
              style={styles.primaryAction}
            />

            <View style={styles.bottomHintRow}>
              <Text style={styles.bottomHintText}>
                {isSignUp ? 'Already have an account?' : "New to Upload Hub?"}
              </Text>
              <Button
                title={isSignUp ? 'Sign in instead' : 'Create one'}
                onPress={toggleAuthMode}
                variant="outline"
                size="small"
                style={styles.bottomHintButton}
              />
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  brandIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.4)',
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#e5e7eb',
    marginBottom: 4,
  },
  brandSubtitle: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: '#020617',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.35)',
  },
  modeSwitchRow: {
    marginBottom: 24,
  },
  modeChips: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#020617',
    borderRadius: 999,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.5)',
    marginBottom: 12,
  },
  modeChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    alignItems: 'center',
  },
  modeChipActive: {
    backgroundColor: '#38bdf8',
  },
  modeChipLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#9ca3af',
  },
  modeChipLabelActive: {
    color: '#0f172a',
    fontWeight: '600',
  },
  modeDescription: {
    fontSize: 13,
    color: '#9ca3af',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  primaryAction: {
    marginTop: 8,
  },
  bottomHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  bottomHintText: {
    color: '#9ca3af',
    fontSize: 13,
    marginRight: 8,
  },
  bottomHintButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
});

export default AuthScreen;
