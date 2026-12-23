import { createBrowserRouter, Navigate } from 'react-router'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ChatPage from './pages/ChatPage.jsx'
import chatLoader from './loaders/chatLoader.js'
import AuthLoading from './components/AuthLoading.jsx'
import AuthError from './components/AuthError.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  {
    path: '/login',
    Component: LoginPage,
  },
  {
    path: '/register',
    Component: RegisterPage,
  },
  {
    path: '/chat',
    loader: chatLoader,
    HydrateFallback: AuthLoading,
    ErrorBoundary: AuthError,
    Component: ChatPage,
  },
  {
    path: '*',
    Component: NotFoundPage,
  },
])
