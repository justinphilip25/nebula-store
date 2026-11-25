import { BrowserRouter, Route, Routes } from "react-router-dom";
import { StoreProvider } from "./context/StoreContext";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { CategoryPage } from "./pages/CategoryPage";
import { SearchPage } from "./pages/SearchPage";
import { AppDetail } from "./pages/AppDetail";
import { LibraryPage } from "./pages/LibraryPage";
import { PublishPage } from "./pages/PublishPage";
import { WishlistPage } from "./pages/WishlistPage";
import { NotFoundPage } from "./pages/NotFoundPage";

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="category/:slug" element={<CategoryPage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="app/:slug" element={<AppDetail />} />
            <Route path="publish" element={<PublishPage />} />
            <Route path="library" element={<LibraryPage />} />
            <Route path="wishlist" element={<WishlistPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
