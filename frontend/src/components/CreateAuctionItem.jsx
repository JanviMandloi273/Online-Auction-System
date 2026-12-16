
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const CreateAuctionItem = () => {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("Laptop");
    const [brand, setBrand] = useState("");
    const [model, setModel] = useState("");
    const [condition, setCondition] = useState("Good");
    const [ageYears, setAgeYears] = useState("");
    const [purchaseDate, setPurchaseDate] = useState("");
    const [reasonForSelling, setReasonForSelling] = useState("");
    const [startingBid, setStartingBid] = useState("");
    const [endDate, setEndDate] = useState("");
    const [specifications, setSpecifications] = useState({});

    const [aiAnalysis, setAiAnalysis] = useState("");
    const [analyzedProduct, setAnalyzedProduct] = useState("");
    const [suggestedPrice, setSuggestedPrice] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);

    const navigate = useNavigate();

    const specificationFields = {
        Laptop: [
            { name: "processor", label: "Processor", placeholder: "Example: Intel Core i5" },
            { name: "ram", label: "RAM", placeholder: "Example: 8GB" },
            { name: "storage", label: "Storage", placeholder: "Example: 512GB SSD" },
            { name: "generation", label: "Generation", placeholder: "Example: 12th Gen" },
            { name: "screenSize", label: "Screen Size", placeholder: "Example: 15.6 inch" },
        ],

        Smartphone: [
            { name: "ram", label: "RAM", placeholder: "Example: 8GB" },
            { name: "storage", label: "Storage", placeholder: "Example: 128GB" },
            { name: "camera", label: "Camera", placeholder: "Example: 50MP" },
            { name: "battery", label: "Battery", placeholder: "Example: 5000mAh" },
        ],

        "Smart TV": [
            { name: "screenSize", label: "Screen Size", placeholder: "Example: 55 inch" },
            { name: "resolution", label: "Resolution", placeholder: "Example: 4K UHD" },
            { name: "displayType", label: "Display Type", placeholder: "Example: LED / OLED / QLED" },
        ],
    };

    const getProductDetails = () => ({
        title,
        description,
        category,
        brand,
        model,
        specifications,
        condition,
        ageYears: Number(ageYears),
    });

    const productKey = JSON.stringify(getProductDetails());

    const handleCategoryChange = (e) => {
        setCategory(e.target.value);
        setSpecifications({});
        setAiAnalysis("");
        setAnalyzedProduct("");
        setSuggestedPrice("");
        setStartingBid("");
        setSuccess("");
        setError("");
    };

    const handleSpecificationChange = (name, value) => {
        setSpecifications((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Extract price only from section 3: Suggested Starting Bid
    const extractSuggestedPrice = (text) => {
        const sectionMatch = text.match(
            /3\.\s*\*{0,2}Suggested Starting Bid[\s\S]*?(?=4\.\s*\*{0,2}Short Explanation|$)/i
        );

        if (!sectionMatch) {
            return "";
        }

        const priceMatch = sectionMatch[0].match(
            /(?:₹|Rs\.?|INR)\s*([0-9][0-9,]*(?:\.\d+)?)/i
        );

        if (!priceMatch) {
            return "";
        }

        const amount = Number(priceMatch[1].replace(/,/g, ""));

        return Number.isFinite(amount) && amount > 0
            ? String(amount)
            : "";
    };

    const validateProduct = () => {
        if (!title.trim() || !description.trim() || !brand.trim() || !model.trim()) {
            setError("Please fill in all product details.");
            return false;
        }

        if (
            Object.values(specifications).some(
                (value) => typeof value !== "string" || !value.trim()
            )
        ) {
            setError("Please fill in all product specifications.");
            return false;
        }

        if (
            ageYears === "" ||
            !Number.isFinite(Number(ageYears)) ||
            Number(ageYears) < 0
        ) {
            setError("Please enter a valid product age.");
            return false;
        }

        return true;
    };

    // AI Product Analysis
    const handleAnalyze = async () => {
        setError("");
        setSuccess("");

        if (!validateProduct()) return;

        setAnalyzing(true);
        setAiAnalysis("");
        setAnalyzedProduct("");
        setSuggestedPrice("");
        setStartingBid("");

        try {
            const response = await axios.post(
                "/api/auctions/analyze-market",
                getProductDetails(),
                {
                    withCredentials: true,
                }
            );

            if (!response.data.success || !response.data.analysis) {
                throw new Error("AI analysis was not completed.");
            }

            const analysis = response.data.analysis;
            const price = extractSuggestedPrice(analysis);

            setAiAnalysis(analysis);
            setAnalyzedProduct(productKey);

            if (price) {
                setSuggestedPrice(price);
                setStartingBid(price);
            } else {
                setSuggestedPrice("");
                setStartingBid("");
                setError(
                    "AI analysis completed, but the suggested starting bid could not be extracted. Please check the AI analysis."
                );
            }

            setSuccess("AI analysis completed! Review the suggested price below.");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "AI analysis failed. Please try again."
            );

            setAiAnalysis("");
            setAnalyzedProduct("");
            setSuggestedPrice("");
            setStartingBid("");

            console.error("AI Analysis Error:", err);

        } finally {
            setAnalyzing(false);
        }
    };

    // Publish Auction
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!validateProduct()) return;

        if (!purchaseDate) {
            setError("Please select the product purchase date.");
            return;
        }

        const selectedPurchaseDate = new Date(`${purchaseDate}T00:00:00`);
        const today = new Date();
        today.setHours(23, 59, 59, 999);

        if (
            Number.isNaN(selectedPurchaseDate.getTime()) ||
            selectedPurchaseDate > today
        ) {
            setError("Purchase date cannot be in the future.");
            return;
        }

        if (!reasonForSelling.trim()) {
            setError("Please enter the reason for selling.");
            return;
        }

        if (!aiAnalysis || analyzedProduct !== productKey) {
            setError("Please analyse your product with AI before publishing.");
            return;
        }

        if (
            !startingBid ||
            !Number.isFinite(Number(startingBid)) ||
            Number(startingBid) <= 0
        ) {
            setError("Please enter a valid final starting bid.");
            return;
        }

        if (!endDate || new Date(endDate) <= new Date()) {
            setError("Please select a future auction end date.");
            return;
        }

        setLoading(true);

        try {
            await axios.post(
                "/api/auctions",
                {
                    ...getProductDetails(),
                    purchaseDate,
                    reasonForSelling: reasonForSelling.trim(),
                    startingBid: Number(startingBid),
                    endDate,
                    aiRecommendation: aiAnalysis,
                },
                {
                    withCredentials: true,
                }
            );

            navigate("/profile");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to create auction. Please try again."
            );

            console.error("Create Auction Error:", err);

        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full px-4 py-3 bg-white border border-purple-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition shadow-sm";

    const isAnalysisCurrent =
        aiAnalysis !== "" && analyzedProduct === productKey;

    const todayDate = new Date(
        Date.now() - new Date().getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-12 px-4 sm:px-6 lg:px-8 text-gray-700">
            <div className="max-w-3xl mx-auto">

                <header className="text-center mb-8 px-2">
                    <div className="inline-flex items-center bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-bold mb-4">
                        ✨ Smart AI Powered Auctions
                    </div>

                    <h1 className="text-3xl sm:text-4xl md:text-5xl leading-tight font-extrabold bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-600 bg-clip-text text-transparent">
                        Create Your Auction
                    </h1>

                    <p className="text-gray-500 mt-3 text-base sm:text-lg">
                        List your electronics and let AI help you find the right price.
                    </p>
                </header>

                <div className="bg-white shadow-2xl shadow-purple-200/50 rounded-3xl overflow-hidden border border-purple-100">

                    <div className="h-2 bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500"></div>

                    <div className="p-6 sm:p-10">

                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-2xl shadow-lg">
                                🛍️
                            </div>

                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">
                                    Product Details
                                </h2>

                                <p className="text-gray-500 text-sm">
                                    Enter your product information below
                                </p>
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl mb-5">
                                ⚠️ {error}
                            </div>
                        )}

                        {success && (
                            <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-5">
                                ✅ {success}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>

                            <div className="mb-5">
                                <label className="block font-semibold text-gray-700 mb-2">
                                    Product Category
                                </label>

                                <select
                                    value={category}
                                    onChange={handleCategoryChange}
                                    className={inputClass}
                                    required
                                >
                                    <option value="Laptop">💻 Laptop</option>
                                    <option value="Smartphone">📱 Smartphone</option>
                                    <option value="Smart TV">📺 Smart TV</option>
                                </select>
                            </div>

                            <div className="mb-5">
                                <label className="block font-semibold text-gray-700 mb-2">
                                    Product Title
                                </label>

                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className={inputClass}
                                    placeholder="Example: HP Pavilion Laptop"
                                    required
                                />
                            </div>

                            <div className="mb-5">
                                <label className="block font-semibold text-gray-700 mb-2">
                                    Description
                                </label>

                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className={inputClass}
                                    placeholder="Describe your product..."
                                    rows={4}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
                                <div>
                                    <label className="block font-semibold text-gray-700 mb-2">
                                        Brand
                                    </label>

                                    <input
                                        type="text"
                                        value={brand}
                                        onChange={(e) => setBrand(e.target.value)}
                                        className={inputClass}
                                        placeholder="HP, Samsung, Apple..."
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block font-semibold text-gray-700 mb-2">
                                        Model
                                    </label>

                                    <input
                                        type="text"
                                        value={model}
                                        onChange={(e) => setModel(e.target.value)}
                                        className={inputClass}
                                        placeholder="Enter model name"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="bg-purple-50 border border-purple-100 rounded-2xl p-5 mb-6">
                                <h3 className="text-xl font-bold text-purple-800 mb-4">
                                    ⚙️ Product Specifications
                                </h3>

                                {specificationFields[category].map((field) => (
                                    <div className="mb-4 last:mb-0" key={field.name}>
                                        <label className="block font-semibold text-gray-700 mb-2">
                                            {field.label}
                                        </label>

                                        <input
                                            type="text"
                                            value={specifications[field.name] || ""}
                                            onChange={(e) =>
                                                handleSpecificationChange(
                                                    field.name,
                                                    e.target.value
                                                )
                                            }
                                            className={inputClass}
                                            placeholder={field.placeholder}
                                            required
                                        />
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                                <div>
                                    <label className="block font-semibold text-gray-700 mb-2">
                                        Product Condition
                                    </label>

                                    <select
                                        value={condition}
                                        onChange={(e) => setCondition(e.target.value)}
                                        className={inputClass}
                                        required
                                    >
                                        <option value="New">New</option>
                                        <option value="Like New">Like New</option>
                                        <option value="Good">Good</option>
                                        <option value="Fair">Fair</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block font-semibold text-gray-700 mb-2">
                                        Product Age (Years)
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={ageYears}
                                        onChange={(e) => setAgeYears(e.target.value)}
                                        className={inputClass}
                                        placeholder="Example: 1.5"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="mb-5">
                                <label className="block font-semibold text-gray-700 mb-2">
                                    Purchase Date
                                </label>

                                <input
                                    type="date"
                                    value={purchaseDate}
                                    onChange={(e) => setPurchaseDate(e.target.value)}
                                    max={todayDate}
                                    className={inputClass}
                                    required
                                />

                                <p className="text-sm text-gray-500 mt-2">
                                    Select the date when you purchased this product.
                                </p>
                            </div>

                            <div className="mb-6">
                                <label className="block font-semibold text-gray-700 mb-2">
                                    Reason for Selling
                                </label>

                                <textarea
                                    value={reasonForSelling}
                                    onChange={(e) => setReasonForSelling(e.target.value)}
                                    className={inputClass}
                                    placeholder="Example: I am upgrading to a new model, so I want to sell this product."
                                    rows={3}
                                    maxLength={500}
                                    required
                                />

                                <p className="text-sm text-gray-500 mt-2">
                                    Explain why you want to sell this product.
                                </p>
                            </div>

                            <div className="border-t border-purple-100 pt-6">
                                <div className="bg-gradient-to-r from-indigo-50 to-pink-50 rounded-2xl p-5 mb-5">
                                    <h3 className="text-xl font-bold text-purple-800 mb-2">
                                        🤖 AI Market Price Analysis
                                    </h3>

                                    <p className="text-gray-600 text-sm mb-4">
                                        Let BidBud AI analyze your product and suggest a starting price.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={handleAnalyze}
                                        disabled={analyzing || loading}
                                        className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white px-7 py-3.5 rounded-xl hover:shadow-lg hover:shadow-purple-300 hover:-translate-y-0.5 transition-all disabled:opacity-50 text-lg font-bold"
                                    >
                                        {analyzing
                                            ? "⏳ Analysing with AI..."
                                            : "✨ Analyze Product with AI"}
                                    </button>
                                </div>
                            </div>

                            {isAnalysisCurrent && (
                                <div className="mt-6 p-6 bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 rounded-2xl shadow-sm">
                                    <h3 className="text-xl font-bold text-purple-800 mb-3">
                                        📊 AI Market Analysis
                                    </h3>

                                    <div className="whitespace-pre-wrap text-gray-700 mb-5 leading-relaxed">
                                        {aiAnalysis}
                                    </div>

                                    <label className="block font-semibold text-gray-700 mb-2">
                                        AI Suggested Starting Bid (₹)
                                    </label>

                                    {suggestedPrice && (
                                        <p className="text-green-700 font-bold mb-3">
                                            💰 Suggested price: ₹
                                            {Number(suggestedPrice).toLocaleString("en-IN")}
                                        </p>
                                    )}

                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={startingBid}
                                        onChange={(e) => setStartingBid(e.target.value)}
                                        className={inputClass}
                                        placeholder="Enter your final starting bid"
                                        required
                                    />

                                    <p className="text-sm text-gray-500 mt-2">
                                        You can accept the AI suggested price or edit it yourself.
                                    </p>
                                </div>
                            )}

                            <div className="mt-6 mb-6">
                                <label className="block font-semibold text-gray-700 mb-2">
                                    Auction End Date
                                </label>

                                <input
                                    type="datetime-local"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className={inputClass}
                                    min={new Date(
                                        Date.now() -
                                        new Date().getTimezoneOffset() * 60000
                                    ).toISOString().slice(0, 16)}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || analyzing || !isAnalysisCurrent}
                                className="w-full bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 text-white px-7 py-4 rounded-xl hover:shadow-xl hover:shadow-purple-300 hover:-translate-y-0.5 transition-all disabled:opacity-50 text-lg font-bold"
                            >
                                {loading ? "⏳ Publishing..." : "🚀 Publish Auction"}
                            </button>

                        </form>
                    </div>
                </div>

                <p className="text-center text-gray-400 text-sm mt-6">
                    Powered by BidBud AI • Smart bidding starts here
                </p>

            </div>
        </div>
    );
};

export default CreateAuctionItem;
