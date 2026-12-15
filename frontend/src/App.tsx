import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppShell } from './layouts/AppShell';
import { LoginPage } from './pages/LoginPage';
import { OverviewPage } from './pages/OverviewPage';
import { UserManagementPage } from './pages/UserManagementPage';
import { ModuleStubPage } from './pages/ModuleStubPage';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/"
          element={
            <ProtectedRoute allowedRoles={['CRO']}>
              <AppShell>
                <OverviewPage />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/leads"
          element={
            <ProtectedRoute allowedRoles={['CRO', 'MARKETING_OPS', 'SALES_REP']}>
              <AppShell>
                <ModuleStubPage
                  title="Unified Leads"
                  milestone="Milestone 3"
                  description="Centralized leads with cross-channel deduplication, ATL/BTL/TTL classification, and interaction history."
                />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/campaigns"
          element={
            <ProtectedRoute allowedRoles={['CRO', 'MARKETING_OPS']}>
              <AppShell>
                <ModuleStubPage
                  title="Campaign Management"
                  milestone="Milestone 3"
                  description="Multi-source campaigns and monthly INR marketing expenditure tracking."
                />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/imports"
          element={
            <ProtectedRoute allowedRoles={['CRO', 'MARKETING_OPS']}>
              <AppShell>
                <ModuleStubPage
                  title="Data Import & Export"
                  milestone="Milestone 3"
                  description="CSV/XLSX uploads with schema validation, deduplication summaries, error reporting, and lead export."
                />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/attribution"
          element={
            <ProtectedRoute allowedRoles={['CRO']}>
              <AppShell>
                <ModuleStubPage
                  title="Attribution & Analytics"
                  milestone="Milestone 5"
                  description="First-touch, last-touch, and linear multi-touch attribution across channels, campaigns, and industries."
                />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/insights"
          element={
            <ProtectedRoute allowedRoles={['CRO']}>
              <AppShell>
                <ModuleStubPage
                  title="Insights Feed"
                  milestone="Milestone 5"
                  description="Deterministic SQL & rule-based business insights ranked by financial impact."
                />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/prompt-dashboard"
          element={
            <ProtectedRoute allowedRoles={['CRO']}>
              <AppShell>
                <ModuleStubPage
                  title="AI Prompt Studio"
                  milestone="Milestone 7"
                  description="Natural-language analytics mapped strictly to validated backend operations."
                />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/scoring"
          element={
            <ProtectedRoute allowedRoles={['CRO', 'MARKETING_OPS']}>
              <AppShell>
                <ModuleStubPage
                  title="Lead Scoring"
                  milestone="Milestone 6"
                  description="Explainable 0-100 weighted lead scoring across company fit, job role, engagement, and source quality."
                />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/planner"
          element={
            <ProtectedRoute allowedRoles={['CRO']}>
              <AppShell>
                <ModuleStubPage
                  title="Investment Planner"
                  milestone="Milestone 6"
                  description="Monthly spend payback cohorts, what-if diminishing returns simulator, and Q+1 budget recommendations."
                />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/sales"
          element={
            <ProtectedRoute allowedRoles={['CRO', 'SALES_REP']}>
              <AppShell>
                <ModuleStubPage
                  title="Sales Team Performance"
                  milestone="Milestone 9"
                  description="Shared scoreboard for human salespeople and AI-assisted deals, meetings, pipeline, and won revenue."
                />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/agents"
          element={
            <ProtectedRoute allowedRoles={['CRO']}>
              <AppShell>
                <ModuleStubPage
                  title="Agent Control Center"
                  milestone="Milestone 8 & 9"
                  description="Scoped agent API keys, audit logs, CRM sync status, and self-learning skill.md generation."
                />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={['CRO']}>
              <AppShell>
                <UserManagementPage />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
