import { createBrowserRouter } from 'react-router-dom'
import LandingPage from '../pages/LandingPage'
import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
import DashboardPage from '../pages/DashboardPage'
import NotificationsPage from '../pages/NotificationsPage'
import ProfilePage from '../pages/ProfilePage'
import ProjectOverviewPage from '../pages/ProjectOverviewPage'
import ProjectTasksPage from '../pages/ProjectTasksPage'
import ProjectMembersPage from '../pages/ProjectMembersPage'
import ProjectSettingsPage from '../pages/ProjectSettingsPage'
import PlaceholderPage from '../pages/PlaceholderPage'
import { ProtectedRoute } from './ProtectedRoute'
import { PublicOnlyRoute } from './PublicOnlyRoute'
import AppLayout from '../layouts/AppLayout'
import ProjectLayout from '../layouts/ProjectLayout'

export const router = createBrowserRouter([
  // ── Public landing ────────────────────────────────────────────────────────
  {
    path: '/',
    element: <LandingPage />,
  },

  // ── Public-only (redirect to /dashboard if already logged in) ────────────
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/register',
        element: <RegisterPage />,
      },
    ],
  },

  // ── Protected (redirect to /login if not authenticated) ──────────────────
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: '/dashboard',
            element: <DashboardPage />,
          },
          {
            path: '/notifications',
            element: <NotificationsPage />,
          },
          {
            path: '/profile',
            element: <ProfilePage />,
          },
          {
            path: '/projects/:projectId',
            element: <ProjectLayout />,
            children: [
              {
                index: true,
                element: <ProjectOverviewPage />,
              },
              {
                path: 'tasks',
                element: <ProjectTasksPage />,
              },
              {
                path: 'members',
                element: <ProjectMembersPage />,
              },
              {
                path: 'settings',
                element: <ProjectSettingsPage />,
              },
            ],
          },
        ],
      },
    ],
  },

  // ── 404 ──────────────────────────────────────────────────────────────────
  {
    path: '*',
    element: <PlaceholderPage title="Page not found" />,
  },
])
