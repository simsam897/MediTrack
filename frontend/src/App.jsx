import { useEffect } from "react";
import API from "./apiClient/API";

function App() {
  useEffect(() => {
    const testConnection = async () => {
      try {
        const response = await API.get("/analytics/monthly", {
          params: {
            month: 10,
            year: 2026,
          },
        });

        console.log("Backend response:", response.data);



        
      } catch (error) {
        console.log("API Error:", error.response?.data || error.message);
      }
    };

    testConnection();
  }, []);

  return (
    <div>
      <h1>MediTrack</h1>
      <p>Testing backend connection...</p>

    </div>
  );
}

export default App;
