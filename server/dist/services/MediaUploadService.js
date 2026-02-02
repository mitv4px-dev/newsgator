"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const promises_1 = __importDefault(require("fs/promises"));
const crypto_1 = __importDefault(require("crypto"));
class MediaUploadService {
    constructor() {
        this.uploadDir = process.env.UPLOAD_DIR || './uploads';
        this.maxFileSize = 10 * 1024 * 1024; // 10MB
        this.allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        this.allowedVideoTypes = ['video/mp4', 'video/webm', 'video/ogg'];
    }
    /**
     * Initialize upload directory
     */
    async initialize() {
        try {
            await promises_1.default.mkdir(this.uploadDir, { recursive: true });
            await promises_1.default.mkdir(path_1.default.join(this.uploadDir, 'images'), { recursive: true });
            await promises_1.default.mkdir(path_1.default.join(this.uploadDir, 'videos'), { recursive: true });
            await promises_1.default.mkdir(path_1.default.join(this.uploadDir, 'thumbnails'), { recursive: true });
        }
        catch (error) {
            console.error('Failed to initialize upload directories:', error);
            throw error;
        }
    }
    /**
     * Validate file type and size
     */
    validateFile(file, type) {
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
    generateFilename(originalName) {
        const ext = path_1.default.extname(originalName);
        const hash = crypto_1.default.randomBytes(16).toString('hex');
        const timestamp = Date.now();
        return `${timestamp}-${hash}${ext}`;
    }
    /**
     * Save uploaded file
     */
    async saveFile(file, type) {
        this.validateFile(file, type);
        const filename = this.generateFilename(file.originalname);
        const subdir = type === 'image' ? 'images' : 'videos';
        const filepath = path_1.default.join(this.uploadDir, subdir, filename);
        await promises_1.default.writeFile(filepath, file.buffer);
        return {
            url: `/uploads/${subdir}/${filename}`,
            filename,
        };
    }
    /**
     * Delete file
     */
    async deleteFile(url) {
        try {
            const filepath = path_1.default.join(process.cwd(), url);
            await promises_1.default.unlink(filepath);
        }
        catch (error) {
            console.error('Failed to delete file:', error);
            // Don't throw - file might already be deleted
        }
    }
    /**
     * Generate thumbnail for video (placeholder implementation)
     */
    async generateVideoThumbnail(videoPath) {
        // In production, use ffmpeg or similar to generate actual thumbnails
        // For now, return a placeholder
        return '/uploads/thumbnails/video-placeholder.jpg';
    }
    /**
     * Get file metadata
     */
    async getFileMetadata(filepath) {
        try {
            const stats = await promises_1.default.stat(filepath);
            const ext = path_1.default.extname(filepath).toLowerCase();
            let mimeType = 'application/octet-stream';
            if (['.jpg', '.jpeg'].includes(ext))
                mimeType = 'image/jpeg';
            else if (ext === '.png')
                mimeType = 'image/png';
            else if (ext === '.gif')
                mimeType = 'image/gif';
            else if (ext === '.webp')
                mimeType = 'image/webp';
            else if (ext === '.mp4')
                mimeType = 'video/mp4';
            else if (ext === '.webm')
                mimeType = 'video/webm';
            return {
                size: stats.size,
                mimeType,
                exists: true,
            };
        }
        catch (error) {
            return {
                size: 0,
                mimeType: '',
                exists: false,
            };
        }
    }
}
exports.default = new MediaUploadService();
