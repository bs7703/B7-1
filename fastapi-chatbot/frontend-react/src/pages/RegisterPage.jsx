import { Link } from 'react-router'

export default function RegisterPage() {
  return (
    <main>
      <h1>회원가입</h1>
      <Link to="/login">로그인으로 이동</Link>
    </main>
  )
}