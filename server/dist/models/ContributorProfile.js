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
const ContributorProfileSchema = new mongoose_1.Schema({
    userId: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    displayName: {
        type: String,
        required: true,
    },
    bio: {
        type: String,
        maxlength: 500,
    },
    avatar: {
        type: String,
    },
    location: {
        type: String,
    },
    expertise: {
        type: [String],
        default: [],
    },
    reputation: {
        score: {
            type: Number,
            default: 50,
            min: 0,
            max: 100,
        },
        totalSubmissions: {
            type: Number,
            default: 0,
        },
        approvedSubmissions: {
            type: Number,
            default: 0,
        },
        rejectedSubmissions: {
            type: Number,
            default: 0,
        },
        flaggedSubmissions: {
            type: Number,
            default: 0,
        },
        totalViews: {
            type: Number,
            default: 0,
        },
        totalUpvotes: {
            type: Number,
            default: 0,
        },
        totalDownvotes: {
            type: Number,
            default: 0,
        },
    },
    badges: [
        {
            name: {
                type: String,
                required: true,
            },
            earnedAt: {
                type: Date,
                default: Date.now,
            },
            description: {
                type: String,
            },
        },
    ],
    verificationStatus: {
        type: String,
        enum: ['unverified', 'verified', 'expert'],
        default: 'unverified',
    },
    verifiedAt: {
        type: Date,
    },
    joinedAt: {
        type: Date,
        default: Date.now,
    },
    lastSubmissionAt: {
        type: Date,
    },
}, {
    timestamps: true,
});
// Calculate reputation score based on activity
ContributorProfileSchema.methods.calculateReputation = function () {
    const { reputation } = this;
    if (reputation.totalSubmissions === 0) {
        return 50; // Default score
    }
    const approvalRate = reputation.approvedSubmissions / reputation.totalSubmissions;
    const flagRate = reputation.flaggedSubmissions / reputation.totalSubmissions;
    const engagementScore = reputation.totalViews > 0
        ? (reputation.totalUpvotes - reputation.totalDownvotes) / reputation.totalViews
        : 0;
    // Weighted calculation
    const score = (approvalRate * 40 + // 40% weight on approval rate
        (1 - flagRate) * 30 + // 30% weight on low flag rate
        Math.max(0, engagementScore) * 20 + // 20% weight on engagement
        Math.min(reputation.totalSubmissions / 100, 1) * 10 // 10% weight on activity
    );
    return Math.round(Math.max(0, Math.min(100, score)));
};
exports.default = mongoose_1.default.model('ContributorProfile', ContributorProfileSchema);
