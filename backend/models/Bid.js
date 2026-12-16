
const mongoose = require("mongoose");

const bidSchema = mongoose.Schema({
    auctionItemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "AuctionItem",
        required: true,
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    bidAmount: {
        type: Number,
        required: true,
    },

    createdAt: {
        type: Date,
        default: Date.now,
    },

    // AI Suspicious Bid Detection ke liye bidding history
    bidHistory: [
        {
            bidAmount: {
                type: Number,
                required: true,
            },

            createdAt: {
                type: Date,
                default: Date.now,
            },
        },
    ],
});

module.exports = mongoose.model("Bid", bidSchema);
