
const mongoose = require("mongoose");

const auctionItemSchema = mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },

    description: {
        type: String,
        required: true,
    },

    category: {
        type: String,
        enum: ["Laptop", "Smartphone", "Smart TV"],
        required: true,
    },

    brand: {
        type: String,
        required: true,
    },

    model: {
        type: String,
        required: true,
    },

    specifications: {
        type: mongoose.Schema.Types.Mixed,
        required: true,
    },

    condition: {
        type: String,
        enum: ["New", "Like New", "Good", "Fair"],
        required: true,
    },

    ageYears: {
        type: Number,
        required: true,
        min: 0,
    },

    // Product purchase details
    purchaseDate: {
        type: Date,
        default: null,
    },

    reasonForSelling: {
        type: String,
        trim: true,
        default: null,
    },

    startingBid: {
        type: Number,
        required: true,
        min: 1,
    },

    endDate: {
        type: Date,
        required: true,
    },

    // Auction lifecycle status
    status: {
        type: String,
        enum: ["Active", "Ended", "Sold", "Unsold"],
        default: "Active",
    },

    // Seller can archive auction without deleting bid records
    isArchived: {
        type: Boolean,
        default: false,
    },

    marketAnalysis: {
        aiRecommendation: {
            type: String,
            default: null,
        },

        recommendedStartingBid: {
            type: Number,
            default: null,
        },

        comparableProducts: {
            type: [mongoose.Schema.Types.Mixed],
            default: [],
        },

        analyzedAt: {
            type: Date,
            default: null,
        },
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    createdAt: {
        type: Date,
        default: Date.now,
    },

    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model("AuctionItem", auctionItemSchema);
