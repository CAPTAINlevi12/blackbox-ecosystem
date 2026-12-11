import { createBrowserRouter } from "react-router-dom";
import { Layout } from "./Layout";
import { LandingPage } from "../pages/LandingPage";
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { DashboardPage } from "../pages/DashboardPage";
import { ProgressPage } from "../pages/ProgressPage";
import { ProfilePage } from "../pages/ProfilePage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { InvestigateLandingPage } from "../modules/investigate/InvestigateLandingPage";
import { WhatIfLandingPage } from "../modules/what-if/WhatIfLandingPage";
import { ExploreLandingPage } from "../modules/explore/ExploreLandingPage";
import { LabLandingPage } from "../modules/lab/LabLandingPage";
import { ConstructLandingPage } from "../modules/construct/ConstructLandingPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    element: <Layout />,
    children: [
      { path: "/dashboard", element: <DashboardPage /> },
      { path: "/progress", element: <ProgressPage /> },
      { path: "/profile", element: <ProfilePage /> },
      { path: "/modules/investigate", element: <InvestigateLandingPage /> },
      { path: "/modules/what-if", element: <WhatIfLandingPage /> },
      { path: "/modules/explore", element: <ExploreLandingPage /> },
      { path: "/modules/lab", element: <LabLandingPage /> },
      { path: "/modules/construct", element: <ConstructLandingPage /> },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
