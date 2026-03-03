export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  userId?: string;
}

export interface ProductFormData {
  name: string;
  price: string;
  image: string | null;
}

export interface AppState {
  products: Product[];
  loading: boolean;
  error: string | null;
  uploadProgress: number;
  isUploading: boolean;
}

export interface RootState {
  products: AppState;
  auth: AuthState;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface User {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
}

export interface NotificationState {
  show: boolean;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

export interface NavigationProps {
  navigation: any;
  route: any;
}

export interface ImagePickerResult {
  uri: string;
  type: string;
  fileName: string;
  fileSize: number;
}

export interface CloudinaryUploadResult {
  public_id: string;
  secure_url: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
}
