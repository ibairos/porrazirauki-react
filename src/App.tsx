import React from "react";
import "src/App.css";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import HomePage from "src/pages/HomePage";
import NoSuchPageComponent from "src/components/NoSuchPageComponent";


const App: React.FC = () => (
    <Router>
        <Routes>
            <Route path={"/"} element={<HomePage />} />
            <Route path={"/home"} element={<HomePage />} />
            <Route path={"*"} element={<NoSuchPageComponent />} />
        </Routes>
    </Router>
);

export default App;
