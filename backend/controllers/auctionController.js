
const AuctionItem = require("../models/AuctionItem");
const Bid = require("../models/Bid");
const User = require("../models/User");

// CREATE AUCTION
const createAuctionItem = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            brand,
            model,
            specifications,
            condition,
            ageYears,
            purchaseDate,
            reasonForSelling,
            startingBid,
            endDate,
            aiRecommendation,
        } = req.body;

        const userId = req.user._id;

        const allowedCategories = ["Laptop", "Smartphone", "Smart TV"];
        const allowedConditions = ["New", "Like New", "Good", "Fair"];

        if (!title?.trim() || !description?.trim() || !brand?.trim() || !model?.trim()) {
            return res.status(400).json({
                message: "Title, description, brand and model are required",
            });
        }

        if (!allowedCategories.includes(category)) {
            return res.status(400).json({ message: "Invalid product category" });
        }

        if (!allowedConditions.includes(condition)) {
            return res.status(400).json({ message: "Invalid product condition" });
        }

        if (
            !specifications ||
            typeof specifications !== "object" ||
            Array.isArray(specifications)
        ) {
            return res.status(400).json({
                message: "Product specifications are required",
            });
        }

        if (!Number.isFinite(Number(ageYears)) || Number(ageYears) < 0) {
            return res.status(400).json({
                message: "Valid product age is required",
            });
        }

        // Validate Purchase Date
        const purchaseDateValue = new Date(purchaseDate);

        const today = new Date();
        today.setHours(23, 59, 59, 999);

        if (
            !purchaseDate ||
            isNaN(purchaseDateValue.getTime()) ||
            purchaseDateValue > today
        ) {
            return res.status(400).json({
                message: "Valid purchase date is required. Future dates are not allowed.",
            });
        }

        // Validate Reason for Selling
        if (
            typeof reasonForSelling !== "string" ||
            !reasonForSelling.trim()
        ) {
            return res.status(400).json({
                message: "Reason for selling is required",
            });
        }

        if (!Number.isFinite(Number(startingBid)) || Number(startingBid) <= 0) {
            return res.status(400).json({
                message: "Valid starting bid is required",
            });
        }

        // AI analysis is compulsory before publishing
        if (
            typeof aiRecommendation !== "string" ||
            !aiRecommendation.trim()
        ) {
            return res.status(400).json({
                message: "AI market analysis is required before publishing the auction.",
            });
        }

        const newDate = new Date(endDate);

        if (!endDate || isNaN(newDate.getTime()) || newDate <= new Date()) {
            return res.status(400).json({
                message: "Valid future auction end date is required",
            });
        }

        const auctionItem = await AuctionItem.create({
            title: title.trim(),
            description: description.trim(),
            category,
            brand: brand.trim(),
            model: model.trim(),
            specifications,
            condition,
            ageYears: Number(ageYears),
            purchaseDate: purchaseDateValue,
            reasonForSelling: reasonForSelling.trim(),
            startingBid: Number(startingBid),
            endDate: newDate,
            createdBy: userId,
            status: "Active",
            isArchived: false,
            marketAnalysis: {
                aiRecommendation: aiRecommendation.trim(),
                analyzedAt: new Date(),
            },
        });

        return res.status(201).json({
            message: "Auction item created successfully",
            auctionItem,
            aiAnalysisAvailable: true,
        });
    } catch (error) {
        console.error("Create Auction Error:", error);
        return res.status(500).json({ message: error.message });
    }
};


// GET ALL PUBLIC AUCTIONS
const getAuctionItems = async (req, res) => {
    try {
        // Update expired active auctions
        await AuctionItem.updateMany(
            {
                endDate: { $lte: new Date() },
                status: "Active",
            },
            {
                $set: {
                    status: "Ended",
                    updatedAt: new Date(),
                },
            }
        );

        // Hide archived auctions from public list
        const auctionItems = await AuctionItem.find({
            isArchived: { $ne: true },
        }).sort({ createdAt: -1 });

        return res.status(200).json(auctionItems);
    } catch (error) {
        console.error("Get Auctions Error:", error);
        return res.status(500).json({ message: error.message });
    }
};


