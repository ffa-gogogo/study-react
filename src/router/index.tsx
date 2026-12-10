import { Routes, Route } from "react-router-dom";
import Home from "../containers/index/index.tsx";
import Map from "../containers/map/index.tsx";
import HomePage from "../containers/index-page/index.tsx";
import Year2027 from "../containers/year2027/index.tsx";

function App() {
  return (
    <div>
      {/* 路由匹配 */}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/luckly" element={<Home />} />
        <Route path="/map" element={<Map />} />
        <Route path="/2027" element={<Year2027 />} />
      </Routes>
    </div>
  );
}

export default App;
