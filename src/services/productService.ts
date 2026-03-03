import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  orderBy, 
  where,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { Product } from '../types';
import { auth } from './firebaseConfig';

export class ProductService {
  private getProductsCollection() {
    return collection(db, 'products');
  }

  async getProducts(): Promise<Product[]> {
    try {
      console.log('ProductService: Getting products...');
      const user = auth.currentUser;
      if (!user) {
        console.error('ProductService: User not authenticated');
        throw new Error('User not authenticated');
      }

      console.log('ProductService: User authenticated:', user.uid);

      const productsQuery = query(
        this.getProductsCollection(),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );

      console.log('ProductService: Executing query...');
      const querySnapshot = await getDocs(productsQuery);
      console.log('ProductService: Query executed, docs count:', querySnapshot.size);

      const products: Product[] = [];

      querySnapshot.forEach((doc, index) => {
        try {
          console.log(`ProductService: Processing doc ${index}:`, doc.id);
          const data = doc.data();
          console.log('ProductService: Doc data:', data);
          
          const product: Product = {
            id: doc.id,
            name: data.name,
            price: data.price,
            image: data.image,
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || new Date(),
            userId: data.userId,
          };
          
          console.log('ProductService: Created product:', product);
          products.push(product);
        } catch (docError) {
          console.error(`ProductService: Error processing doc ${index}:`, docError);
          console.error('Doc data:', doc.data());
        }
      });

      console.log('ProductService: Returning products:', products.length);
      return products;
    } catch (error) {
      console.error('ProductService: Error in getProducts:', error);
      throw new Error(`Failed to fetch products: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async addProduct(productData: Omit<Product, 'id'>): Promise<Product> {
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('User not authenticated');
      }

      const docRef = await addDoc(this.getProductsCollection(), {
        ...productData,
        userId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return {
        id: docRef.id,
        ...productData,
      };
    } catch (error) {
      throw new Error(`Failed to add product: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async updateProduct(id: string, productData: Partial<Product>): Promise<Product> {
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('User not authenticated');
      }

      const productRef = doc(this.getProductsCollection(), id);
      await updateDoc(productRef, {
        ...productData,
        updatedAt: serverTimestamp(),
      });

      // Fetch the updated product
      const updatedProduct = await this.getProductById(id);
      if (!updatedProduct) {
        throw new Error('Product not found after update');
      }

      return updatedProduct;
    } catch (error) {
      throw new Error(`Failed to update product: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async deleteProduct(id: string): Promise<void> {
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('User not authenticated');
      }

      const productRef = doc(this.getProductsCollection(), id);
      await deleteDoc(productRef);
    } catch (error) {
      throw new Error(`Failed to delete product: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getProductById(id: string): Promise<Product | null> {
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('User not authenticated');
      }

      const productQuery = query(
        this.getProductsCollection(),
        where('__name__', '==', id),
        where('userId', '==', user.uid)
      );

      const querySnapshot = await getDocs(productQuery);
      
      if (querySnapshot.empty) {
        return null;
      }

      const doc = querySnapshot.docs[0];
      const data = doc.data();

      return {
        id: doc.id,
        name: data.name,
        price: data.price,
        image: data.image,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        userId: data.userId,
      };
    } catch (error) {
      throw new Error(`Failed to fetch product: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getProductCount(): Promise<number> {
    try {
      const products = await this.getProducts();
      return products.length;
    } catch (error) {
      throw new Error(`Failed to get product count: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

export const productService = new ProductService();
