import React from 'react';
import "src/App.css";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import HomePage from "src/pages/HomePage";
import NotFoundPage from "src/pages/NotFoundPage";
import AboutPage from "src/pages/AboutPage";
import AuthPage from "src/pages/AuthPage";
import { AuthProvider } from './hooks/AuthContext';
import SignOutPage from './pages/SignOutPage';


const App: React.FC = () => {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path={"/"} element={<HomePage />} />
                    <Route path={"/about"} element={<AboutPage />} />
                    <Route path={"/auth"} element={<AuthPage />} />
                    <Route path={"/signout"} element={<SignOutPage />} />
                    <Route path={"*"} element={<NotFoundPage />} />
                </Routes>
            </Router>
        </AuthProvider>
    )
};

export default App;
