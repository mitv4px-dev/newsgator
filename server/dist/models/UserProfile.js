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
const UserProfileSchema = new mongoose_1.Schema({
    userId: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    preferences: {
        categories: {
            type: [String],
            default: [],
        },
        tags: {
            type: [String],
            default: [],
        },
        sources: {
            type: [String],
            default: [],
        },
        followedTopics: {
            type: [String],
            default: [],
        },
        blockedSources: {
            type: [String],
            default: [],
        },
    },
    notificationSettings: {
        enabled: {
            type: Boolean,
            default: true,
        },
        breakingNews: {
            type: Boolean,
            default: true,
        },
        followedTopics: {
            type: Boolean,
            default: true,
        },
        dailyDigest: {
            type: Boolean,
            default: false,
        },
        digestTime: {
            type: String,
            default: '08:00',
        },
        frequency: {
            type: String,
            enum: ['realtime', 'hourly', 'daily', 'weekly'],
            default: 'realtime',
        },
        channels: {
            email: {
                type: Boolean,
                default: true,
            },
            push: {
                type: Boolean,
                default: true,
            },
            inApp: {
                type: Boolean,
                default: true,
            },
        },
    },
    readingHistory: [
        {
            articleId: {
                type: String,
                required: true,
            },
            readAt: {
                type: Date,
                required: true,
                default: Date.now,
            },
            timeSpent: {
                type: Number,
                required: true,
                default: 0,
            },
            scrollDepth: {
                type: Number,
                min: 0,
                max: 100,
                default: 0,
            },
            completed: {
                type: Boolean,
                default: false,
            },
        },
    ],
    engagementPatterns: {
        averageReadTime: {
            type: Number,
            default: 0,
        },
        preferredCategories: {
            type: Map,
            of: Number,
            default: new Map(),
        },
        preferredTags: {
            type: Map,
            of: Number,
            default: new Map(),
        },
        readingTimes: {
            type: [String],
            default: [],
        },
    },
    locationPreferences: {
        type: [String],
        default: [],
    },
    trustThreshold: {
        type: Number,
        min: 0,
        max: 100,
        default: 50,
    },
}, {
    timestamps: true,
});
// Index for efficient queries
UserProfileSchema.index({ userId: 1 });
UserProfileSchema.index({ 'readingHistory.articleId': 1 });
exports.default = mongoose_1.default.model('UserProfile', UserProfileSchema);
