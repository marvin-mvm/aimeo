import React from 'react';
import { useNavigate } from 'react-router-dom';

export const October3AnnouncementBar = () => {
  const navigate = useNavigate();

  return (
    <div 
      onClick={() => navigate('/auth?mode=signup')}
      className="bg-slate-900 text-center py-3 px-4 text-sm shadow-lg cursor-pointer hover:bg-slate-800 transition-all duration-300"
    >
      <p className="font-bold text-white">
        🎉 PROMO: Unlimited Free Image Generation Until October 5, 2025 For All (Free/Premium) Users - Click to Sign Up!
      </p>
    </div>
  );
};
