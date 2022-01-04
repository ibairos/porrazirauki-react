import React from "react";
import "App.css";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import HomePage from "pages/HomePage";
import NotFoundPage from "pages/NotFoundPage";
import AboutPage from "pages/AboutPage";
import AuthPage from "pages/AuthPage";
import { AuthProvider } from "hooks/useAuth";
import SignOutPage from "pages/SignOutPage";
import StandingsPage from "pages/StandingsPage";
import { QueryClient, QueryClientProvider } from "react-query";
import { isRetryable } from "api/errors/retries";
import StatsPage from "pages/StatsPage";
import LineupsPage from "pages/LineupsPage";
import ProtectedRoute from "components/ProtectedRoute";
import QuestionsPage from "pages/QuestionsPage";


const App: React.FC = () => {
    return (
        <AuthProvider>
            <QueryClientProvider client={queryClient}>
                <Router>
                    <Routes>
                        <Route path={"/"} element={<HomePage />} />
                        <Route path={"/about"} element={<AboutPage />} />
                        <Route path={"/auth"} element={<AuthPage />} />
                        <Route path={"/signout"} element={<ProtectedRoute><SignOutPage /></ProtectedRoute>} />
                        <Route path={"/standings"} element={<ProtectedRoute><StandingsPage /></ProtectedRoute>} />
                        <Route path={"/stats"} element={<ProtectedRoute><StatsPage /></ProtectedRoute>} />
                        <Route path={"/lineups"} element={<ProtectedRoute><LineupsPage /></ProtectedRoute>} />
                        <Route path={"/questions"} element={<ProtectedRoute><QuestionsPage /></ProtectedRoute>} />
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