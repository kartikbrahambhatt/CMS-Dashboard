import React from "react";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

function SignInPopup({ closePopup }) {
  const { login } = useAuth();
  const API_BASE_URL = import.meta.env.VITE_DATABASE_URL;

  const handleSuccess = async (credentialResponse) => {
    try {
      const token = credentialResponse.credential;
      const response = await axios.post(`${API_BASE_URL}/api/google-login`, { token });

      login(response.data.user, response.data.token);
      toast.success("Signed in successfully");
      if (closePopup) closePopup();
    } catch (error) {
      console.error("Google login failed", error);
      toast.error("Google login failed. Please try again.");
    }
  };

  return (
    <div className="absolute top-full left-0 mt-2 z-50 bg-white p-6 rounded-lg shadow-lg">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => {
          console.error("Login Failed");
          toast.error("Google login failed");
        }}
      />
      <button
        onClick={() => closePopup && closePopup()}
        className="mt-4 px-4 py-2 w-full bg-red-600 text-white rounded hover:bg-red-700"
      >
        Close
      </button>
    </div>
  );
}

export default SignInPopup;
