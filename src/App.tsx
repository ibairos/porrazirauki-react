import React from "react";
import "App.css";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import HomePage from "pages/home/HomePage";
import NotFoundPage from "pages/notFound/NotFoundPage";
import AboutPage from "pages/about/AboutPage";
import AuthPage from "pages/auth/AuthPage";
import { AuthProvider } from "hooks/useAuth";
import SignOutPage from "pages/signOut/SignOutPage";
import StandingsPage from "pages/standings/StandingsPage";
import { QueryClient, QueryClientProvider } from "react-query";
import { isRetryable } from "api/errors/retries";
import StatsPage from "pages/stats/StatsPage";
import LineupsPage from "pages/lineups/LineupsPage";
import ProtectedRoute from "components/ProtectedRoute";
import QuestionsPage from "pages/questions/QuestionsPage";
import AdminRoute from "components/AdminRoute";
import AdminPage from "pages/admin/AdminPage";
import AddRidersPage from "pages/admin/pages/add_riders/AddRidersPage";
import AddPointsPage from "pages/admin/pages/add_points/AddPointsPage";
import RecalculatePointsPage from "pages/admin/pages/recalculate_points/RecalculatePointsPage";
import AddCompetitionPage from "pages/admin/pages/add_competition/AddCompetitionPage";
import EditCompetitionPage from "pages/admin/pages/edit_competition/EditCompetitionPage";
import AddQuestionPage from "pages/admin/pages/add_question/AddQuestionPage";
import SelectAnswersPage from "pages/admin/pages/select_answers/SelectAnswersPage";
import LeaguesPage from "pages/leagues/LeaguesPage";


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
                        <Route path={"/leagues"} element={<ProtectedRoute><LeaguesPage /></ProtectedRoute>} />
                        <Route path={"/admin"} element={<AdminRoute><AdminPage /></AdminRoute>} />
                        <Route path={"/admin/add_riders"} element={<AdminRoute><AddRidersPage /></AdminRoute>} />
                        <Route path={"/admin/add_points"} element={<AdminRoute><AddPointsPage /></AdminRoute>} />
                        <Route path={"/admin/recalculate_points"} element={<AdminRoute><RecalculatePointsPage /></AdminRoute>} />
                        <Route path={"/admin/add_competition"} element={<AdminRoute><AddCompetitionPage /></AdminRoute>} />
                        <Route path={"/admin/edit_competition"} element={<AdminRoute><EditCompetitionPage /></AdminRoute>} />
                        <Route path={"/admin/add_question"} element={<AdminRoute><AddQuestionPage /></AdminRoute>} />
                        <Route path={"/admin/select_answers"} element={<AdminRoute><SelectAnswersPage /></AdminRoute>} />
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