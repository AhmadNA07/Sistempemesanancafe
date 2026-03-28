import { createBrowserRouter } from "react-router";
import { CustomerPage } from "./pages/CustomerPage";
import { KasirPage } from "./pages/KasirPage";
import { AdminPage } from "./pages/AdminPage";
import { SuccessPage } from "./pages/SuccessPage";
import { HomePage } from "./pages/HomePage";
import { TrackingPage } from "./pages/TrackingPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: HomePage,
  },
  {
    path: "/customer",
    Component: CustomerPage,
  },
  {
    path: "/kasir",
    Component: KasirPage,
  },
  {
    path: "/admin",
    Component: AdminPage,
  },
  {
    path: "/success/:orderId",
    Component: SuccessPage,
  },
  {
    path: "/tracking/:orderId",
    Component: TrackingPage,
  },
]);