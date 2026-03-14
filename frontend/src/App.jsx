import { BrowserRouter, Routes, Route } from "react-router-dom";
import Mercado from "./pages/Mercado";
import Personaje from "./pages/Personaje";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Mercado />} />
        <Route path="/personaje" element={<Personaje />} />
      </Routes>
    </BrowserRouter>
  );
}