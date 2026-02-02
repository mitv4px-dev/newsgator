"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const MediaSchema = new mongoose_1.Schema({
    type: {
        type: String,
        enum: ['image', 'video'],
        required: true,
    },
    url: {
        type: String,
        required: true,
    },
    caption: {
        type: String,
    },
    thumbnailUrl: {
        type: String,
    },
});
const LocationSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: true,
    },
    coordinates: {
        latitude: {
            type: Number,
            min: -90,
            max: 90,
        },
        longitude: {
            type: Number,
            min: -180,
            max: 180,
        },
    },
    address: String,
    city: String,
    state: String,
    country: String,
});
const CommunitySubmissionSchema = new mongoose_1.Schema({
    userId: {
        type: String,
        required: true,
        index: true,
    },
    authorName: {
        type: String,
        required: true,
    },
    authorEmail: {
        type: String,
        required: true,
    },
    title: {
        type: String,
        required: true,
        maxlength: 200,
    },
    content: {
        type: String,
        required: true,
        minlength: 100,
    },
    summary: {
        type: String,
        maxlength: 500,
    },
    category: {
        type: String,
        required: true,
        enum: ['Technology', 'Sports', 'Business', 'Lifestyle', 'Showbiz', 'Local', 'Other'],
    },
    tags: {
        type: [String],
        default: [],
    },
    media: {
        type: [MediaSchema],
        default: [],
    },
    location: {
        type: LocationSchema,
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'flagged'],
        default: 'pending',
        index: true,
    },
    moderationNotes: {
        type: String,
    },
    moderatedBy: {
        type: String,
    },
    moderatedAt: {
        type: Date,
    },
    publishedAt: {
        type: Date,
    },
    views: {
        type: Number,
        default: 0,
    },
    upvotes: {
        type: Number,
        default: 0,
    },
    downvotes: {
        type: Number,
        default: 0,
    },
    flags: [
        {
            userId: {
                type: String,
                required: true,
            },
            reason: {
                type: String,
                required: true,
            },
            flaggedAt: {
                type: Date,
                default: Date.now,
            },
        },
    ],
    contributorReputation: {
        type: Number,
        min: 0,
        max: 100,
    },
}, {
    timestamps: true,
});
// Indexes for efficient queries
CommunitySubmissionSchema.index({ userId: 1, status: 1 });
CommunitySubmissionSchema.index({ status: 1, createdAt: -1 });
CommunitySubmissionSchema.index({ category: 1, status: 1 });
CommunitySubmissionSchema.index({ 'location.city': 1, status: 1 });
exports.default = mongoose_1.default.model('CommunitySubmission', CommunitySubmissionSchema);
