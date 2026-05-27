import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Search from "@/pages/search";
import Details from "@/pages/details";
import Brief from "@/pages/brief";
import Leads from "@/pages/leads";
import Layout from "@/components/layout";
import { ApiKeyProvider } from "@/context/api-key-context";
import { useEffect } from "react";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Search} />
        <Route path="/details/:placeId" component={Details} />
        <Route path="/brief/:placeId" component={Brief} />
        <Route path="/leads" component={Leads} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ApiKeyProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </ApiKeyProvider>
    </QueryClientProvider>
  );
}

export default App;
