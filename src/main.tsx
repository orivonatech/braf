import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import {preloadPublicRoute,installPublicLinkPrefetch} from "@/lib/publicRouteLoading";
import "./index.css";

const root=document.getElementById("root")!;
function start(){createRoot(root).render(<HelmetProvider><App/></HelmetProvider>);}
installPublicLinkPrefetch();
// Preload the actual destination on direct visits before mounting. No alternative
// page is inserted or briefly shown while the public bundle is being prepared.
const route=preloadPublicRoute(window.location.pathname);
if(route)void route.then(start,start);else start();
