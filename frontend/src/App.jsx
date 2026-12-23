import { RouterProvider } from "react-router-dom";
import router from "./router/router";
import { getCurrentUser } from "./features/auth/authSlice";
import { useDispatch } from "react-redux";
import { useEffect, useRef } from "react";

function AuthInitializer({ children }) {
  const dispatch = useDispatch();
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      dispatch(getCurrentUser());
    }
  }, [dispatch]);

  return children;
}

const App = () => {
  return (
    <AuthInitializer>
      <RouterProvider router={router} />
    </AuthInitializer>
  );
};

export default App;
