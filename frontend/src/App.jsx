import React from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "./routes/index";
import 'simplebar-react/dist/simplebar.min.css';
import './App.css'

export default function App() {

  return <RouterProvider router={router} />;
}