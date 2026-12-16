
import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";
import { useState } from "react";

const NavBar = () => {
    const { isLoggedIn, isAuthLoading } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <nav className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur-md shadow-lg">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <Link
                    className="text-xl font-extrabold text-yellow-500"
                    to="/"
                    onClick={() => setIsOpen(false)}
                >
                    <span className="text-yellow-500">Bid</span>
                    <span className="text-purple-400">Bud</span>
                </Link>

                <button
                    className="lg:hidden text-white focus:outline-none"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-label="Toggle navigation"
                >
                    <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M4 6h16M4 12h16m-7 6h7"
                        />
                    </svg>
                </button>

                <div
                    className={`${
                        isOpen ? "block" : "hidden"
                    } absolute top-full left-0 z-50 w-full border-t border-gray-800 bg-gray-900 px-4 py-4 shadow-xl lg:static lg:w-auto lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:block`}
                >
                    <ul className="flex flex-col lg:flex-row lg:items-center lg:space-x-6 space-y-4 lg:space-y-0">
                        <li>
                            <Link
                                className="text-white hover:text-gray-300 text-lg"
                                to="/"
                                onClick={() => setIsOpen(false)}
                            >
                                Home
                            </Link>
                        </li>

                        <li>
                            <Link
                                className="text-white hover:text-gray-300 text-lg"
                                to="/auctions"
                                onClick={() => setIsOpen(false)}
                            >
                                Auctions
                            </Link>
                        </li>

                        {!isAuthLoading && (
                            isLoggedIn ? (
                                <>
                                    <li>
                                        <Link
                                            className="text-white hover:text-gray-300 text-lg"
                                            to="/profile"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            Profile
                                        </Link>
                                    </li>

                                    <li>
                                        <Link
                                            className="text-white hover:text-gray-300 text-lg"
                                            to="/logout"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            Logout
                                        </Link>
                                    </li>
                                </>
                            ) : (
                                <>
                                    <li>
                                        <Link
                                            className="text-white hover:text-gray-300 text-lg"
                                            to="/login"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            Login
                                        </Link>
                                    </li>

                                    <li>
                                        <Link
                                            className="text-white hover:text-gray-300 text-lg"
                                            to="/signup"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            Signup
                                        </Link>
                                    </li>
                                </>
                            )
                        )}
                    </ul>
                </div>
            </div>
        </nav>
    );
};

export default NavBar;
