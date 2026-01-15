import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '@/features/auth/LoginPage';
import AuthGuard from '@/features/auth/AuthGuard';
import OperatorHomePage from '@/features/operator/OperatorHomePage';
import OperatorJobListPage from '@/features/operator/OperatorJobListPage';
import OperatorJobDetailPage from '@/features/operator/OperatorJobDetailPage';
import OperatorStageExecutePage from '@/features/operator/OperatorStageExecutePage';
import SupervisorDashboardPage from '@/features/supervisor/SupervisorDashboardPage';
import SupervisorJobListPage from '@/features/supervisor/SupervisorJobListPage';
import SupervisorJobDetailPage from '@/features/supervisor/SupervisorJobDetailPage';
import SupervisorIssueListPage from '@/features/supervisor/SupervisorIssueListPage';
import SupervisorIssueDetailPage from '@/features/supervisor/SupervisorIssueDetailPage';
import CheckDashPage from '@/features/checkdash/pages/CheckDashPage';
import ManagerDashboardPage from '@/features/manager/ManagerDashboardPage';


import ManagerJobsOverviewPage from '@/features/manager/ManagerJobsOverviewPage';
import ManagerDailyReportPage from '@/features/manager/reports/ManagerDailyReportPage';
import ManagerJobDetailPage from '@/features/manager/ManagerJobDetailPage';
import WorkAreasPage from '@/features/manager/WorkAreasPage';
import WorkLinesPage from '@/features/manager/WorkLinesPage';
import RoutesPage from '@/features/manager/RoutesPage';
import JobModelsPage from '@/features/manager/JobModelsPage';
import ProductionAssignmentPage from '@/features/manager/ProductionAssignmentPage';
import UserManagementPage from '@/features/manager/masterdata/UserManagementPage';
import { WorkerManagementPage } from '@/features/manager/WorkerManagementPage';
import ChecklistTemplatesPage from '@/features/admin/checklistTemplates/ChecklistTemplatesPage';
import ChecklistTemplateDetailPage from '@/features/admin/checklistTemplates/ChecklistTemplateDetailPage';
import { ChecksheetsPage } from '@/features/manager/ChecksheetsPage';
import NotificationsAdminPage from '@/features/admin/notifications/NotificationsAdminPage';
import AuditLogsPage from '@/features/admin/audit/AuditLogsPage';
import AdminJobsLayout from '@/features/admin/jobs/AdminJobsLayout';
import AdminJobListPage from '@/features/admin/jobs/AdminJobListPage';
import AdminJobCreatePage from '@/features/admin/jobs/AdminJobCreatePage';
import AdminJobImportPage from '@/features/admin/jobs/AdminJobImportPage';
import AdminJobImportBatchDetailPage from '@/features/admin/jobs/AdminJobImportBatchDetailPage';
import FactoryOverviewPage from '@/features/analytics/FactoryOverviewPage';
import LineQualityPage from '@/features/analytics/LineQualityPage';
import OperatorAssignmentPage from '@/features/analytics/OperatorAssignmentPage';
import OperatorLayout from '@/components/layout/OperatorLayout';
import MainLayout from '@/components/layout/MainLayout';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import { UserRole } from '@/config/roles';
import {
    AUTH_LOGIN,
} from '@/config/routePaths';

// Placeholder for Admin Home
const AdminHomePlaceholder = () => <div className="p-4 text-white">Admin Home (TODO)</div>;

