
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";

const Home = () => {
    const navigate = useNavigate();

    const features = [
        {
            icon: "🔨",
            title: "Live Auctions",
            description:
                "Explore exciting electronics auctions and compete with other bidders in real time.",
            color: "from-blue-500 to-cyan-400",
            path: "/auctions",
        },
        {
            icon: "🤖",
            title: "AI Price Analysis",
            description:
                "Get AI-powered market price recommendations before creating your auction.",
            color: "from-purple-500 to-pink-500",
            path: "/auction/create",
        },
        {
            icon: "🏆",
            title: "Win & Manage",
            description:
                "Track your bids, manage listings, and discover your auction wins.",
            color: "from-orange-400 to-pink-500",
            path: "/profile",
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50 text-gray-800">

            {/* Hero Section */}
            <section className="relative overflow-hidden px-6 py-20 md:py-28">
                <div className="absolute -top-20 -left-20 w-72 h-72 bg-purple-300 rounded-full blur-3xl opacity-30"></div>
                <div className="absolute top-40 -right-20 w-80 h-80 bg-pink-300 rounded-full blur-3xl opacity-30"></div>

                <div className="relative max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">

                    {/* Left Content */}
                    <div>
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 text-purple-700 font-semibold text-sm mb-6">
                            ✨ AI-Powered Electronics Marketplace
                        </div>

                        <h1 className="text-5xl md:text-7xl font-extrabold leading-tight">
                            Discover.
                            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400">
                                Bid. Win.
                            </span>
                        </h1>

                        <p className="mt-6 text-lg md:text-xl text-gray-600 leading-relaxed max-w-xl">
                            Welcome to BidBud! Discover amazing electronics,
                            place exciting bids, and win your favorite products.
                            Smart bidding starts here.
                        </p>

                        <div className="flex flex-wrap gap-4 mt-8">
                            <button
                                onClick={() => navigate("/auctions")}
                                className="px-8 py-4 rounded-2xl text-white font-bold text-lg bg-gradient-to-r from-purple-600 to-pink-500 shadow-xl shadow-purple-300 hover:scale-105 hover:shadow-2xl transition-all"
                            >
                                Explore Auctions →
                            </button>

                            <button
                                onClick={() => navigate("/auction/create")}
                                className="px-8 py-4 rounded-2xl font-bold text-lg bg-white text-purple-700 border-2 border-purple-200 shadow-md hover:bg-purple-50 hover:scale-105 transition-all"
                            >
                                + Create Auction
                            </button>
                        </div>

                        {/* Quick stats */}
                        <div className="flex flex-wrap gap-8 mt-10">
                            <div>
                                <p className="text-3xl font-extrabold text-purple-700">AI</p>
                                <p className="text-sm text-gray-500">Smart Price Analysis</p>
                            </div>

                            <div>
                                <p className="text-3xl font-extrabold text-pink-600">Live</p>
                                <p className="text-sm text-gray-500">Online Bidding</p>
                            </div>

                            <div>
                                <p className="text-3xl font-extrabold text-orange-500">BidBud</p>
                                <p className="text-sm text-gray-500">Your Auction Buddy</p>
                            </div>
                        </div>
                    </div>

                    {/* Right Visual */}
                    <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-400 rounded-[3rem] rotate-6 opacity-20"></div>

                        <div className="relative bg-gradient-to-br from-indigo-700 via-purple-700 to-pink-600 rounded-[2.5rem] p-8 md:p-12 shadow-2xl text-white">

                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-purple-200 text-sm">
                                        Welcome to
                                    </p>
                                    <h2 className="text-4xl font-extrabold">
                                        BidBud 🔨
                                    </h2>
                                </div>

                                <span className="bg-white/20 rounded-2xl p-4 text-4xl">
                                    🛍️
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-10">
                                <div className="bg-white/15 backdrop-blur-md rounded-2xl p-5">
                                    <div className="text-4xl mb-3">💻</div>
                                    <p className="font-bold text-lg">Laptops</p>
                                    <p className="text-purple-200 text-sm">
                                        Bid on technology
                                    </p>
                                </div>

                                <div className="bg-white/15 backdrop-blur-md rounded-2xl p-5">
                                    <div className="text-4xl mb-3">📱</div>
                                    <p className="font-bold text-lg">Smartphones</p>
                                    <p className="text-purple-200 text-sm">
                                        Find great deals
                                    </p>
                                </div>

                                <div className="bg-white/15 backdrop-blur-md rounded-2xl p-5">
                                    <div className="text-4xl mb-3">📺</div>
                                    <p className="font-bold text-lg">Smart TVs</p>
                                    <p className="text-purple-200 text-sm">
                                        Discover new offers
                                    </p>
                                </div>

                                <div className="bg-white/15 backdrop-blur-md rounded-2xl p-5">
                                    <div className="text-4xl mb-3">🤖</div>
                                    <p className="font-bold text-lg">AI Assistant</p>
                                    <p className="text-purple-200 text-sm">
                                        Smart price insights
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 bg-white text-purple-800 rounded-2xl p-4 flex items-center gap-3 shadow-lg">
                                <span className="text-3xl">✨</span>
                                <div>
                                    <p className="font-extrabold">
                                        Smart bidding made simple!
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        Discover • Analyse • Bid
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="max-w-7xl mx-auto px-6 py-16">
                <div className="text-center mb-12">
                    <span className="text-purple-600 font-bold uppercase tracking-wider text-sm">
                        Why BidBud?
                    </span>

                    <h2 className="text-4xl md:text-5xl font-extrabold mt-3">
                        Everything you need to{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500">
                            bid smarter
                        </span>
                    </h2>

                    <p className="text-gray-500 mt-4 text-lg">
                        A smarter and more exciting way to buy and sell electronics.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {features.map((feature) => (
                        <FeatureCard
                            key={feature.title}
                            {...feature}
                            onClick={() => navigate(feature.path)}
                        />
                    ))}
                </div>
            </section>

            {/* Bottom CTA */}
            <section className="px-6 pb-16">
                <div className="max-w-7xl mx-auto rounded-3xl bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 p-10 md:p-14 text-center text-white shadow-2xl">
                    <h2 className="text-3xl md:text-4xl font-extrabold">
                        Ready to make your first bid?
                    </h2>

                    <p className="mt-4 text-purple-100 text-lg">
                        Your next great deal could be just one bid away!
                    </p>

                    <button
                        onClick={() => navigate("/auctions")}
                        className="mt-8 px-8 py-4 bg-white text-purple-700 rounded-xl font-bold text-lg hover:scale-105 transition-all shadow-lg"
                    >
                        Start Exploring →
                    </button>
                </div>
            </section>

        </div>
    );
};

const FeatureCard = ({ title, description, color, icon, onClick }) => (
    <button
        onClick={onClick}
        className="group text-left bg-white rounded-3xl p-8 shadow-lg shadow-purple-100 border border-purple-100 hover:-translate-y-3 hover:shadow-2xl hover:shadow-purple-200 transition-all duration-300 w-full"
    >
        <div
            className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${color} flex items-center justify-center text-3xl shadow-lg group-hover:scale-110 transition-transform`}
        >
            {icon}
        </div>

        <h3 className="text-2xl font-extrabold mt-6 text-gray-800">
            {title}
        </h3>

        <p className="text-gray-500 mt-3 leading-relaxed">
            {description}
        </p>

        <span className="inline-block mt-6 font-bold text-purple-600 group-hover:text-pink-600">
            Explore feature →
        </span>
    </button>
);

FeatureCard.propTypes = {
    title: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    color: PropTypes.string.isRequired,
    icon: PropTypes.string.isRequired,
    onClick: PropTypes.func.isRequired,
};

export default Home;
