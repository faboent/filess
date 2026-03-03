import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppDispatch, RootState } from '../store';
import { signOut } from '../store/authSlice';
import { resetProducts } from '../store/productSlice';
import Button from '../components/Button';

const ProfileScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { products } = useSelector((state: RootState) => state.products);

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(signOut()).unwrap();
              dispatch(resetProducts());
            } catch (error) {
              Alert.alert('Error', 'Failed to sign out');
            }
          },
        },
      ]
    );
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all your products and cannot be undone. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: () => {
            dispatch(resetProducts());
            Alert.alert('Success', 'All data has been cleared');
          },
        },
      ]
    );
  };

  const menuItems = [
    {
      icon: 'person' as keyof typeof Ionicons.glyphMap,
      title: 'Account Settings',
      subtitle: 'Manage your account',
      onPress: () => Alert.alert('Coming Soon', 'Account settings will be available soon'),
    },
    {
      icon: 'notifications' as keyof typeof Ionicons.glyphMap,
      title: 'Notifications',
      subtitle: 'Manage notification preferences',
      onPress: () => Alert.alert('Coming Soon', 'Notification settings will be available soon'),
    },
    {
      icon: 'shield-checkmark' as keyof typeof Ionicons.glyphMap,
      title: 'Privacy & Security',
      subtitle: 'Privacy settings and security',
      onPress: () => Alert.alert('Coming Soon', 'Privacy settings will be available soon'),
    },
    {
      icon: 'help-circle' as keyof typeof Ionicons.glyphMap,
      title: 'Help & Support',
      subtitle: 'Get help and contact support',
      onPress: () => Alert.alert('Coming Soon', 'Help & support will be available soon'),
    },
    {
      icon: 'information-circle' as keyof typeof Ionicons.glyphMap,
      title: 'About',
      subtitle: 'App version and information',
      onPress: () => Alert.alert('About', 'Product Upload App v1.0.0\nBuilt with React Native'),
    },
  ];

  const renderMenuItem = (item: typeof menuItems[0], index: number) => (
    <TouchableOpacity
      key={index}
      style={styles.menuItem}
      onPress={item.onPress}
      activeOpacity={0.7}
    >
      <View style={styles.menuItemLeft}>
        <View style={styles.menuItemIcon}>
          <Ionicons name={item.icon} size={22} color="#e5e7eb" />
        </View>
        <View style={styles.menuItemContent}>
          <Text style={styles.menuItemTitle}>{item.title}</Text>
          <Text style={styles.menuItemSubtitle}>{item.subtitle}</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#6b7280" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={['#020617', '#020617']}
          style={styles.header}
        >
          <View style={styles.headerTopRow}>
            <View style={styles.profileInfo}>
              <View style={styles.avatarContainer}>
                <Text style={styles.avatarText}>
                  {user?.displayName?.charAt(0).toUpperCase() ||
                    user?.email?.charAt(0).toUpperCase() ||
                    'U'}
                </Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>
                  {user?.displayName || 'Upload Hub user'}
                </Text>
                <Text style={styles.userEmail}>{user?.email}</Text>
              </View>
            </View>
            <View style={styles.tagPill}>
              <Ionicons name="shield-checkmark-outline" size={14} color="#bbf7d0" />
              <Text style={styles.tagPillText}>Signed in</Text>
            </View>
          </View>

          <View style={styles.usageRow}>
            <View style={styles.usageTextBlock}>
              <Text style={styles.usageLabel}>Product slots</Text>
              <Text style={styles.usageValue}>
                {products.length} of 5 used
              </Text>
            </View>
            <View style={styles.usageProgressBar}>
              <View
                style={[
                  styles.usageProgressFill,
                  {
                    width: `${Math.min(
                      products.length > 0 ? Math.round((products.length / 5) * 100) : 0,
                      100
                    )}%`,
                  },
                ]}
              />
            </View>
          </View>
        </LinearGradient>


        <View style={styles.card}>
          <Text style={styles.cardTitle}>Danger zone</Text>
          <Text style={styles.cardBody}>
            Clearing data will remove all products from this device. Signing out will keep your
            data in the cloud but close your session.
          </Text>
          <View style={styles.actionContainer}>
            <Button
              title="Clear all data"
              onPress={handleClearData}
              variant="outline"
              style={styles.actionButton}
            />
            <Button
              title="Sign out"
              onPress={handleSignOut}
              variant="danger"
              style={styles.actionButton}
            />
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Upload Hub v1.0.0
          </Text>
          <Text style={styles.footerSubtext}>
            Built with React Native & Firebase
          </Text>
        </View>
      </ScrollView>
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  header: {
    paddingHorizontal: 4,
    paddingVertical: 20,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 12,
  },
  avatarContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.6)',
  },
  avatarText: {
    fontSize: 30,
    fontWeight: '700',
    color: '#e5e7eb',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#e5e7eb',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 13,
    color: '#9ca3af',
  },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#166534',
    borderWidth: 1,
    borderColor: '#15803d',
  },
  tagPillText: {
    marginLeft: 4,
    fontSize: 11,
    color: '#bbf7d0',
    fontWeight: '600',
  },
  usageRow: {
    marginTop: 4,
    paddingHorizontal: 4,
  },
  usageTextBlock: {
    marginBottom: 6,
  },
  usageLabel: {
    fontSize: 11,
    color: '#9ca3af',
  },
  usageValue: {
    fontSize: 13,
    color: '#e5e7eb',
    fontWeight: '500',
  },
  usageProgressBar: {
    height: 4,
    borderRadius: 999,
    backgroundColor: '#020617',
    overflow: 'hidden',
  },
  usageProgressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#38bdf8',
  },
  card: {
    backgroundColor: '#020617',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.4)',
    marginTop: 16,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#e5e7eb',
    marginBottom: 10,
  },
  cardBody: {
    fontSize: 13,
    color: '#9ca3af',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    alignItems: 'flex-start',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#e5e7eb',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#9ca3af',
  },
  menuContainer: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(55, 65, 81, 0.9)',
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#020617',
    backgroundColor: '#020617',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuItemIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#020617',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    borderWidth: 1,
    borderColor: 'rgba(55, 65, 81, 0.9)',
  },
  menuItemContent: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e5e7eb',
    marginBottom: 2,
  },
  menuItemSubtitle: {
    fontSize: 12,
    color: '#9ca3af',
  },
  actionContainer: {
    marginTop: 8,
  },
  actionButton: {
    marginBottom: 12,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  footerText: {
    fontSize: 13,
    color: '#9ca3af',
    fontWeight: '500',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 11,
    color: '#6b7280',
  },
});

export default ProfileScreen;
