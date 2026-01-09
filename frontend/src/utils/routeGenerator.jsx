import React from "react";
import ProtectedRoute from "../contexts/ProtectedRoute";

export function generateCrudRoutes(basePath, components, permissions) {
  const { List, Create, Edit , View } = components;
  const { listPerm, createPerm, editPerm } = permissions;

  return [
    {
      path: `${basePath}`,
      element: <ProtectedRoute requiredPermissions={[listPerm]}>{<List />}</ProtectedRoute>
    },
    {
      path: `${basePath}/new`,
      element: <ProtectedRoute requiredPermissions={[createPerm]}>{<Create />}</ProtectedRoute>
    },
    {
      path: `${basePath}/view/:id`,
      element: <ProtectedRoute requiredPermissions={[listPerm]}>{<View />}</ProtectedRoute>
    },
    {
      path: `${basePath}/:id`,
      element: <ProtectedRoute requiredPermissions={[editPerm]}>{<Edit />}</ProtectedRoute>
    },
    
  ];
}
