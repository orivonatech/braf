import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import {preloadPublicRoute,installPublicLinkPrefetch} from "@/lib/publicRouteLoading";
import "./index.css";

const root=document.getElementById("root")!;
function start(){createRoot(root).render(<HelmetProvider><App/></HelmetProvider>);}
installPublicLinkPrefetch();
// Retain the server-delivered public HTML while the matching page bundle downloads.
// Private routes have no public snapshot and retain their secure authorization flow.
const publicSnapshot=root.querySelector('[data-public-first-paint]');
const route=publicSnapshot?preloadPublicRoute(window.location.pathname):undefined;
if(route)void route.then(start,start);else start();
