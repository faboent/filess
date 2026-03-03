import { CloudinaryUploadResult } from '../types';

const CLOUDINARY_URL = process.env.EXPO_PUBLIC_CLOUDINARY_URL || 'https://api.cloudinary.com/v1_1/dgutxenl6/upload';
const CLOUDINARY_UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'testimony';

export class CloudinaryService {
  async uploadImage(
    imageUri: string, 
    onProgress?: (progress: number) => void
  ): Promise<CloudinaryUploadResult> {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'image.jpg',
      } as any);
      formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
      formData.append('folder', 'product-uploads');

      const response = await fetch(CLOUDINARY_URL, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.error) {
        throw new Error(result.error.message);
      }

      return {
        public_id: result.public_id,
        secure_url: result.secure_url,
        format: result.format,
        width: result.width,
        height: result.height,
        bytes: result.bytes,
      };
    } catch (error) {
      throw new Error(`Cloudinary upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async deleteImage(publicId: string): Promise<void> {
    try {
      const deleteUrl = `https://api.cloudinary.com/v1_1/your-cloud-name/image/destroy`;
      
      const formData = new FormData();
      formData.append('public_id', publicId);
      formData.append('api_key', process.env.EXPO_PUBLIC_CLOUDINARY_API_KEY || '');
      formData.append('api_secret', process.env.EXPO_PUBLIC_CLOUDINARY_API_SECRET || '');

      const response = await fetch(deleteUrl, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Delete failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.error) {
        throw new Error(result.error.message);
      }
    } catch (error) {
      throw new Error(`Cloudinary delete failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  getOptimizedImageUrl(publicId: string, width?: number, height?: number, quality: number = 80): string {
    const baseUrl = `https://res.cloudinary.com/your-cloud-name/image/upload`;
    const transformations = [];
    
    if (width) transformations.push(`w_${width}`);
    if (height) transformations.push(`h_${height}`);
    transformations.push(`q_${quality}`, 'f_auto');
    
    const transformString = transformations.join(',');
    return `${baseUrl}/${transformString}/${publicId}`;
  }
}

export const cloudinaryService = new CloudinaryService();
