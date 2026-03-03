import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Product, AppState, ProductFormData } from '../types';
import { productService } from '../services/productService';
import { cloudinaryService } from '../services/cloudinaryService';

const initialState: AppState = {
  products: [],
  loading: false,
  error: null,
  uploadProgress: 0,
  isUploading: false,
};

// Async thunks
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      console.log('Fetching products from service...');
      const products = await productService.getProducts();
      console.log('Products fetched successfully:', products.length, 'products');
      console.log('Products data:', products);
      return products;
    } catch (error) {
      console.error('Error fetching products:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch products');
    }
  }
);

export const addProduct = createAsyncThunk(
  'products/addProduct',
  async (productData: ProductFormData, { rejectWithValue, dispatch }) => {
    try {
      dispatch(setUploading(true));
      dispatch(setUploadProgress(0));

      // Upload image to Cloudinary
      let imageUrl = '';
      if (productData.image) {
        const uploadResult = await cloudinaryService.uploadImage(
          productData.image,
          (progress) => {
            dispatch(setUploadProgress(progress));
          }
        );
        imageUrl = uploadResult.secure_url;
      }

      // Create product with uploaded image
      const product: Omit<Product, 'id'> = {
        name: productData.name,
        price: parseFloat(productData.price),
        image: imageUrl,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const newProduct = await productService.addProduct(product);
      dispatch(setUploading(false));
      dispatch(setUploadProgress(0));
      return newProduct;
    } catch (error) {
      dispatch(setUploading(false));
      dispatch(setUploadProgress(0));
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to add product');
    }
  }
);

export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, productData }: { id: string; productData: Partial<ProductFormData> }, { rejectWithValue }) => {
    try {
      let imageUrl = productData.image;
      
      // If new image is provided, upload it
      if (productData.image && !productData.image.startsWith('http')) {
        const uploadResult = await cloudinaryService.uploadImage(productData.image);
        imageUrl = uploadResult.secure_url;
      }

      const updatedProduct = await productService.updateProduct(id, {
        ...productData,
        price: productData.price ? parseFloat(productData.price) : undefined,
        image: imageUrl ?? productData.image ?? '',
        updatedAt: new Date(),
      });

      return updatedProduct;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update product');
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (id: string, { rejectWithValue }) => {
    try {
      await productService.deleteProduct(id);
      return id;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete product');
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setUploading: (state, action: PayloadAction<boolean>) => {
      state.isUploading = action.payload;
    },
    setUploadProgress: (state, action: PayloadAction<number>) => {
      state.uploadProgress = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    resetProducts: (state) => {
      state.products = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch products
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        console.log('Products slice: fetchProducts.fulfilled', action.payload);
        state.loading = false;
        state.products = action.payload;
        console.log('State updated with products:', state.products.length);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Add product
      .addCase(addProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.products.push(action.payload);
      })
      .addCase(addProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Update product
      .addCase(updateProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.products.findIndex(product => product.id === action.payload.id);
        if (index !== -1) {
          state.products[index] = action.payload;
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Delete product
      .addCase(deleteProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.products = state.products.filter(product => product.id !== action.payload);
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setUploading, setUploadProgress, clearError, resetProducts } = productSlice.actions;
export default productSlice.reducer;
