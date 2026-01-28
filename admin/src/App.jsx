import { Routes, Route } from "react-router-dom";

import Header from "./components/Header/header";
import Sidebar from "./components/SideBar/sidebar";

import AddBanner from "./pages/Banner/banner";

import ListCategories from "./pages/Categories/listCategories";
import FirstListCategories from "./pages/Categories/1stCategories/1stlistCateroires";
import Add1stCategories from "./pages/Categories/1stCategories/add1stCategories";

import ListCategoriesLevel2 from "./pages/Categories/2ndCategories/2ndlistCateroires";
import AddCategoryLevel2 from "./pages/Categories/2ndCategories/add2ndCateroires";

import ListCategoriesLevel3 from "./pages/Categories/3rdCategories/3rdlistCateroires";
import AddCategoryLevel3 from "./pages/Categories/3rdCategories/add3rdCateroires";

import ListCategoriesLevel4 from "./pages/Categories/4thCategories/4thListCateroires";
import AddCategoryLevel4 from "./pages/Categories/4thCategories/add4thCateroires";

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

                  <Route path="banner/add" element={<AddBanner />} />

                  <Route
                    path="/categories"
                    element={<ListCategories />}
                  />
                  <Route
                    path="/categories/level-1"
                    element={<FirstListCategories />}
                  />
                  <Route
                    path="/categories/level-1/add"
                    element={<Add1stCategories />}
                  />

                  <Route
                    path="/categories/level-2"
                    element={<ListCategoriesLevel2 />}
                  />
                  <Route
                    path="/categories/level-2/add"
                    element={<AddCategoryLevel2 />}
                  />

                  <Route
                    path="/categories/level-3"
                    element={<ListCategoriesLevel3 />}
                  />
                  <Route
                    path="/categories/level-3/add"
                    element={<AddCategoryLevel3 />}
                  />

                  <Route
                    path="/categories/level-4"
                    element={<ListCategoriesLevel4 />}
                  />
                  <Route
                    path="/categories/level-4/add"
                    element={<AddCategoryLevel4 />}
                  />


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
