
import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate, Link } from "react-router-dom";

const getToken = () =>
    document.cookie
        .split("; ")
        .find((row) => row.startsWith("jwt="))
        ?.split("=")[1];

const EditAuctionItem = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [auctionItem, setAuctionItem] = useState({
        title: "",
        description: "",
        endDate: "",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const token = getToken();
    const headers = token
        ? { Authorization: `Bearer ${token}` }
        : {};

    useEffect(() => {
        const fetchAuctionItem = async () => {
            try {
                if (!token) {
                    setError("Please login to edit your auction.");
                    return;
                }

                const res = await axios.get(
                    `/api/auctions/${id}`,
                    { headers }
                );

                const item = res.data;

                if (
                    item.status !== "Active" ||
                    new Date(item.endDate) <= new Date()
                ) {
                    setError("Ended auctions cannot be edited.");
                    return;
                }

                const date = new Date(item.endDate);
                const localDate = new Date(
                    date.getTime() - date.getTimezoneOffset() * 60000
                )
                    .toISOString()
                    .slice(0, 16);

                setAuctionItem({
                    title: item.title || "",
                    description: item.description || "",
                    endDate: localDate,
                });
            } catch (err) {
                console.error("Fetch auction error:", err);
                setError(
                    err.response?.data?.message ||
                    "Unable to load auction details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAuctionItem();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setAuctionItem((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!auctionItem.title.trim()) {
            setError("Title is required.");
            return;
        }

        if (!auctionItem.description.trim()) {
            setError("Description is required.");
            return;
        }

        if (
            !auctionItem.endDate ||
            new Date(auctionItem.endDate) <= new Date()
        ) {
            setError("Please select a future end date.");
            return;
        }

        setSaving(true);

        try {
            await axios.put(
                `/api/auctions/${id}`,
                {
                    title: auctionItem.title.trim(),
                    description: auctionItem.description.trim(),
                    endDate: new Date(
                        auctionItem.endDate
                    ).toISOString(),
                },
                { headers }
            );

            navigate(`/auction/${id}`);
        } catch (err) {
            console.error("Update auction error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to update auction."
            );
        } finally {
            setSaving(false);
        }
    };

    const inputClass =
        "w-full p-4 text-gray-800 bg-white border border-purple-200 rounded-xl outline-none transition focus:ring-2 focus:ring-purple-400 focus:border-purple-400";

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-indigo-100">
                <p className="text-xl font-bold text-purple-700">
                    Loading auction... ✨
                </p>
            </div>
        );
    }

    if (error && !auctionItem.title) {
        return (
            <div className="min-h-screen px-4 py-12 bg-gradient-to-br from-purple-100 via-pink-50 to-indigo-100">
                <div className="max-w-xl p-8 mx-auto mt-10 text-center bg-white rounded-3xl shadow-xl border border-purple-100">
                    <div className="text-5xl mb-4">⚠️</div>
                    <p className="mb-6 text-red-500 font-semibold">
                        {error}
                    </p>

                    <Link
                        to={`/auction/${id}`}
                        className="inline-block px-6 py-3 text-white font-semibold rounded-xl bg-gradient-to-r from-purple-600 to-pink-500"
                    >
                        Back to Auction
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen px-4 py-12 bg-gradient-to-br from-purple-100 via-pink-50 to-indigo-100">
            <div className="max-w-3xl mx-auto overflow-hidden bg-white rounded-3xl shadow-xl border border-purple-100">

                <div className="h-3 bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-500" />

                <div className="p-6 sm:p-10">
                    <div className="mb-8">
                        <p className="text-sm font-bold uppercase tracking-widest text-purple-500">
                            BidBud Auction
                        </p>

                        <h1 className="mt-2 text-3xl md:text-4xl font-extrabold text-gray-800">
                            Edit Auction ✏️
                        </h1>

                        <p className="mt-3 text-gray-500">
                            Update your auction details below.
                        </p>
                    </div>

                    <div className="mb-8 p-4 rounded-2xl bg-purple-50 border border-purple-100">
                        <p className="text-purple-700 font-semibold">
                            💡 Starting bid cannot be changed after creating an auction.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label
                                htmlFor="title"
                                className="block mb-2 font-bold text-gray-700"
                            >
                                Auction Title
                            </label>

                            <input
                                type="text"
                                id="title"
                                name="title"
                                value={auctionItem.title}
                                onChange={handleChange}
                                required
                                maxLength={100}
                                className={inputClass}
                                placeholder="Enter auction title"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="description"
                                className="block mb-2 font-bold text-gray-700"
                            >
                                Description
                            </label>

                            <textarea
                                id="description"
                                name="description"
                                value={auctionItem.description}
                                onChange={handleChange}
                                required
                                rows="5"
                                maxLength={2000}
                                className={inputClass}
                                placeholder="Describe your auction item..."
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="endDate"
                                className="block mb-2 font-bold text-gray-700"
                            >
                                Auction End Date
                            </label>

                            <input
                                type="datetime-local"
                                id="endDate"
                                name="endDate"
                                value={auctionItem.endDate}
                                onChange={handleChange}
                                min={new Date().toISOString().slice(0, 16)}
                                required
                                className={inputClass}
                            />

                            <p className="mt-2 text-sm text-gray-500">
                                Select a future date and time.
                            </p>
                        </div>

                        {error && (
                            <div className="p-4 text-red-600 bg-red-50 border border-red-200 rounded-xl">
                                ⚠️ {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full py-4 text-white font-bold text-lg rounded-xl bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-600 hover:shadow-lg hover:scale-[1.01] transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {saving
                                ? "Updating Auction..."
                                : "✨ Update Auction"}
                        </button>

                        <Link
                            to={`/auction/${id}`}
                            className="block text-center py-3 font-semibold text-purple-600 hover:text-pink-600 transition"
                        >
                            ← Cancel and Go Back
                        </Link>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditAuctionItem;
