import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile
} from 'firebase/auth';
import { auth } from './firebaseConfig';
import { User } from '../types';

export class AuthService {
  async signIn(email: string, password: string): Promise<User> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return this.mapFirebaseUser(userCredential.user);
    } catch (error) {
      throw new Error(this.getErrorMessage(error));
    }
  }

  async signUp(email: string, password: string, displayName?: string): Promise<User> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update profile with display name if provided
      if (displayName) {
        await updateProfile(userCredential.user, { displayName });
      }
      
      return this.mapFirebaseUser(userCredential.user);
    } catch (error) {
      throw new Error(this.getErrorMessage(error));
    }
  }

  async signOut(): Promise<void> {
    try {
      await firebaseSignOut(auth);
    } catch (error) {
      throw new Error(this.getErrorMessage(error));
    }
  }

  async getCurrentUser(): Promise<User | null> {
    return new Promise((resolve) => {
      console.log('AuthService: Getting current user...');
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        console.log('AuthService: Auth state changed:', user ? 'User logged in' : 'No user');
        unsubscribe();
        const mappedUser = user ? this.mapFirebaseUser(user) : null;
        console.log('AuthService: Mapped user:', mappedUser);
        resolve(mappedUser);
      });
    });
  }

  onAuthStateChanged(callback: (user: User | null) => void): () => void {
    return onAuthStateChanged(auth, (user) => {
      console.log('AuthService: Auth state listener triggered:', user ? 'User logged in' : 'No user');
      const mappedUser = user ? this.mapFirebaseUser(user) : null;
      console.log('AuthService: Calling callback with user:', mappedUser);
      callback(mappedUser);
    });
  }

  private mapFirebaseUser(user: FirebaseUser): User {
    return {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || undefined,
      photoURL: user.photoURL || undefined,
    };
  }

  private getErrorMessage(error: any): string {
    switch (error.code) {
      case 'auth/user-not-found':
        return 'No user found with this email address.';
      case 'auth/wrong-password':
        return 'Incorrect password.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters.';
      case 'auth/invalid-email':
        return 'Invalid email address.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later.';
      default:
        return error.message || 'An authentication error occurred.';
    }
  }
}

export const authService = new AuthService();
