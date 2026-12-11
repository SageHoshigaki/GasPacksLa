import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";

import "./index.css";

/* ── Shared UI ──────────────────── */
import Navbar from "./components/ui/Navbar";
import CartDrawer from "./components/bag/CartDrawer";
import SiteFooter from "./components/ui/SiteFooter";

/* ── Pages ───────────────────────── */
import Home from "./pages/Landing";
import Shop from "./pages/Shop";
import ProductDetail from "./components/ecommerce/ProductDetail";
import AccountDashboard from "./components/ecommerce/AccountDashboard";
import Locator from "./pages/DispensaryLocator";
import AdminDashboard from "./pages/AdminDashboard";
import CheckoutPage from "./pages/CheckoutPage";
import OrderSuccess from "./pages/OrderSuccess";
import OrderCancel from "./pages/OrderCancel";
import TailwindTest from "./pages/TailwindTest";

/* ── Auth pages ─────────────────── */
import CustomSignIn from "./pages/auth/CustomSignIn";
import CustomSignUp from "./pages/auth/CustomSignUp";
import SsoCallback from "./pages/auth/SsoCallback";

/* ── FX ─────────────────────────── */
import PageTransition from "./components/PageTransition";

/* ── Auth gate helper ───────────── */
function Protected({ children }) {
  return (
    <>
      <SignedIn>{children}</SignedIn>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  );
}

/* ── Animated route wrapper ─────── */
function AnimatedRoutes() {
  const location = useLocation();
  const [showFx, setShowFx] = useState(false);
  const [path, setPath] = useState(location);

  useEffect(() => {
    if (location.pathname !== path.pathname) {
      setShowFx(true);
      const id = setTimeout(() => {
        setPath(location);
        setShowFx(false);
      }, 1600);
      return () => clearTimeout(id);
    }
  }, [location, path]);

  return (
    <>
      {showFx && <PageTransition />}
      <Routes location={location.pathname === path.pathname ? location : path}>
        <Route path="/" element={<Home />} />
        <Route path="/gaspacks" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/locator" element={<Locator />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/success" element={<OrderSuccess />} />
        <Route path="/cancel" element={<OrderCancel />} />
        <Route path="/test" element={<TailwindTest />} />

        <Route path="/sign-in" element={<CustomSignIn />} />
        <Route path="/sign-up" element={<CustomSignUp />} />
        <Route path="/sso-callback" element={<SsoCallback />} />

        <Route
          path="/account/*"
          element={
            <Protected>
              <AccountDashboard />
            </Protected>
          }
        />
        <Route
          path="/admin"
          element={
            <Protected>
              <AdminDashboard />
            </Protected>
          }
        />
      </Routes>
    </>
  );
}

/* ── App root ───────────────────── */
export default function App() {
  return (
    <Router>
      <Navbar />
      <CartDrawer />
      <AnimatedRoutes />
      <SiteFooter />
    </Router>
  );
}