export const AppRoutes = () => {
    return (
        <Routes>
            <Route path={AUTH_LOGIN} element={<LoginPage />} />

            {/* Protected Routes */}

            {/* Operator Routes */}
            <Route element={<AuthGuard allowedRoles={[UserRole.DEO, 'OPERATOR']} />}>
                <Route path="/operator" element={
                    <ErrorBoundary>
                        <OperatorLayout />
                    </ErrorBoundary>
                }>
                    <Route path="home" element={<OperatorHomePage />} />
                    <Route path="jobs" element={<OperatorJobListPage />} />
                    <Route path="jobs/:jobId" element={<OperatorJobDetailPage />} />
                    <Route path="jobs/:jobId/stages/:jobStageId" element={<OperatorStageExecutePage />} />
                    <Route index element={<Navigate to="home" replace />} />
                </Route>
            </Route>

            {/* Supervisor Routes */}
            <Route element={<AuthGuard allowedRoles={[UserRole.SUPERVISOR]} />}>
                <Route path="/supervisor" element={
                    <ErrorBoundary>
                        <MainLayout />
                    </ErrorBoundary>
                }>
                    <Route path="dashboard" element={<SupervisorDashboardPage />} />
                    <Route path="jobs" element={<SupervisorJobListPage />} />
                    <Route path="jobs/:jobId" element={<SupervisorJobDetailPage />} />
                    <Route path="issues" element={<SupervisorIssueListPage />} />
                    <Route path="issues/:issueId" element={<SupervisorIssueDetailPage />} />
                    <Route index element={<Navigate to="dashboard" replace />} />
                </Route>
            </Route>

            {/* Manager Routes */}
            <Route element={<AuthGuard allowedRoles={[UserRole.MANAGER, UserRole.ADMIN]} />}>
                <Route path="/manager" element={
                    <ErrorBoundary>
                        <MainLayout />
                    </ErrorBoundary>
                }>
                    <Route path="dashboard" element={<ManagerDashboardPage />} />
                    <Route path="checkdash" element={<CheckDashPage />} />
                    <Route path="jobs" element={<ManagerJobsOverviewPage />} />
                    <Route path="jobs/:jobId" element={<ManagerJobDetailPage />} />
                    <Route path="work-areas" element={<WorkAreasPage />} />
                    <Route path="work-lines" element={<WorkLinesPage />} />
                    <Route path="routes" element={<RoutesPage />} />
                    <Route path="job-models" element={<JobModelsPage />} />
                    <Route path="production-assignment" element={<ProductionAssignmentPage />} />
                    <Route path="reports" element={<ManagerDailyReportPage />} />
                    <Route path="users" element={<UserManagementPage />} />
                    <Route path="workers" element={<WorkerManagementPage />} />
                    <Route path="checklist-templates" element={<ChecksheetsPage />} />
                    <Route path="checklist-templates/:id" element={<ChecklistTemplateDetailPage />} />

                    <Route path="notifications" element={<NotificationsAdminPage />} />
                    <Route index element={<Navigate to="dashboard" replace />} />
                </Route>
            </Route>

            <Route element={<AuthGuard allowedRoles={[UserRole.ADMIN]} />}>
                <Route path="/admin" element={
                    <ErrorBoundary>
                        <MainLayout />
                    </ErrorBoundary>
                }>
                    <Route index element={<AdminHomePlaceholder />} />
                    <Route path="audit-logs" element={<AuditLogsPage />} />
                </Route>
            </Route>

            {/* Admin/Planner Job Management */}
            <Route element={<AuthGuard allowedRoles={[UserRole.ADMIN, UserRole.MANAGER, UserRole.PLANNER]} />}>
                <Route path="/admin/jobs" element={
                    <ErrorBoundary>
                        <MainLayout />
                    </ErrorBoundary>
                }>
                    <Route element={<AdminJobsLayout />}>
                        <Route index element={<AdminJobListPage />} />
                        <Route path="create" element={<AdminJobCreatePage />} />
                        <Route path="import" element={<AdminJobImportPage />} />
                        <Route path="import/batches/:batchId" element={<AdminJobImportBatchDetailPage />} />
                    </Route>
                </Route>
            </Route>

            {/* Analytics Routes */}
            <Route element={<AuthGuard allowedRoles={[UserRole.MANAGER, UserRole.ADMIN, UserRole.SUPERVISOR]} />}>
                <Route path="/analytics/factory-overview" element={
                    <ErrorBoundary>
                        <MainLayout />
                    </ErrorBoundary>
                }>
                    <Route index element={<FactoryOverviewPage />} />
                </Route>
                <Route path="/analytics/line-quality" element={
                    <ErrorBoundary>
                        <MainLayout />
                    </ErrorBoundary>
                }>
                    <Route index element={<LineQualityPage />} />
                </Route>
                <Route path="/analytics/operator-assignment" element={
                    <ErrorBoundary>
                        <MainLayout />
                    </ErrorBoundary>
                }>
                    <Route index element={<OperatorAssignmentPage />} />
                </Route>
            </Route>

            {/* Default Redirect */}
            <Route path="*" element={<Navigate to={AUTH_LOGIN} replace />} />
        </Routes>
    );
};

