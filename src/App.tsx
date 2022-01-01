import React from "react";
import "src/App.css";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import HomePage from "src/pages/HomePage";
import NotFoundPage from "src/pages/NotFoundPage";
import AboutPage from "src/pages/AboutPage";
import AuthPage from "src/pages/AuthPage";
import { AuthProvider } from "src/hooks/AuthContext";
import SignOutPage from "src/pages/SignOutPage";
import StandingsPage from "src/pages/StandingsPage";
import { QueryClient, QueryClientProvider } from "react-query";
import { isRetryable } from "src/api/errors/retries";
import StatsPage from "src/pages/StatsPage";


const App: React.FC = () => {
    return (
        <AuthProvider>
            <QueryClientProvider client={queryClient}>
                <Router>
                    <Routes>
                        <Route path={"/"} element={<HomePage />} />
                        <Route path={"/about"} element={<AboutPage />} />
                        <Route path={"/auth"} element={<AuthPage />} />
                        <Route path={"/signout"} element={<SignOutPage />} />
                        <Route path={"/standings"} element={<StandingsPage />} />
                        <Route path={"/stats"} element={<StatsPage />} />
                        <Route path={"*"} element={<NotFoundPage />} />
                    </Routes>
                </Router>
            </QueryClientProvider>
        </AuthProvider>
    )
};

export default App;

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: (failureCount, error) => isRetryable(error as Error, failureCount)
        },
        mutations: {
            retry: (failureCount, error) => isRetryable(error as Error, failureCount)
        }
    }
});