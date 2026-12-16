
const express = require("express");
const {
  createAuctionItem,
  getAuctionItems,
  updateAuctionItem,
  deleteAuctionItem,
  getAuctionItemById,
  getAuctionItemsByUser,
  getAuctionWinner,
  getAuctionsWonByUser,
} = require("../controllers/auctionController");

const { analyzeProduct } = require("../services/geminiService");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// AI Market Price Analysis
router.post("/analyze-market", authMiddleware, async (req, res) => {
  try {
    const result = await analyzeProduct(req.body);

    res.status(200).json({
      success: true,
      analysis: result,
    });
  } catch (error) {
    console.error("Market Analysis Error:", error);
    res.status(500).json({
      success: false,
      message: "AI market analysis failed. Please try again.",
    });
  }
});

router.route("/").get(getAuctionItems).post(authMiddleware, createAuctionItem);
router.post("/user", authMiddleware, getAuctionItemsByUser);
router.get("/winner/:id", authMiddleware, getAuctionWinner);
router.post("/won", authMiddleware, getAuctionsWonByUser);

router
  .route("/:id")
  .get(authMiddleware, getAuctionItemById)
  .put(authMiddleware, updateAuctionItem)
  .delete(authMiddleware, deleteAuctionItem);

module.exports = router;