// GET SINGLE AUCTION
const getAuctionItemById = async (req, res) => {
    try {
        const { id } = req.params;

        // Fetch auction along with seller details
        const auctionItem = await AuctionItem.findById(id)
            .populate("createdBy", "username name email");

        if (!auctionItem || auctionItem.isArchived) {
            return res.status(404).json({
                message: "Auction item not found",
            });
        }

        // Update status if auction has ended
        if (
            auctionItem.status === "Active" &&
            new Date(auctionItem.endDate) <= new Date()
        ) {
            auctionItem.status = "Ended";
            auctionItem.updatedAt = new Date();
            await auctionItem.save();
        }

        return res.status(200).json(auctionItem);
    } catch (error) {
        console.error("Get Auction Error:", error);
        return res.status(500).json({ message: error.message });
    }
};


// GET AUCTIONS CREATED BY LOGGED-IN USER
const getAuctionItemsByUser = async (req, res) => {
    try {
        const auctionItems = await AuctionItem.find({
            createdBy: req.user._id,
        }).sort({ createdAt: -1 });

        return res.status(200).json({ auctionItems });
    } catch (error) {
        console.error("Get User Auctions Error:", error);
        return res.status(500).json({ message: error.message });
    }
};


// UPDATE AUCTION
const updateAuctionItem = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id.toString();

        const auctionItem = await AuctionItem.findById(id);

        if (!auctionItem || auctionItem.isArchived) {
            return res.status(404).json({
                message: "Auction item not found",
            });
        }

        if (auctionItem.createdBy.toString() !== userId) {
            return res.status(403).json({
                message: "You can only edit your own auction",
            });
        }

        if (
            auctionItem.status !== "Active" ||
            new Date(auctionItem.endDate) <= new Date()
        ) {
            return res.status(400).json({
                message: "Ended auctions cannot be edited",
            });
        }

        const {
            title,
            description,
            category,
            brand,
            model,
            specifications,
            condition,
            ageYears,
            purchaseDate,
            reasonForSelling,
            startingBid,
            endDate,
        } = req.body;

        // Starting bid cannot be changed after publishing
        if (
            startingBid !== undefined &&
            Number(startingBid) !== Number(auctionItem.startingBid)
        ) {
            return res.status(400).json({
                message: "Starting bid cannot be changed after publication",
            });
        }

        if (
            category &&
            !["Laptop", "Smartphone", "Smart TV"].includes(category)
        ) {
            return res.status(400).json({
                message: "Invalid product category",
            });
        }

        if (
            condition &&
            !["New", "Like New", "Good", "Fair"].includes(condition)
        ) {
            return res.status(400).json({
                message: "Invalid product condition",
            });
        }

        if (ageYears !== undefined) {
            if (!Number.isFinite(Number(ageYears)) || Number(ageYears) < 0) {
                return res.status(400).json({
                    message: "Invalid product age",
                });
            }
        }

        // Update Purchase Date if provided
        if (purchaseDate !== undefined) {
            const updatedPurchaseDate = new Date(purchaseDate);

            const today = new Date();
            today.setHours(23, 59, 59, 999);

            if (
                !purchaseDate ||
                isNaN(updatedPurchaseDate.getTime()) ||
                updatedPurchaseDate > today
            ) {
                return res.status(400).json({
                    message: "Valid purchase date is required. Future dates are not allowed.",
                });
            }

            auctionItem.purchaseDate = updatedPurchaseDate;
        }

        // Update Reason for Selling if provided
        if (reasonForSelling !== undefined) {
            if (
                typeof reasonForSelling !== "string" ||
                !reasonForSelling.trim()
            ) {
                return res.status(400).json({
                    message: "Reason for selling cannot be empty",
                });
            }

            auctionItem.reasonForSelling = reasonForSelling.trim();
        }

        if (endDate !== undefined) {
            const updatedEndDate = new Date(endDate);

            if (
                isNaN(updatedEndDate.getTime()) ||
                updatedEndDate <= new Date()
            ) {
                return res.status(400).json({
                    message: "Auction end date must be in the future",
                });
            }

            auctionItem.endDate = updatedEndDate;
        }

        auctionItem.title = title ?? auctionItem.title;
        auctionItem.description = description ?? auctionItem.description;
        auctionItem.category = category ?? auctionItem.category;
        auctionItem.brand = brand ?? auctionItem.brand;
        auctionItem.model = model ?? auctionItem.model;
        auctionItem.specifications =
            specifications ?? auctionItem.specifications;
        auctionItem.condition = condition ?? auctionItem.condition;
        auctionItem.ageYears =
            ageYears !== undefined ? Number(ageYears) : auctionItem.ageYears;

        auctionItem.updatedAt = new Date();

        await auctionItem.save();

        return res.status(200).json({
            message: "Auction updated successfully",
            auctionItem,
        });
    } catch (error) {
        console.error("Update Auction Error:", error);
        return res.status(500).json({ message: error.message });
    }
};


