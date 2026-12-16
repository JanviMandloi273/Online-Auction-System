
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const ITEMS_PER_PAGE = 10;

const formatPrice = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

function AuctionList() {
    const [auctionItems, setAuctionItems] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [conditionFilter, setConditionFilter] = useState("All");
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAuctionItems = async () => {
            try {
                const res = await axios.get("/api/auctions");
                setAuctionItems(res.data || []);
            } catch (err) {
                console.error("Error fetching auctions:", err);
                setError("Unable to load auctions. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchAuctionItems();
    }, []);

    const filteredItems = auctionItems.filter((item) => {
        const isActive =
            item.status === "Active" ||
            (!item.status && new Date(item.endDate) > new Date());

        if (!isActive) return false;

        if (categoryFilter !== "All" && item.category !== categoryFilter)
            return false;

        if (conditionFilter !== "All" && item.condition !== conditionFilter)
            return false;

        const search = searchTerm.toLowerCase().trim();

        const searchableText = [
            item.title,
            item.description,
            item.brand,
            item.model,
            item.category,
            item.condition,
            item.startingBid,
            item.endDate ? new Date(item.endDate).toLocaleDateString() : "",
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        return searchableText.includes(search);
    });

    const totalPages = Math.ceil(filteredItems.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

    const paginatedItems = filteredItems.slice(
        startIndex,
        startIndex + ITEMS_PER_PAGE
    );

    const handleFilterChange = (setter, value) => {
        setter(value);
        setCurrentPage(1);
    };

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) setCurrentPage(page);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-100">
                <p className="text-xl font-bold text-purple-700 animate-pulse">
                    ✨ Loading amazing auctions...
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-100 px-4 py-10">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="text-center mb-10">
                    <span className="inline-block px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-bold mb-4">
                        🛍️ BidBud Marketplace
                    </span>

                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800">
                        Explore{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500">
                            Live Auctions
                        </span>
                    </h1>

                    <p className="text-gray-500 mt-4">
                        Find your favorite electronics and place your bid!
                    </p>
                </div>

                {/* Search and Filters */}
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl shadow-purple-100 border border-purple-100 mb-8">
                    <input
                        type="text"
                        placeholder="🔍 Search product, brand, model..."
                        value={searchTerm}
                        onChange={(e) =>
                            handleFilterChange(setSearchTerm, e.target.value)
                        }
                        className="w-full p-4 mb-5 bg-purple-50 border border-purple-100 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                            <label className="block mb-2 font-bold text-gray-700">
                                📦 Category
                            </label>

                            <select
                                value={categoryFilter}
                                onChange={(e) =>
                                    handleFilterChange(setCategoryFilter, e.target.value)
                                }
                                className="w-full p-3 bg-white border border-purple-200 rounded-xl text-gray-700 focus:ring-2 focus:ring-purple-400 outline-none"
                            >
                                <option value="All">All Categories</option>
                                <option value="Laptop">Laptop</option>
                                <option value="Smartphone">Smartphone</option>
                                <option value="Smart TV">Smart TV</option>
                            </select>
                        </div>

                        <div>
                            <label className="block mb-2 font-bold text-gray-700">
                                ✨ Product Condition
                            </label>

                            <select
                                value={conditionFilter}
                                onChange={(e) =>
                                    handleFilterChange(setConditionFilter, e.target.value)
                                }
                                className="w-full p-3 bg-white border border-purple-200 rounded-xl text-gray-700 focus:ring-2 focus:ring-purple-400 outline-none"
                            >
                                <option value="All">All Conditions</option>
                                <option value="New">New</option>
                                <option value="Like New">Like New</option>
                                <option value="Good">Good</option>
                                <option value="Fair">Fair</option>
                            </select>
                        </div>
                    </div>

                    <div className="mt-5 flex justify-between items-center flex-wrap gap-2">
                        <p className="text-gray-500">
                            Showing{" "}
                            <span className="font-bold text-purple-700">
                                {filteredItems.length}
                            </span>{" "}
                            active auctions
                        </p>

                        <button
                            onClick={() => {
                                setSearchTerm("");
                                setCategoryFilter("All");
                                setConditionFilter("All");
                                setCurrentPage(1);
                            }}
                            className="text-purple-600 font-semibold hover:text-pink-600"
                        >
                            Clear Filters ↻
                        </button>
                    </div>
                </div>

                {error && (
                    <p className="p-4 mb-6 text-red-700 bg-red-100 rounded-xl">
                        {error}
                    </p>
                )}

                {/* Auction Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7">
                    {paginatedItems.map((item, index) => (
                        <div
                            key={item._id}
                            className="group bg-white rounded-3xl overflow-hidden border border-purple-100 shadow-lg hover:shadow-2xl hover:shadow-purple-200 hover:-translate-y-2 transition-all duration-300"
                        >
                            <div className={`h-3 bg-gradient-to-r ${
                                index % 3 === 0
                                    ? "from-purple-500 to-pink-500"
                                    : index % 3 === 1
                                    ? "from-blue-500 to-cyan-400"
                                    : "from-orange-400 to-pink-500"
                            }`} />

                            <div className="p-6">
                                <div className="flex justify-between items-start gap-3">
                                    <span className="px-3 py-1 text-xs font-bold text-purple-700 bg-purple-100 rounded-full">
                                        {item.category || "Electronics"}
                                    </span>

                                    <span className="px-3 py-1 text-xs font-bold text-green-700 bg-green-100 rounded-full">
                                        ● Active
                                    </span>
                                </div>

                                <div className="mt-5 mb-4 flex items-center justify-center h-28 rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50">
                                    <span className="text-6xl group-hover:scale-110 transition-transform duration-300">
                                        {item.category === "Laptop"
                                            ? "💻"
                                            : item.category === "Smartphone"
                                            ? "📱"
                                            : item.category === "Smart TV"
                                            ? "📺"
                                            : "🛍️"}
                                    </span>
                                </div>

                                <Link
                                    to={`/auction/${item._id}`}
                                    className="text-xl font-extrabold text-gray-800 hover:text-purple-600 transition"
                                >
                                    {item.title}
                                </Link>

                                <p className="mt-2 text-sm text-gray-500 line-clamp-2">
                                    {item.description}
                                </p>

                                <div className="flex flex-wrap gap-2 mt-4">
                                    {item.brand && (
                                        <span className="text-xs px-3 py-1 bg-blue-50 text-blue-700 rounded-lg">
                                            🏷️ {item.brand}
                                        </span>
                                    )}

                                    <span className="text-xs px-3 py-1 bg-orange-50 text-orange-700 rounded-lg">
                                        ✨ {item.condition || "Good"}
                                    </span>
                                </div>

                                <div className="mt-5 p-4 rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50">
                                    <p className="text-sm text-gray-500">
                                        Starting Bid
                                    </p>

                                    <p className="text-2xl font-extrabold text-purple-700">
                                        {formatPrice(item.startingBid)}
                                    </p>
                                </div>

                                <p className="text-xs text-gray-400 mt-4">
                                    ⏰ Ends:{" "}
                                    {item.endDate
                                        ? new Date(item.endDate).toLocaleString()
                                        : "Not specified"}
                                </p>

                                <Link
                                    to={`/auction/${item._id}`}
                                    className="block text-center mt-5 w-full py-3 rounded-xl text-white font-bold bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 shadow-md hover:shadow-lg transition"
                                >
                                    View Auction →
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>

                {paginatedItems.length === 0 && (
                    <div className="text-center bg-white rounded-3xl p-12 shadow-md">
                        <div className="text-5xl mb-4">🔍</div>
                        <h3 className="text-xl font-bold text-gray-700">
                            No auctions found
                        </h3>
                        <p className="text-gray-500 mt-2">
                            Try changing your search or filters.
                        </p>
                    </div>
                )}

                {/* Pagination */}
                {filteredItems.length > 0 && (
                    <div className="flex justify-center items-center gap-5 mt-10">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="px-5 py-3 bg-white text-purple-700 rounded-xl font-bold shadow-md hover:bg-purple-50 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            ← Previous
                        </button>

                        <span className="font-bold text-gray-600">
                            Page {currentPage} / {totalPages}
                        </span>

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="px-5 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-xl font-bold shadow-md hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            Next →
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AuctionList;
