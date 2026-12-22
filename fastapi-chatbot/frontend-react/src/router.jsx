import { createBrowserRouter, Navigate } from 'react-router'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ChatPage from './pages/ChatPage.jsx'
import chatLoader from './loaders/chatLoader.js'
import AuthLoading from './components/AuthLoading.jsx'
import AuthError from './components/AuthError.jsx'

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
    element: (
      <main>
        <h1>페이지를 찾을 수 없습니다.</h1>
        <a href="/login">로그인으로 이동</a>
      </main>
    ),
  },
])
