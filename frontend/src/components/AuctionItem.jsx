
import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link, useNavigate } from "react-router-dom";
import "./AuctionItem.css";

const ITEMS_PER_PAGE = 10;

const getToken = () =>
    document.cookie
        .split("; ")
        .find((row) => row.startsWith("jwt="))
        ?.split("=")[1];

const AuctionItem = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [auctionItem, setAuctionItem] = useState(null);
    const [user, setUser] = useState(null);
    const [bids, setBids] = useState([]);
    const [winner, setWinner] = useState(null);
    const [winnerMessage, setWinnerMessage] = useState("");

    const [countdown, setCountdown] = useState({
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
    });

    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [loadingBids, setLoadingBids] = useState(true);
    const [error, setError] = useState("");
    const [actionLoading, setActionLoading] = useState(false);

    const token = getToken();
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    const formatRupees = (amount) =>
        `₹${Number(amount || 0).toLocaleString("en-IN")}`;

    // Fetch auction and user profile
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError("");

            try {
                const [auctionRes, profileRes] = await Promise.all([
                    axios.get(`/api/auctions/${id}`, { headers }),
                    axios.post("/api/users/profile", {}, { headers }),
                ]);

                setAuctionItem(auctionRes.data);
                setUser(profileRes.data);
            } catch (err) {
                console.error("Auction/profile fetch error:", err);
                setError(
                    err.response?.data?.message ||
                    "Unable to load auction. Please login again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    // Fetch bid history
    useEffect(() => {
        const fetchBids = async () => {
            setLoadingBids(true);

            try {
                const res = await axios.get(`/api/bids/${id}`, { headers });

                const sortedBids = [...res.data].sort(
                    (a, b) => b.bidAmount - a.bidAmount
                );

                setBids(sortedBids);
                setCurrentPage(1);
            } catch (err) {
                console.error("Bid fetch error:", err);
                setBids([]);
            } finally {
                setLoadingBids(false);
            }
        };

        fetchBids();
    }, [id]);

    // Countdown timer
    useEffect(() => {
        if (!auctionItem) return;

        const updateCountdown = () => {
            const timeDiff =
                new Date(auctionItem.endDate).getTime() - Date.now();

            if (timeDiff <= 0) {
                setCountdown({
                    days: 0,
                    hours: 0,
                    minutes: 0,
                    seconds: 0,
                });
                return;
            }

            setCountdown({
                days: Math.floor(timeDiff / (1000 * 60 * 60 * 24)),
                hours: Math.floor(
                    (timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
                ),
                minutes: Math.floor(
                    (timeDiff % (1000 * 60 * 60)) / (1000 * 60)
                ),
                seconds: Math.floor((timeDiff % (1000 * 60)) / 1000),
            });
        };

        updateCountdown();

        const interval = setInterval(updateCountdown, 1000);

        return () => clearInterval(interval);
    }, [auctionItem]);

    const isAuctionEnded =
        auctionItem &&
        new Date(auctionItem.endDate).getTime() <= Date.now();

    // Fetch winner after auction ends
    useEffect(() => {
        if (!auctionItem || !isAuctionEnded) return;

        const fetchWinner = async () => {
            try {
                const res = await axios.get(
                    `/api/auctions/winner/${id}`,
                    { headers }
                );

                setWinner(res.data.winner || null);
                setWinnerMessage(res.data.message || "");
            } catch (err) {
                console.error("Winner fetch error:", err);
                setWinner(null);
                setWinnerMessage(
                    err.response?.data?.message || "Winner unavailable"
                );
            }
        };

        fetchWinner();
    }, [id, auctionItem, isAuctionEnded]);

    // Archive auction
    const handleArchive = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to archive this auction?"
        );

        if (!confirmed) return;

        setActionLoading(true);

        try {
            await axios.delete(`/api/auctions/${id}`, { headers });

            alert("Auction archived successfully.");
            navigate("/profile");
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to archive auction."
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handlePageChange = (page, totalPages) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    // Loading screen
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
                <div className="text-center bg-white p-10 rounded-3xl shadow-xl">
                    <div className="text-6xl mb-4 animate-bounce">
                        🔨
                    </div>

                    <p className="text-xl font-extrabold text-purple-700">
                        Loading auction...
                    </p>

                    <p className="text-sm text-gray-500 mt-2">
                        Please wait a moment
                    </p>
                </div>
            </div>
        );
    }

    // Error screen
    if (error || !auctionItem || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 px-4">
                <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-xl text-center max-w-md w-full border border-purple-100">
                    <div className="text-5xl mb-4">😕</div>

                    <h2 className="text-2xl font-extrabold text-gray-800 mb-3">
                        Oops!
                    </h2>

                    <p className="text-red-500 mb-6">
                        {error || "Auction could not be loaded."}
                    </p>

                    <Link
                        to="/auctions"
                        className="inline-block px-6 py-3 rounded-xl text-white font-bold bg-gradient-to-r from-purple-600 to-pink-500 hover:shadow-lg transition"
                    >
                        ← Back to Auctions
                    </Link>
                </div>
            </div>
        );
    }

    // Seller information
    const seller =
        typeof auctionItem.createdBy === "object"
            ? auctionItem.createdBy
            : null;

    const sellerName = seller?.username || "Seller";

    const sellerId =
        typeof auctionItem.createdBy === "object"
            ? auctionItem.createdBy?._id
            : auctionItem.createdBy;

    const currentUserId = user._id || user.id;

    const isSeller =
        sellerId?.toString() === currentUserId?.toString();

    const highestBid =
        bids.length > 0
            ? Math.max(
                auctionItem.startingBid,
                ...bids.map((bid) => Number(bid.bidAmount))
            )
            : Number(auctionItem.startingBid);

    const totalPages = Math.ceil(bids.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

    const paginatedBids = bids.slice(
        startIndex,
        startIndex + ITEMS_PER_PAGE
    );

    const productImage =
        auctionItem.image ||
        auctionItem.imageUrl ||
        auctionItem.productImage ||
        auctionItem.photo;

    const auctionStatus = isAuctionEnded
        ? auctionItem.status === "Sold" || winner
            ? "Sold"
            : auctionItem.status === "Unsold"
                ? "Unsold"
                : bids.length > 0
                    ? "Ended"
                    : "Unsold"
        : "Active";

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-8 sm:py-12 px-4">
            <div className="max-w-5xl mx-auto">

                {/* Back button */}
                <Link
                    to="/auctions"
                    className="inline-flex items-center gap-2 mb-6 px-5 py-3 bg-white text-purple-700 font-bold rounded-xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all border border-purple-100"
                >
                    <span>←</span>
                    Back to Auctions
                </Link>

                {/* Main auction card */}
                <div className="bg-white rounded-3xl shadow-2xl shadow-purple-200/40 overflow-hidden border border-purple-100">

                    {/* Top gradient */}
                    <div className="h-2 bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500" />

                    <div className="p-5 sm:p-8 lg:p-10">

                        {/* Title and status */}
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8">
                            <div className="flex-1">
                                <div className="inline-block px-4 py-1.5 rounded-full bg-purple-100 text-purple-700 text-sm font-bold mb-3">
                                    ✨ {auctionItem.category || "Electronics"}
                                </div>

                                <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-800 leading-tight">
                                    {auctionItem.title}
                                </h1>

                                <p className="text-gray-500 mt-3 text-lg">
                                    {auctionItem.brand} {auctionItem.model}
                                </p>
                            </div>

                            <span
                                className={`px-5 py-2 rounded-full font-bold text-sm flex items-center gap-2 ${
                                    auctionStatus === "Active"
                                        ? "bg-green-100 text-green-700"
                                        : auctionStatus === "Sold"
                                            ? "bg-yellow-100 text-yellow-800"
                                            : "bg-gray-100 text-gray-600"
                                }`}
                            >
                                <span>●</span>
                                {auctionStatus}
                            </span>
                        </div>

                        {/* Product image */}
                        {productImage && (
                            <div className="mb-8 rounded-3xl p-5 sm:p-8 bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50 border border-purple-100">
                                <div className="flex justify-center items-center min-h-48">
                                    <img
                                        src={
                                            typeof productImage === "string"
                                                ? productImage
                                                : productImage.url
                                        }
                                        alt={auctionItem.title}
                                        className="object-contain w-full max-h-96 rounded-2xl"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Description */}
                        <div className="mb-8 p-6 sm:p-7 rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100">
                            <h2 className="text-xl sm:text-2xl font-extrabold text-purple-800 mb-4">
                                📝 Product Description
                            </h2>

                            <p className="text-gray-700 leading-7 whitespace-pre-wrap">
                                {auctionItem.description ||
                                    "No description provided."}
                            </p>
                        </div>

                        {/* Product details */}
                        <div className="mb-8 bg-white border border-gray-100 rounded-2xl p-6 sm:p-7 shadow-sm">
                            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-800 mb-5">
                                📦 Product Details
                            </h2>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {[
                                    ["Category", auctionItem.category, "📁"],
                                    ["Brand", auctionItem.brand, "🏷️"],
                                    ["Model", auctionItem.model, "📱"],
                                    ["Condition", auctionItem.condition, "✨"],
                                    [
                                        "Age",
                                        auctionItem.ageYears !== undefined &&
                                        auctionItem.ageYears !== null
                                            ? `${auctionItem.ageYears} years`
                                            : "N/A",
                                        "🕒",
                                    ],
                                    ["Seller Name", sellerName, "👤"],
                                ].map(([label, value, emoji]) => (
                                    <div
                                        key={label}
                                        className="p-4 rounded-xl bg-gradient-to-r from-gray-50 to-purple-50 border border-purple-50 hover:border-purple-200 transition"
                                    >
                                        <p className="text-sm text-gray-500 mb-1">
                                            {emoji} {label}
                                        </p>

                                        <p className="font-bold text-gray-800 text-lg">
                                            {value || "N/A"}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Specifications */}
                            {auctionItem.specifications &&
                                Object.keys(auctionItem.specifications).length > 0 && (
                                    <div className="mt-7">
                                        <h3 className="font-extrabold text-purple-700 text-lg mb-4">
                                            ⚙️ Specifications
                                        </h3>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {Object.entries(
                                                auctionItem.specifications
                                            ).map(([key, value]) => (
                                                <div
                                                    key={key}
                                                    className="p-4 rounded-xl bg-purple-50 border border-purple-100"
                                                >
                                                    <span className="font-bold text-gray-700">
                                                        {key.charAt(0).toUpperCase() +
                                                            key.slice(1)}
                                                        :
                                                    </span>{" "}

                                                    <span className="text-gray-600">
                                                        {String(value)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                        </div>

                        {/* Price cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
                            <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 text-white p-6 sm:p-7 rounded-2xl shadow-lg shadow-indigo-200">
                                <div className="absolute top-0 right-0 text-7xl opacity-10">
                                    💰
                                </div>

                                <p className="text-blue-100 font-semibold">
                                    Starting Bid
                                </p>

                                <p className="text-3xl sm:text-4xl font-extrabold mt-3">
                                    {formatRupees(auctionItem.startingBid)}
                                </p>
                            </div>

                            <div className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-pink-500 to-rose-500 text-white p-6 sm:p-7 rounded-2xl shadow-lg shadow-pink-200">
                                <div className="absolute top-0 right-0 text-7xl opacity-10">
                                    🔨
                                </div>

                                <p className="text-pink-100 font-semibold">
                                    Current Highest Bid
                                </p>

                                <p className="text-3xl sm:text-4xl font-extrabold mt-3">
                                    {formatRupees(highestBid)}
                                </p>
                            </div>
                        </div>

                        {/* Countdown */}
                        <div
                            className={`text-center mb-8 p-6 sm:p-8 rounded-3xl shadow-lg text-white ${
                                isAuctionEnded
                                    ? "bg-gradient-to-r from-red-500 to-orange-500"
                                    : "bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"
                            }`}
                        >
                            <h2 className="text-2xl sm:text-3xl font-extrabold mb-6">
                                {isAuctionEnded
                                    ? "⏰ Auction Ended"
                                    : "⏳ Time Remaining"}
                            </h2>

                            {!isAuctionEnded && (
                                <>
                                    <div className="countdown-grid">
                                        {Object.entries(countdown).map(
                                            ([unit, value]) => (
                                                <div
                                                    key={unit}
                                                    className="countdown-card"
                                                >
                                                    <div className="countdown-front">
                                                        {value < 10
                                                            ? `0${value}`
                                                            : value}
                                                    </div>

                                                    <div className="countdown-back">
                                                        {unit
                                                            .charAt(0)
                                                            .toUpperCase() +
                                                            unit.slice(1)}
                                                    </div>
                                                </div>
                                            )
                                        )}
                                    </div>

                                    <p className="text-sm text-white/80 mt-5">
                                        Hurry up! Place your bid before time runs out.
                                    </p>
                                </>
                            )}

                            {/* Winner */}
                            {isAuctionEnded && winner && (
                                <div className="p-6 mt-6 text-gray-800 bg-yellow-300 rounded-2xl shadow-md">
                                    <div className="text-4xl mb-2">🏆</div>

                                    <h3 className="text-2xl font-extrabold">
                                        Winner:{" "}
                                        {winner.username ||
                                            winner.name ||
                                            "User"}
                                    </h3>

                                    <p className="font-bold mt-3 text-lg">
                                        Winning Bid: {formatRupees(highestBid)}
                                    </p>
                                </div>
                            )}

                            {isAuctionEnded && !winner && (
                                <div className="p-5 mt-6 font-bold text-gray-800 bg-yellow-200 rounded-xl">
                                    {winnerMessage || "No Winner"}
                                </div>
                            )}
                        </div>

                        {/* Bid history */}
                        <div className="mb-8">
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                                <h2 className="text-2xl font-extrabold text-gray-800">
                                    💰 Bid History
                                </h2>

                                <span className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-bold text-sm">
                                    {bids.length} {bids.length === 1 ? "Bid" : "Bids"}
                                </span>
                            </div>

                            {loadingBids ? (
                                <div className="text-center p-8 bg-purple-50 rounded-2xl">
                                    <p className="text-purple-600 font-semibold">
                                        Loading bids...
                                    </p>
                                </div>
                            ) : paginatedBids.length > 0 ? (
                                <>
                                    <div className="space-y-3">
                                        {paginatedBids.map((bid, index) => (
                                            <div
                                                key={bid._id}
                                                className="flex flex-wrap justify-between items-center gap-4 p-4 sm:p-5 bg-gradient-to-r from-purple-50 via-pink-50 to-indigo-50 border border-purple-100 rounded-2xl hover:shadow-md hover:border-purple-200 transition"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-white font-extrabold text-lg shadow-md">
                                                        {startIndex + index + 1}
                                                    </div>

                                                    <div>
                                                        <p className="font-bold text-gray-800">
                                                            {bid.userId?.username ||
                                                                bid.userId?.name ||
                                                                "User"}
                                                        </p>

                                                        <p className="text-sm text-gray-500">
                                                            Bidder #{startIndex + index + 1}
                                                        </p>
                                                    </div>
                                                </div>

                                                <span className="text-xl font-extrabold text-purple-700">
                                                    {formatRupees(bid.bidAmount)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Pagination */}
                                    <div className="flex flex-wrap justify-between items-center gap-4 mt-6 p-4 bg-white rounded-2xl border border-purple-100">
                                        <button
                                            onClick={() =>
                                                handlePageChange(
                                                    currentPage - 1,
                                                    totalPages
                                                )
                                            }
                                            disabled={currentPage === 1}
                                            className="px-5 py-3 rounded-xl bg-purple-100 text-purple-700 font-bold disabled:opacity-40 hover:bg-purple-200 transition"
                                        >
                                            ← Previous
                                        </button>

                                        <span className="text-gray-600 font-semibold">
                                            Page {currentPage} of {totalPages || 1}
                                        </span>

                                        <button
                                            onClick={() =>
                                                handlePageChange(
                                                    currentPage + 1,
                                                    totalPages
                                                )
                                            }
                                            disabled={
                                                currentPage === totalPages ||
                                                totalPages === 0
                                            }
                                            className="px-5 py-3 rounded-xl bg-purple-100 text-purple-700 font-bold disabled:opacity-40 hover:bg-purple-200 transition"
                                        >
                                            Next →
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="text-center p-10 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl border border-purple-100">
                                    <div className="text-5xl mb-4">🪙</div>

                                    <h3 className="text-xl font-bold text-gray-700">
                                        No bids yet
                                    </h3>

                                    <p className="text-gray-500 mt-2">
                                        Be the first bidder and make an offer!
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Seller actions */}
                        {isSeller && (
                            <div className="flex flex-wrap justify-center gap-4 mt-8">
                                {!isAuctionEnded && (
                                    <Link
                                        to={`/auction/edit/${id}`}
                                        className="px-7 py-3.5 text-white font-bold bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl hover:shadow-lg hover:-translate-y-0.5 transition-all"
                                    >
                                        ✏️ Edit Auction
                                    </Link>
                                )}

                                <button
                                    onClick={handleArchive}
                                    disabled={actionLoading}
                                    className="px-7 py-3.5 text-white font-bold bg-gradient-to-r from-red-500 to-pink-600 rounded-xl hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50"
                                >
                                    {actionLoading
                                        ? "Archiving..."
                                        : "🗃️ Archive Auction"}
                                </button>
                            </div>
                        )}

                        {/* Buyer bid button */}
                        {!isSeller && !isAuctionEnded && (
                            <Link
                                to={`/auction/bid/${id}`}
                                className="block w-full text-center px-7 py-4 mt-8 text-white text-lg font-extrabold bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 rounded-2xl hover:shadow-xl hover:-translate-y-1 transition-all"
                            >
                                🔨 Place a Bid
                            </Link>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <p className="text-center text-gray-500 text-sm mt-6">
                    BidBud — Happy Bidding! 💜
                </p>
            </div>
        </div>
    );
};

export default AuctionItem;
