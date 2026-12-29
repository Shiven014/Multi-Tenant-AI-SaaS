import { createContext, useContext, useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => localStorage.getItem("token"));
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem("user");
        return saved ? JSON.parse(saved) : null;
    });
    const [checkingAuth, setCheckingAuth] = useState(Boolean(token));

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setToken(null);
        setUser(null);
    };

    // Verify the stored token with the backend on refresh
    useEffect(() => {
        if (!token) {
            setCheckingAuth(false);
            return;
        }

        axiosClient
            .get("/auth/me")
            .then((res) => {
                if (res.data?.user) {
                    setUser((prev) => ({ ...prev, ...res.data.user }));
                }
            })
            .catch(() => {
                // Token is invalid or expired — force logout
                logout();
            })
            .finally(() => {
                setCheckingAuth(false);
            });
    }, [token]);

    const login = (newToken, newUser) => {
        localStorage.setItem("token", newToken);
        localStorage.setItem("user", JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
    };

    return (
        <AuthContext.Provider value={{ token, user, checkingAuth, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);