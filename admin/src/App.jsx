import { Routes, Route } from "react-router-dom";

import Header from "./components/Header/header";
import Sidebar from "./components/SideBar/sidebar";
import Login from "./pages/Login/login";
import AddNews from "./pages/News/addNews";

import AddIndustries from "./pages/Industries/addIndustries";

import "./App.css";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/*"
        element={
          <>
            <Header />

            <div className="layout">
              <Sidebar />

              <div className="content">
                <Routes>
                  <Route path="/" element={<h1>Dashboard</h1>} />
                  <Route path="/news/add-news" element={<AddNews />} />

                  <Route path="/industries/add" element={<AddIndustries />} />
                </Routes>
              </div>
            </div>
          </>
        }
      />
    </Routes>
  );
}

export default App;
