import React from 'react';
import ReactDOM from 'react-dom/client';
import './main.css';
import {BrowserRouter, Route, Routes} from "react-router";
import Support from "./Support.tsx";
import App from "./Elements/App.tsx";

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

// Import the mock setup
import { setupFuseMock } from './mocks/fuseMock';

// Run the mock setup (it will ignore itself in production builds)
setupFuseMock();


root.render(
    <React.StrictMode>
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<App />} />
                {/*<Route path="/test" element={<App test />} />*/}
                <Route path="/support" element={<Support />} />
            </Routes>
        </BrowserRouter>
    </React.StrictMode>
);