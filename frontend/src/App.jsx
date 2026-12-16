

import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import axios from "axios";

import AuctionList from "./components/AuctionList";
import AuctionItem from "./components/AuctionItem";
import Signup from "./components/Signup";
import Login from "./components/Login";
import Profile from "./components/Profile";
import BidForm from "./components/BidForm";
import Logout from "./components/Logout";
import ProtectedRoute from "./components/ProtectedRoute";
import NavBar from "./components/NavBar";
import Home from "./components/Home";
import CreateAuctionItem from "./components/CreateAuctionItem";
import EditAuctionItem from "./components/EditAuctionItem";

import { AuthProvider } from "./contexts/index";

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isAuthLoading, setIsAuthLoading] = useState(true);

    const login = useCallback(() => {
        setIsLoggedIn(true);
        setIsAuthLoading(false);
    }, []);

    const logout = useCallback(() => {
        setIsLoggedIn(false);
        setIsAuthLoading(false);
    }, []);

    // Verify login session using backend HttpOnly cookie
    useEffect(() => {
        let isMounted = true;

        const checkAuth = async () => {
            try {
                await axios.post(
                    "/api/users/profile",
                    {},
                    { withCredentials: true }
                );

                if (isMounted) {
                    setIsLoggedIn(true);
                }
            } catch (error) {
                if (isMounted) {
                    setIsLoggedIn(false);
                }
            } finally {
                if (isMounted) {
                    setIsAuthLoading(false);
                }
            }
        };

        checkAuth();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <AuthProvider
            value={{
                isLoggedIn,
                isAuthLoading,
                login,
                logout,
            }}
        >
            <Router>
                <NavBar />

                <div className="container mx-auto">
                    <Routes>
                        <Route path="/" element={<Home />} />

                        <Route path="/signup" element={<Signup />} />

                        <Route path="/login" element={<Login />} />

                        <Route
                            path="/profile"
                            element={<ProtectedRoute component={Profile} />}
                        />

                        <Route path="/logout" element={<Logout />} />

                        <Route path="/auctions" element={<AuctionList />} />

                        <Route
                            path="/auction/:id"
                            element={<ProtectedRoute component={AuctionItem} />}
                        />

                        <Route
                            path="/auction/create"
                            element={
                                <ProtectedRoute component={CreateAuctionItem} />
                            }
                        />

                        <Route
                            path="/auction/edit/:id"
                            element={
                                <ProtectedRoute component={EditAuctionItem} />
                            }
                        />

                        <Route
                            path="/auction/bid/:id"
                            element={<ProtectedRoute component={BidForm} />}
                        />
                    </Routes>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
