import { BrowserRouter } from "react-router-dom";
// import Sidebar from "./components/layout/Sidebar";
// import DashboardLayout from "./components/layout/DashboardLayout";
import AppRoutes from './routes/AppRoutes'

function App() {
  return (
    <BrowserRouter>
      {/* <Sidebar /> */}
      {/* <DashboardLayout /> */}
       <AppRoutes />

    </BrowserRouter>
  );
}

export default App;