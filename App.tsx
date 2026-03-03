import React, { useEffect } from 'react';
import { Provider, useDispatch } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { store, persistor, AppDispatch } from './src/store';
import AppNavigator from './src/navigation/AppNavigator';
import LoadingSpinner from './src/components/LoadingSpinner';
import { checkAuthState } from './src/store/authSlice';
import { authService } from './src/services/authService';

function AppContent() {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    console.log('App: Setting up auth state listener...');
    
    // Set up auth state listener
    const unsubscribe = authService.onAuthStateChanged((user) => {
      console.log('App: Auth state changed:', user ? 'User logged in' : 'No user');
      dispatch(checkAuthState());
    });

    // Check initial auth state
    dispatch(checkAuthState());

    return () => {
      console.log('App: Cleaning up auth listener');
      unsubscribe();
    };
  }, [dispatch]);

  return (
    <>
      <AppNavigator />
      <StatusBar style="auto" />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <PersistGate loading={<LoadingSpinner text="Loading app..." overlay />} persistor={persistor}>
          <AppContent />
        </PersistGate>
      </Provider>
    </GestureHandlerRootView>
  );
}
