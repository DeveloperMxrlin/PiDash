import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

import App from './pages/App';
import Home from './pages/home/Home';
import Admin from './pages/admin/Admin';
import FileBrowserPage from './pages/filebrowser/FileBrowserPage';
import Viewer from './pages/viewer/Viewer';
import Loading from './components/loading/Loading';

//import reportWebVitals from './reportWebVitals';
import {createBrowserRouter, RouterProvider} from 'react-router-dom';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';

const queryClient = new QueryClient();

const router = createBrowserRouter([
  {path: '/', element: <App />},
  {path: '/home', element: <Home/>},
  {path: '/admin', element: <Admin/>},
  {path: '/filebrowser/*', element: <FileBrowserPage/>},
  {path: '/viewer/*', element: <Viewer/>},
  {path: '/loading', element: <Loading/>}
]);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router}/>
    </QueryClientProvider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
// reportWebVitals();
