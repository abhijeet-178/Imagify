import React, { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import axios from 'axios';
import { useNavigate } from "react-router-dom";

export const AppContext = createContext();

const AppContextProvider = (props) => {
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [credits, setCredits] = useState(0);

  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const navigate = useNavigate();

  const loadCreditsData = async () => {
  try {
    const { data } = await axios.get(`${backendUrl}/api/user/credits`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (data.success) {
      setCredits(data.credits);
      setUser((prevUser) => ({
        ...prevUser,
        name: data.user.name, // keep name
        creditBalance: data.credits // update credits properly
      }));
    }
  } catch (error) {
    toast.error("Failed to load credits");
    console.error("loadCreditsData error:", error.message);
  }
};


  const generateImage = async (prompt) => {
  if (!prompt || prompt.trim() === "") {
    toast.error("Prompt is required to generate an image.");
    return;
  }

  try {
    const { data } = await axios.post(
      backendUrl + '/api/image/generate-image',
      { prompt },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (data.success) {
      loadCreditsData();
      return data.resultImage;
    } else {
      toast.error(data.message || "Image generation failed");
      loadCreditsData();
      if (data.creditBalance === 0) navigate('/buy');
    }
  } catch (error) {
    toast.error(error.response?.data?.message || error.message);
  }
};


  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
  };

  useEffect(() => {
    if (token) loadCreditsData();
  }, [token]);

  const value = {
    user, setUser, showLogin, setShowLogin,
    backendUrl, token, setToken,
    credits, setCredits,
    loadCreditsData, logout, generateImage
  };

  return (
    <AppContext.Provider value={value}>
      {props.children}
    </AppContext.Provider>
  );
};

export default AppContextProvider;
