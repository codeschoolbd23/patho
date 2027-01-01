import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import UserLayout from "../user/UserLayout";
import UserPortal from "../user/UserPortal";
import Loader from "../components/Loader";
import NotFound from "../components/NotFound";

const AdminLayout = lazy(() => import("../admin/AdminLayout"));
const AdminPanel = lazy(() => import("../admin/AdminPanel"));

export default function AppRouter({ subjects = [], categories }) {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route path="/" element={<UserLayout categories={categories} />}>
            <Route
              index
              element={
                <UserPortal subjects={subjects} categories={categories} />
              }
            />
          </Route>

          <Route path="/admin" element={<AdminLayout />}>
            <Route
              index
              element={
                <AdminPanel subjects={subjects} categories={categories} />
              }
            />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
