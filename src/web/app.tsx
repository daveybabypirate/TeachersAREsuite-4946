import { Route, Switch } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { Layout } from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Classrooms from "./pages/Classrooms";
import Lessons from "./pages/Lessons";
import Assignments from "./pages/Assignments";
import ImportGrade from "./pages/ImportGrade";
import Insights from "./pages/Insights";

function App() {
  return (
    <Provider>
      <Layout>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/classrooms" component={Classrooms} />
          <Route path="/lessons" component={Lessons} />
          <Route path="/assignments" component={Assignments} />
          <Route path="/import-grade" component={ImportGrade} />
          <Route path="/insights" component={Insights} />
        </Switch>
      </Layout>
      {import.meta.env.DEV && <AgentFeedback />}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
