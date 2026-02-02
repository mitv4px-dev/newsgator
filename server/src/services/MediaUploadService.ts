import path from 'path';
import fs from 'fs/promises';
import crypto from 'crypto';

class MediaUploadService {
  private uploadDir: string;
  private maxFileSize: number;
  private allowedImageTypes: string[];
  private allowedVideoTypes: string[];

  constructor() {
    this.uploadDir = process.env.UPLOAD_DIR || './uploads';
    this.maxFileSize = 10 * 1024 * 1024; // 10MB
    this.allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    this.allowedVideoTypes = ['video/mp4', 'video/webm', 'video/ogg'];
  }

  /**
   * Initialize upload directory
   */
  async initialize(): Promise<void> {
    try {
      await fs.mkdir(this.uploadDir, { recursive: true });
      await fs.mkdir(path.join(this.uploadDir, 'images'), { recursive: true });
      await fs.mkdir(path.join(this.uploadDir, 'videos'), { recursive: true });
      await fs.mkdir(path.join(this.uploadDir, 'thumbnails'), { recursive: true });
    } catch (error) {
      console.error('Failed to initialize upload directories:', error);
      throw error;
    }
  }

  /**
   * Validate file type and size
   */
  validateFile(file: any, type: 'image' | 'video'): boolean {
    // Check file size
    if (file.size > this.maxFileSize) {
      throw new Error(`File size exceeds maximum of ${this.maxFileSize / 1024 / 1024}MB`);
    }

    // Check file type
    const allowedTypes = type === 'image' ? this.allowedImageTypes : this.allowedVideoTypes;
    if (!allowedTypes.includes(file.mimetype)) {
      throw new Error(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`);
    }

    return true;
  }

  /**
   * Generate unique filename
   */
  generateFilename(originalName: string): string {
    const ext = path.extname(originalName);
    const hash = crypto.randomBytes(16).toString('hex');
    const timestamp = Date.now();
    return `${timestamp}-${hash}${ext}`;
  }

  /**
   * Save uploaded file
   */
  async saveFile(
    file: any,
    type: 'image' | 'video'
  ): Promise<{ url: string; filename: string }> {
    this.validateFile(file, type);

    const filename = this.generateFilename(file.originalname);
    const subdir = type === 'image' ? 'images' : 'videos';
    const filepath = path.join(this.uploadDir, subdir, filename);

    await fs.writeFile(filepath, file.buffer);

    return {
      url: `/uploads/${subdir}/${filename}`,
      filename,
    };
  }

  /**
   * Delete file
   */
  async deleteFile(url: string): Promise<void> {
    try {
      const filepath = path.join(process.cwd(), url);
      await fs.unlink(filepath);
    } catch (error) {
      console.error('Failed to delete file:', error);
      // Don't throw - file might already be deleted
    }
  }

  /**
   * Generate thumbnail for video (placeholder implementation)
   */
  async generateVideoThumbnail(videoPath: string): Promise<string> {
    // In production, use ffmpeg or similar to generate actual thumbnails
    // For now, return a placeholder
    return '/uploads/thumbnails/video-placeholder.jpg';
  }

  /**
   * Get file metadata
   */
  async getFileMetadata(filepath: string): Promise<{
    size: number;
    mimeType: string;
    exists: boolean;
  }> {
    try {
      const stats = await fs.stat(filepath);
      const ext = path.extname(filepath).toLowerCase();
      
      let mimeType = 'application/octet-stream';
      if (['.jpg', '.jpeg'].includes(ext)) mimeType = 'image/jpeg';
      else if (ext === '.png') mimeType = 'image/png';
      else if (ext === '.gif') mimeType = 'image/gif';
      else if (ext === '.webp') mimeType = 'image/webp';
      else if (ext === '.mp4') mimeType = 'video/mp4';
      else if (ext === '.webm') mimeType = 'video/webm';

      return {
        size: stats.size,
        mimeType,
        exists: true,
      };
    } catch (error) {
      return {
        size: 0,
        mimeType: '',
        exists: false,
      };
    }
  }
}

export default new MediaUploadService();
