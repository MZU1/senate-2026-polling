import React from "react";
import ReactDOM from "react-dom/client";
import ElectionCenter2028 from "./ElectionCenter2028";
import ReviewerConsole from "./ReviewerConsole";

const isReviewerRoute = window.location.pathname === "/review" || window.location.pathname === "/review/";
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {isReviewerRoute ? <ReviewerConsole /> : <ElectionCenter2028 />}
  </React.StrictMode>
);
