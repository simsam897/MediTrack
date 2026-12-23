import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

const ProtectedRoute = ({
  children,
  allowedRoles,
  allowPasswordChange = false,
}) => {
  const { user, isAuthenticated, authChecked } = useSelector(
    (state) => state.auth,
  );
  console.log("AUTH STATE:", {
    user,
    isAuthenticated,
    authChecked,
  });
  // Wait until the backend authentication check finishes
  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F3F6F3]">
        <p className="text-[#23483F] font-medium">Checking authentication...</p>
      </div>
    );
  }

  // User is not logged in
  if (!isAuthenticated || !user) {
    return <Navigate to="/signin" replace />;
  }

  // Force temporary-password users to change their password
  if (user.mustChangePassword && !allowPasswordChange) {
    return <Navigate to="/change-password" replace />;
  }

  // Prevent users with completed password changes from revisiting this page
  if (!user.mustChangePassword && allowPasswordChange) {
    return <Navigate to="/dashboard" replace />;
  }

  // Check role permissions
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F3F6F3]">
        <h1 className="text-3xl font-bold text-[#23483F]">Access Denied</h1>
        <p className="text-gray-500 mt-2">
          You do not have permission to access this page.
        </p>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
