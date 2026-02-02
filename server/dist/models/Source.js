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
const SourceSchema = new mongoose_1.Schema({
    name: { type: String, required: true, unique: true },
    domain: { type: String, required: true, unique: true, index: true },
    reputation: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
        default: 50
    },
    credibilityScore: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
        default: 50
    },
    apiEndpoint: { type: String },
    rssUrl: { type: String },
    category: { type: String },
    region: { type: String },
    language: { type: String, default: 'en' },
    trustTier: {
        type: String,
        enum: ['high', 'medium', 'low'],
        default: 'medium'
    },
    enabled: { type: Boolean, default: true },
    lastIngestion: { type: Date },
    lastFailure: { type: Date },
    lastError: { type: String },
    consecutiveFailures: { type: Number, default: 0 },
    totalArticlesIngested: { type: Number, default: 0 },
    accuracyHistory: [
        {
            date: { type: Date, required: true },
            score: { type: Number, required: true, min: 0, max: 100 },
            articlesPublished: { type: Number, required: true, min: 0 },
            correctionsIssued: { type: Number, required: true, min: 0 },
        },
    ],
    correctionRate: { type: Number, default: 0, min: 0, max: 1 },
    editorialStandards: { type: Number, default: 50, min: 0, max: 100 },
    lastUpdated: { type: Date, default: Date.now },
}, {
    timestamps: true,
});
// Index for reputation-based queries
SourceSchema.index({ reputation: -1, credibilityScore: -1 });
// Method to update reputation based on accuracy
SourceSchema.methods.updateReputation = function () {
    if (this.accuracyHistory.length === 0)
        return;
    const recentHistory = this.accuracyHistory.slice(-10);
    const avgScore = recentHistory.reduce((sum, h) => sum + h.score, 0) / recentHistory.length;
    this.reputation = Math.round(avgScore);
    this.lastUpdated = new Date();
};
exports.default = mongoose_1.default.model('Source', SourceSchema);
