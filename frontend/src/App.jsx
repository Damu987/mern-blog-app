import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import RootLayout from './layouts/RootLayout';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import Dashboard from './pages/Dashboard';
import Posts from './pages/Posts';
import CreatePost from './pages/CreatePost';
import SinglePost from './pages/SinglePost';

import RequireAuth from './components/RequireAuth';
import EditPost from './pages/EditPost';


const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,

    children: [

      // PUBLIC ROUTES
      {
        path: 'login',
        element: <Login />
      },

      {
        path: 'signup',
        element: <SignUp />
      },

      // PROTECTED ROUTES
      {
        element: <RequireAuth />,

        children: [

          {
            path: 'dashboard',
            element: <Dashboard />
          },

          {
            path: 'posts',
            element: <Posts />
          },
          {
            path: 'create-post',
            element: <CreatePost />
          },
          {
            path:'posts/:id',
            element: <SinglePost />
          },
          {
            path:'posts/edit/:id',
            element: <EditPost />
          }

        ]
      }

    ],
  },
]);

function App() {
  return <RouterProvider router={router} />
}

export default App;