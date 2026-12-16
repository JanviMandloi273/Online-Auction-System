
import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate, Link } from "react-router-dom";

const getToken = () =>
    document.cookie
        .split("; ")
        .find((row) => row.startsWith("jwt="))
        ?.split("=")[1];

const BidForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [auctionItem, setAuctionItem] = useState(null);
    const [user, setUser] = useState(null);
    const [bidAmount, setBidAmount] = useState("");
    const [highestBid, setHighestBid] = useState(0);
    const [buyerDeclarationAccepted, setBuyerDeclarationAccepted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [warning, setWarning] = useState("");

    const token = getToken();
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    const formatRupees = (amount) =>
        `₹${Number(amount || 0).toLocaleString("en-IN")}`;

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [auctionRes, profileRes, bidsRes] = await Promise.all([
                    axios.get(`/api/auctions/${id}`, { headers }),
                    axios.post("/api/users/profile", {}, { headers }),
                    axios.get(`/api/bids/${id}`, { headers }),
                ]);

                const item = auctionRes.data;
                const currentUser = profileRes.data;
                const bids = bidsRes.data || [];

                const highest =
                    bids.length > 0
                        ? Math.max(
                            Number(item.startingBid),
                            ...bids.map((bid) => Number(bid.bidAmount))
                        )
                        : Number(item.startingBid);

                setAuctionItem(item);
                setUser(currentUser);
                setHighestBid(highest);
                setBidAmount(String(highest + 1));
            } catch (err) {
                console.error("Bid form loading error:", err);
                setError(
                    err.response?.data?.message ||
                    "Unable to load auction details. Please login again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setWarning("");

        if (!auctionItem || !user) {
            setError("Auction information is not available.");
            return;
        }

        if (!buyerDeclarationAccepted) {
            setError("Please accept the Buyer Declaration before placing your bid.");
            return;
        }

        const sellerId =
            typeof auctionItem.createdBy === "object"
                ? auctionItem.createdBy?._id
                : auctionItem.createdBy;

        const userId = user._id || user.id;

        if (sellerId?.toString() === userId?.toString()) {
            setError("You cannot bid on your own auction.");
            return;
        }

        if (new Date(auctionItem.endDate) <= new Date()) {
            setError("This auction has already ended.");
            return;
        }

        const amount = Number(bidAmount);

        if (!Number.isFinite(amount) || amount <= highestBid) {
            setError(
                `Your bid must be higher than ${formatRupees(highestBid)}.`
            );
            return;
        }

        setSubmitting(true);

        try {
            const res = await axios.post(
                "/api/bids",
                {
                    auctionItemId: id,
                    bidAmount: amount,
                    buyerDeclarationAccepted: true,
                },
                { headers }
            );

            setHighestBid(amount);
            setSuccess(res.data.message || "Bid placed successfully!");

            if (res.data.warning) {
                setWarning(
                    "Warning: Your bid has been flagged as unusually high. It was accepted, but marked as suspicious."
                );
            }

            setTimeout(() => navigate(`/auction/${id}`), 1800);
        } catch (err) {
            console.error("Bid submission error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to place bid. Please try again."
            );

            if (err.response?.data?.currentHighestBid) {
                const latestHighest =
                    Number(err.response.data.currentHighestBid);

                setHighestBid(latestHighest);
                setBidAmount(String(latestHighest + 1));
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-pink-50">
                <p className="text-xl font-bold text-purple-600 animate-pulse">
                    Loading bid form...
                </p>
            </div>
        );
    }

    if (error && (!auctionItem || !user)) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-purple-50">
                <div className="bg-white p-8 rounded-2xl shadow-lg text-center">
                    <p className="mb-4 text-red-500">{error}</p>
                    <Link to="/auctions" className="text-purple-600 font-bold">
                        Back to Auctions
                    </Link>
                </div>
            </div>
        );
    }

    if (!auctionItem || !user) {
        return <p className="text-center text-gray-600">Auction unavailable.</p>;
    }

    const sellerId =
        typeof auctionItem.createdBy === "object"
            ? auctionItem.createdBy?._id
            : auctionItem.createdBy;

    const userId = user._id || user.id;
    const isSeller = sellerId?.toString() === userId?.toString();
    const isEnded = new Date(auctionItem.endDate) <= new Date();

    if (isSeller || isEnded) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 px-4">
                <div className="max-w-lg w-full bg-white rounded-3xl shadow-xl p-8 text-center border border-purple-100">
                    <div className="text-5xl mb-4">
                        {isSeller ? "🛑" : "⏰"}
                    </div>
                    <h2 className="text-3xl font-extrabold text-purple-700 mb-4">
                        {isSeller ? "Seller Cannot Bid" : "Auction Ended"}
                    </h2>
                    <p className="text-gray-600 mb-6">
                        {isSeller
                            ? "You cannot place bids on your own auction."
                            : "This auction is no longer accepting bids."}
                    </p>
                    <Link
                        to={`/auction/${id}`}
                        className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-xl font-bold hover:shadow-lg transition"
                    >
                        View Auction
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-12 px-4">
            <div className="max-w-xl mx-auto">

                <div className="text-center mb-8">
                    <div className="inline-block px-4 py-2 rounded-full bg-purple-100 text-purple-700 font-bold text-sm mb-3">
                        🔨 BidBud Live Bidding
                    </div>

                    <h1 className="text-4xl font-extrabold bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-600 bg-clip-text text-transparent">
                        Place Your Bid
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Make your move and win your favorite product!
                    </p>
                </div>

                <div className="bg-white rounded-3xl shadow-2xl shadow-purple-200/50 overflow-hidden border border-purple-100">
                    <div className="h-2 bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500" />

                    <div className="p-6 sm:p-8">
                        <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-5 rounded-2xl mb-6">
                            <p className="text-sm font-semibold text-purple-600 mb-1">
                                PRODUCT
                            </p>
                            <h2 className="text-2xl font-bold text-gray-800">
                                {auctionItem.title}
                            </h2>
                            <p className="text-gray-500 mt-2">
                                {auctionItem.brand} {auctionItem.model}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-green-50 border border-green-100 p-4 rounded-xl">
                                <p className="text-sm text-green-700 font-semibold">
                                    Starting Bid
                                </p>
                                <p className="text-xl font-extrabold text-green-600 mt-1">
                                    {formatRupees(auctionItem.startingBid)}
                                </p>
                            </div>

                            <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
                                <p className="text-sm text-indigo-700 font-semibold">
                                    Highest Bid
                                </p>
                                <p className="text-xl font-extrabold text-indigo-600 mt-1">
                                    {formatRupees(highestBid)}
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <label
                                htmlFor="bidAmount"
                                className="block mb-2 font-bold text-gray-700"
                            >
                                Enter Your Bid (₹)
                            </label>

                            <input
                                type="number"
                                id="bidAmount"
                                value={bidAmount}
                                onChange={(e) => setBidAmount(e.target.value)}
                                min={highestBid + 1}
                                step="1"
                                required
                                className="w-full p-4 mb-3 text-gray-800 bg-white border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400"
                                placeholder={`Enter more than ${highestBid}`}
                            />

                            <p className="mb-5 text-sm text-gray-500">
                                Your bid must be greater than{" "}
                                <strong>{formatRupees(highestBid)}</strong>.
                            </p>

                            {/* Buyer Declaration */}
                            <div className="mb-5 p-4 bg-purple-50 border border-purple-200 rounded-xl">
                                <h3 className="font-bold text-purple-800 mb-3">
                                    Buyer Declaration
                                </h3>

                                <label className="flex items-start gap-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={buyerDeclarationAccepted}
                                        onChange={(e) => {
                                            setBuyerDeclarationAccepted(e.target.checked);
                                            setError("");
                                        }}
                                        className="mt-1 w-5 h-5 accent-purple-600 cursor-pointer flex-shrink-0"
                                    />

                                    <span className="text-sm leading-6 text-gray-700">
                                        I understand that placing a bid is a serious commitment to purchase the item. If I win the auction, I agree to complete the purchase according to the auction rules. I will place a bid only if I genuinely intend to buy the item.
                                    </span>
                                </label>

                                <p className="text-xs text-gray-500 mt-3">
                                    You must accept this declaration before submitting your bid.
                                </p>
                            </div>

                            {error && (
                                <div className="p-4 mb-4 text-red-700 bg-red-50 border border-red-200 rounded-xl">
                                    ⚠️ {error}
                                </div>
                            )}

                            {success && (
                                <div className="p-4 mb-4 text-green-700 bg-green-50 border border-green-200 rounded-xl">
                                    ✅ {success}
                                </div>
                            )}

                            {warning && (
                                <div className="p-4 mb-4 text-yellow-800 bg-yellow-50 border border-yellow-200 rounded-xl">
                                    ⚠️ {warning}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full p-4 font-extrabold text-white text-lg bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-600 rounded-xl hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50"
                            >
                                {submitting ? "⏳ Placing Bid..." : "🚀 Submit Bid"}
                            </button>
                        </form>

                        <Link
                            to={`/auction/${id}`}
                            className="block mt-5 text-center font-semibold text-purple-600 hover:text-pink-600 transition"
                        >
                            ← Cancel and Return
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BidForm;
