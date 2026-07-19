import { createBrowserRouter, Navigate } from 'react-router-dom';
import { PublicFormPage } from '../features/form/pages/PublicFormPage';

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/form/demo" replace /> },
  { path: '/form/:formId', element: <PublicFormPage /> },
  { path: '*', element: <Navigate to="/form/demo" replace /> },
]);
