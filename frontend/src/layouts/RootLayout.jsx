import { Outlet, Link } from 'react-router-dom';


const RootLayout = () => {
  return (
    <main>
        <nav>
            <Link to='/login'>Login</Link>
            <Link to='/signup'>SignUp</Link>
            <Link to='/dashboard'>Dashboard</Link>
            <Link to='/posts'>Post</Link>
        </nav>
        <Outlet />
    </main>
  )
}

export default RootLayout