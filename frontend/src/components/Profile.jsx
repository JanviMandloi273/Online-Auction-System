
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const ITEMS_PER_PAGE = 3;

const formatPrice = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const Pagination = ({ page, totalItems, onChange }) => {
    const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));

    return (
        <div className="flex items-center justify-between mt-6 p-4 bg-white/70 rounded-2xl border border-purple-100">
            <button
                onClick={() => onChange(page - 1)}
                disabled={page <= 1}
                className="px-4 py-2 text-white bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl font-semibold disabled:opacity-40 hover:shadow-lg transition"
            >
                ← Previous
            </button>

            <span className="text-purple-700 font-semibold">
                Page {page} of {totalPages}
            </span>

            <button
                onClick={() => onChange(page + 1)}
                disabled={page >= totalPages}
                className="px-4 py-2 text-white bg-gradient-to-r from-pink-500 to-purple-600 rounded-xl font-semibold disabled:opacity-40 hover:shadow-lg transition"
            >
                Next →
            </button>
        </div>
    );
};

const SectionHeading = ({ title, emoji, color }) => (
    <h2 className={`text-2xl md:text-3xl font-extrabold ${color}`}>
        {emoji} {title}
    </h2>
);

const AuctionCard = ({ auction }) => (
    <div className="group p-6 bg-white rounded-2xl border border-purple-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition duration-300">
        <div className="mb-4 flex items-start justify-between gap-3">
            <h3 className="text-xl font-bold text-gray-800 group-hover:text-purple-700">
                {auction.title}
            </h3>

            <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                auction.status === "Active"
                    ? "bg-green-100 text-green-700"
                    : auction.status === "Sold"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-gray-100 text-gray-600"
            }`}>
                {auction.status ||
                    (new Date(auction.endDate) > new Date() ? "Active" : "Ended")}
            </span>
        </div>

        <p className="text-gray-500 mb-4 line-clamp-2">
            {auction.description}
        </p>

        <div className="space-y-2 text-sm text-gray-600">
            <p>
                <b>Starting Bid:</b>{" "}
                <span className="font-bold text-green-600">
                    {formatPrice(auction.startingBid)}
                </span>
            </p>
            <p><b>Category:</b> {auction.category || "N/A"}</p>
            <p><b>Condition:</b> {auction.condition || "N/A"}</p>
            <p>
                <b>End Date:</b>{" "}
                {auction.endDate
                    ? new Date(auction.endDate).toLocaleString()
                    : "N/A"}
            </p>
        </div>

        <Link
            to={`/auction/${auction._id}`}
            className="mt-5 block text-center px-4 py-3 text-white font-semibold rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 transition"
        >
            View Auction →
        </Link>
    </div>
);

const BidCard = ({ bid }) => {
    const item = bid.auctionItem;

    if (!item) {
        return (
            <div className="p-6 bg-white rounded-2xl border border-purple-100 shadow-md">
                Auction details are unavailable.
            </div>
        );
    }

    return (
        <div className="group p-6 bg-white rounded-2xl border border-blue-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition duration-300">
            <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-blue-600">
                {item.title}
            </h3>

            <p className="text-gray-500 mb-4 line-clamp-2">
                {item.description}
            </p>

            <p className="mb-2 text-gray-600">
                <b>Your Bid:</b>{" "}
                <span className="font-bold text-green-600">
                    {formatPrice(bid.bidAmount)}
                </span>
            </p>

            <p className="mb-4 text-sm text-gray-500">
                <b>Bid Date:</b>{" "}
                {bid.createdAt
                    ? new Date(bid.createdAt).toLocaleString()
                    : "N/A"}
            </p>

            <Link
                to={`/auction/${item._id}`}
                className="mt-3 block text-center px-4 py-3 text-white font-semibold rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 transition"
            >
                View Auction →
            </Link>
        </div>
    );
};

const WonAuctionCard = ({ auction }) => (
    <div className="group p-6 bg-white rounded-2xl border border-yellow-200 shadow-md hover:shadow-xl hover:-translate-y-1 transition duration-300">
        <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-yellow-600">
            {auction.title}
        </h3>

        <p className="text-gray-500 mb-4 line-clamp-2">
            {auction.description}
        </p>

        <p className="mb-2 text-gray-600">
            <b>Winning Bid:</b>{" "}
            <span className="font-bold text-green-600">
                {formatPrice(auction.winningBid)}
            </span>
        </p>

        <p className="mb-4 text-sm text-gray-500">
            <b>End Date:</b>{" "}
            {auction.endDate
                ? new Date(auction.endDate).toLocaleString()
                : "N/A"}
        </p>

        <Link
            to={`/auction/${auction.auctionId}`}
            className="mt-3 block text-center px-4 py-3 text-white font-semibold rounded-xl bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 transition"
        >
            View Won Auction →
        </Link>
    </div>
);

function Profile() {
    const [user, setUser] = useState(null);
    const [auctions, setAuctions] = useState([]);
    const [bids, setBids] = useState([]);
    const [wonAuctions, setWonAuctions] = useState([]);

    const [currentPageAuctions, setCurrentPageAuctions] = useState(1);
    const [currentPageBids, setCurrentPageBids] = useState(1);
    const [currentPageWon, setCurrentPageWon] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchProfileData = async () => {
            try {
                const config = { withCredentials: true };

                const [profileRes, auctionsRes, bidsRes, wonRes] =
                    await Promise.all([
                        axios.post("/api/users/profile", {}, config),
                        axios.post("/api/auctions/user", {}, config),
                        axios.post("/api/bids/user", {}, config),
                        axios.post("/api/auctions/won", {}, config),
                    ]);

                if (!isMounted) return;

                setUser(profileRes.data.user || profileRes.data);
                setAuctions(auctionsRes.data.auctionItems || []);

                setBids(
                    Array.isArray(bidsRes.data)
                        ? bidsRes.data
                        : bidsRes.data.bids || []
                );

                setWonAuctions(wonRes.data.wonAuctions || []);
            } catch (err) {
                console.error("Profile loading error:", err);

                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load profile. Please login again."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchProfileData();

        return () => {
            isMounted = false;
        };
    }, []);

    const paginate = (items, page) => {
        const start = (page - 1) * ITEMS_PER_PAGE;
        return items.slice(start, start + ITEMS_PER_PAGE);
    };

    const paginatedAuctions = paginate(auctions, currentPageAuctions);
    const paginatedBids = paginate(bids, currentPageBids);
    const paginatedWon = paginate(wonAuctions, currentPageWon);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-indigo-100 text-purple-700 text-xl font-bold">
                Loading your profile... ✨
            </div>
        );
    }

    if (error || !user) {
        return (
            <div className="min-h-screen p-8 text-center bg-gradient-to-br from-purple-100 to-pink-100">
                <div className="max-w-md mx-auto mt-20 p-8 bg-white rounded-3xl shadow-xl">
                    <p className="mb-4 text-red-500 font-semibold">
                        {error || "Profile not available."}
                    </p>
                    <Link
                        to="/login"
                        className="inline-block px-6 py-3 text-white bg-gradient-to-r from-purple-600 to-pink-500 rounded-xl font-semibold"
                    >
                        Go to Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen px-4 py-10 sm:px-6 lg:px-8 bg-gradient-to-br from-purple-100 via-pink-50 to-indigo-100">
            <div className="max-w-7xl mx-auto">
                <div className="overflow-hidden bg-white rounded-3xl shadow-xl border border-purple-100">
                    <div className="h-3 bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-500" />

                    <div className="p-6 sm:p-10">
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                            <div>
                                <p className="text-sm font-bold uppercase tracking-widest text-purple-500">
                                    BidBud Account
                                </p>
                                <h1 className="text-3xl md:text-4xl font-extrabold text-gray-800 mt-2">
                                    My Profile 👤
                                </h1>
                            </div>

                            <Link
                                to="/auction/create"
                                className="px-6 py-3 font-bold text-white rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 hover:shadow-lg transition"
                            >
                                + Create Auction
                            </Link>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="p-5 rounded-2xl bg-purple-50 border border-purple-100">
                                <p className="text-sm font-semibold text-purple-500 mb-1">
                                    Username
                                </p>
                                <p className="text-xl font-bold text-gray-800">
                                    {user.username}
                                </p>
                            </div>

                            <div className="p-5 rounded-2xl bg-pink-50 border border-pink-100">
                                <p className="text-sm font-semibold text-pink-500 mb-1">
                                    Email Address
                                </p>
                                <p className="text-xl font-bold text-gray-800 break-words">
                                    {user.email}
                                </p>
                            </div>
                        </div>

                        <section className="mt-12">
                            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                                <SectionHeading
                                    title="Your Auctions"
                                    emoji="🏛️"
                                    color="text-green-600"
                                />
                            </div>

                            {paginatedAuctions.length > 0 ? (
                                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    {paginatedAuctions.map((auction) => (
                                        <AuctionCard key={auction._id} auction={auction} />
                                    ))}
                                </div>
                            ) : (
                                <div className="p-8 text-center bg-white/70 rounded-2xl border border-purple-100 text-gray-500">
                                    You haven't created any auctions yet.
                                </div>
                            )}

                            <Pagination
                                page={currentPageAuctions}
                                totalItems={auctions.length}
                                onChange={setCurrentPageAuctions}
                            />
                        </section>

                        <section className="mt-12">
                            <div className="mb-6">
                                <SectionHeading
                                    title="Your Bids"
                                    emoji="🎭"
                                    color="text-blue-600"
                                />
                            </div>

                            {paginatedBids.length > 0 ? (
                                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    {paginatedBids.map((bid) => (
                                        <BidCard key={bid._id} bid={bid} />
                                    ))}
                                </div>
                            ) : (
                                <div className="p-8 text-center bg-white/70 rounded-2xl border border-blue-100 text-gray-500">
                                    You haven't placed any bids yet.
                                </div>
                            )}

                            <Pagination
                                page={currentPageBids}
                                totalItems={bids.length}
                                onChange={setCurrentPageBids}
                            />
                        </section>

                        <section className="mt-12">
                            <div className="mb-6">
                                <SectionHeading
                                    title="Your Won Auctions"
                                    emoji="🏆"
                                    color="text-yellow-600"
                                />
                            </div>

                            {paginatedWon.length > 0 ? (
                                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    {paginatedWon.map((auction) => (
                                        <WonAuctionCard
                                            key={auction.auctionId}
                                            auction={auction}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="p-8 text-center bg-white/70 rounded-2xl border border-yellow-100 text-gray-500">
                                    You haven't won any auctions yet.
                                </div>
                            )}

                            <Pagination
                                page={currentPageWon}
                                totalItems={wonAuctions.length}
                                onChange={setCurrentPageWon}
                            />
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Profile;