// ARCHIVE AUCTION (DO NOT DELETE BID HISTORY)
const deleteAuctionItem = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id.toString();

        const auctionItem = await AuctionItem.findById(id);

        if (!auctionItem) {
            return res.status(404).json({
                message: "Auction item not found",
            });
        }

        if (auctionItem.createdBy.toString() !== userId) {
            return res.status(403).json({
                message: "You can only archive your own auction",
            });
        }

        auctionItem.isArchived = true;
        auctionItem.updatedAt = new Date();

        await auctionItem.save();

        return res.status(200).json({
            message: "Auction archived successfully. Bid history has been preserved.",
        });
    } catch (error) {
        console.error("Archive Auction Error:", error);
        return res.status(500).json({ message: error.message });
    }
};


// GET AUCTION WINNER
const getAuctionWinner = async (req, res) => {
    try {
        const { id } = req.params;

        const auctionItem = await AuctionItem.findById(id);

        if (!auctionItem) {
            return res.status(404).json({
                winner: "",
                message: "Auction item not found",
            });
        }

        if (new Date(auctionItem.endDate) > new Date()) {
            return res.status(400).json({
                winner: "",
                message: "Auction has not ended yet",
            });
        }

        const bids = await Bid.find({ auctionItemId: id });

        // No bids: mark auction Unsold
        if (bids.length === 0) {
            auctionItem.status = "Unsold";
            auctionItem.updatedAt = new Date();
            await auctionItem.save();

            return res.status(200).json({
                winner: "",
                message: "Auction ended without bids. Item is unsold.",
                status: "Unsold",
            });
        }

        const highestBid = bids.reduce(
            (max, bid) =>
                bid.bidAmount > max.bidAmount ? bid : max,
            bids[0]
        );

        const winner = await User.findById(highestBid.userId).select("-password");

        if (!winner) {
            return res.status(404).json({
                winner: "",
                message: "Winner not found",
            });
        }

        auctionItem.status = "Sold";
        auctionItem.updatedAt = new Date();
        await auctionItem.save();

        return res.status(200).json({
            winner,
            winningBid: highestBid.bidAmount,
            status: "Sold",
        });
    } catch (error) {
        console.error("Get Auction Winner Error:", error);
        return res.status(500).json({ message: error.message });
    }
};


// GET AUCTIONS WON BY LOGGED-IN USER
const getAuctionsWonByUser = async (req, res) => {
    try {
        const userId = req.user._id.toString();

        const bidsByUser = await Bid.find({ userId });

        const auctionIds = [
            ...new Set(
                bidsByUser.map((bid) => bid.auctionItemId.toString())
            ),
        ];

        const wonAuctions = [];

        for (const auctionItemId of auctionIds) {
            const auctionItem = await AuctionItem.findById(auctionItemId);

            if (!auctionItem) continue;

            if (new Date(auctionItem.endDate) > new Date()) continue;

            const bids = await Bid.find({ auctionItemId });

            if (bids.length === 0) continue;

            const winningBid = bids.reduce(
                (max, bid) =>
                    bid.bidAmount > max.bidAmount ? bid : max,
                bids[0]
            );

            if (winningBid.userId.toString() === userId) {
                wonAuctions.push({
                    auctionId: auctionItemId,
                    title: auctionItem.title,
                    description: auctionItem.description,
                    winningBid: winningBid.bidAmount,
                    endDate: auctionItem.endDate,
                    status: "Sold",
                });
            }
        }

        return res.status(200).json({ wonAuctions });
    } catch (error) {
        console.error("Get Won Auctions Error:", error);
        return res.status(500).json({ message: error.message });
    }
};


module.exports = {
    createAuctionItem,
    getAuctionItems,
    updateAuctionItem,
    deleteAuctionItem,
    getAuctionItemById,
    getAuctionItemsByUser,
    getAuctionWinner,
    getAuctionsWonByUser,
};
