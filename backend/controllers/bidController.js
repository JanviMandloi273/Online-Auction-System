
const Bid = require("../models/Bid");
const AuctionItem = require("../models/AuctionItem");

// Place a bid
const placeBid = async (req, res) => {
    try {
        const {
            auctionItemId,
            bidAmount,
            buyerDeclarationAccepted,
        } = req.body;

        const userId = req.user._id;

        // Buyer declaration is compulsory
        if (buyerDeclarationAccepted !== true) {
            return res.status(400).json({
                message: "Please accept the Buyer Declaration before placing your bid.",
            });
        }

        // Validate auction ID
        if (!auctionItemId) {
            return res.status(400).json({
                message: "Auction ID is required",
            });
        }

        // Validate bid amount
        const amount = Number(bidAmount);

        if (!Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({
                message: "Please enter a valid bid amount",
            });
        }

        // Find auction
        const auctionItem = await AuctionItem.findById(auctionItemId);

        if (!auctionItem || auctionItem.isArchived) {
            return res.status(404).json({
                message: "Auction not found",
            });
        }

        // Seller cannot bid on own auction
        if (auctionItem.createdBy.toString() === userId.toString()) {
            return res.status(403).json({
                message: "You cannot bid on your own auction",
            });
        }

        // Auction must not be expired
        if (
            new Date(auctionItem.endDate) <= new Date() ||
            auctionItem.status !== "Active"
        ) {
            return res.status(400).json({
                message: "This auction has ended",
            });
        }

        // Get all bids for this auction
        const allBids = await Bid.find({ auctionItemId });

        // Calculate current highest bid
        const currentHighestBid = allBids.length > 0
            ? Math.max(
                auctionItem.startingBid,
                ...allBids.map((bid) => bid.bidAmount)
            )
            : auctionItem.startingBid;

        // Bid must be higher than current highest bid
        if (amount <= currentHighestBid) {
            return res.status(400).json({
                message: `Your bid must be higher than ₹${currentHighestBid}`,
                currentHighestBid,
            });
        }

        // Find this user's previous bid
        let userBid = await Bid.findOne({
            auctionItemId,
            userId,
        });

        // Detect suspicious bidding
        const suspiciousBid = amount >= currentHighestBid * 2;

        if (userBid) {
            // Save previous bid in history
            userBid.bidHistory.push({
                bidAmount: userBid.bidAmount,
                createdAt: userBid.createdAt,
            });

            userBid.bidAmount = amount;
            userBid.createdAt = new Date();

            await userBid.save();
        } else {
            // Create first bid for this user
            userBid = await Bid.create({
                auctionItemId,
                userId,
                bidAmount: amount,
                createdAt: new Date(),
                bidHistory: [],
            });
        }

        return res.status(201).json({
            success: true,
            message: suspiciousBid
                ? "Bid placed, but this unusually high bid has been flagged as suspicious."
                : "Bid placed successfully",
            warning: suspiciousBid,
            currentHighestBid: amount,
            bid: userBid,
        });

    } catch (error) {
        console.error("Place Bid Error:", error);

        return res.status(500).json({
            message: "Failed to place bid",
        });
    }
};


// Get all bids for an auction
const getBidHistory = async (req, res) => {
    try {
        const { auctionItemId } = req.params;

        const bids = await Bid.find({ auctionItemId })
            .populate("userId", "username name")
            .sort({ bidAmount: -1 });

        return res.status(200).json(bids);
    } catch (error) {
        console.error("Get Bid History Error:", error);

        return res.status(500).json({
            message: "Failed to fetch bid history",
        });
    }
};


// Get bids placed by logged-in user
const getBidsByUser = async (req, res) => {
    try {
        const userId = req.user._id;

        const bids = await Bid.find({ userId })
            .populate("auctionItemId")
            .sort({ createdAt: -1 });

        return res.status(200).json(bids);
    } catch (error) {
        console.error("Get User Bids Error:", error);

        return res.status(500).json({
            message: "Failed to fetch your bids",
        });
    }
};


module.exports = {
    placeBid,
    getBidHistory,
    getBidsByUser,
};
