
const mongoose = require("mongoose");

const marketReferenceSchema = new mongoose.Schema({
    category: {
        type: String,
        required: true,
        enum: ["Laptop", "Smartphone", "Smart TV"]
    },

    brand: {
        type: String,
        required: true
    },

    model: {
        type: String,
        required: true
    },

    condition: {
        type: String,
        required: true,
        enum: ["New", "Like New", "Good", "Fair"]
    },

    // New product online reference price
    newOnlinePrice: {
        type: Number,
        min: 1
    },

    // Estimated used product resale price
    usedResaleEstimate: {
        type: Number,
        min: 1
    },

    currency: {
        type: String,
        default: "INR"
    },

    screenSize: String,
    resolution: String,

    dataStatus: {
        type: String,
        default: "demo"
    },

    source: String,
    lastUpdated: String

}, {
    collection: "marketreferences"
});

module.exports = mongoose.model(
    "MarketReference",
    marketReferenceSchema
);
