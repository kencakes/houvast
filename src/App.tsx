
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import AppLayout from "./components/layout/AppLayout/AppLayout";

import Dashboard from "./pages/Dashboard/Dashboard";
import SignalingPlan from "./pages/SignalingPlan/SignalingPlan";
import Toolbox from "./pages/Toolbox/Toolbox";
import CommunicationCards from "./pages/CommunicationCards/CommunicationCards";
import Help from "./pages/Help/Help";
import PrintPlan from "./pages/PrintPlan/PrintPlan";
import CheckIns from "./pages/CheckIns/CheckIns";
import SupportPrint from "./pages/SupportPrint/SupportPrint";
import Settings from "./pages/Settings/Settings";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />

          <Route
            path="plan"
            element={<SignalingPlan />}
          />

          <Route
            path="plan/print"
            element={<PrintPlan />}
          />

          <Route
            path="support/print"
            element={<SupportPrint />}
          />

          <Route
            path="check-ins"
            element={<CheckIns />}
          />

          <Route
            path="toolbox"
            element={<Toolbox />}
          />

          <Route
            path="communication"
            element={<CommunicationCards />}
          />

          <Route
            path="help"
            element={<Help />}
          />

          <Route
            path="settings"
            element={<Settings />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Route>
      </Routes>
    </HashRouter>
  );
}
