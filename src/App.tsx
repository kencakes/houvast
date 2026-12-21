
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Dashboard from "./pages/Dashboard/Dashboard";
import SignalingPlan from "./pages/SignalingPlan/SignalingPlan";
import Toolbox from "./pages/Toolbox/Toolbox";
import AppLayout from "./components/layout/AppLayout/AppLayout";

function App() {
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
            path="toolbox"
            element={<Toolbox />}
          />
          
          <Route
            path="communication"
            element={<h1>Communicatiekaartjes.</h1>}
          />

          <Route
            path="help"
            element={
              <section>
                <h1>Ik heb hulp nodig.</h1>
                <p>
                  Ik vind het moeilijk om te praten,
                  maar ik heb nu hulp nodig.
                  Kan je even bij me blijven?
                </p>
                <p>
                  Als ik me niet veilig voel, vraag ik
                  onmiddellijk hulp aan de verpleging
                  of een hulpverlener.
                </p>
              </section>
            }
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

export default App;
