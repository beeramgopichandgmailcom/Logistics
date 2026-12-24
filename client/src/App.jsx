
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Logistics from "./pages/Logistics";
import GuestShipping from "./pages/GuestShipping";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/logistics" element={<Logistics />} />

        <Route
          path="/logistics/guest-shipping"
          element={<GuestShipping />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
