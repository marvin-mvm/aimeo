
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileCreation } from "@/components/ProfileCreation";
import { AISearchInterface } from "@/components/AISearchInterface";
import { UserProfiles } from "@/components/UserProfiles";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";

const Index = () => {
  const [activeTab, setActiveTab] = useState<'search' | 'create' | 'profiles'>('search');
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleCreateProfileClick = () => {
    if (user) {
      navigate("/user");
    } else {
      navigate("/auth");
    }
  };

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-purple-600">aimeo</h1>
              <span className="text-sm text-gray-500">AI-enhanced professional profiles</span>
            </div>
            <div className="flex items-center space-x-4">
              <nav className="flex space-x-4">
                <Button
                  variant={activeTab === 'search' ? 'default' : 'ghost'}
                  onClick={() => setActiveTab('search')}
                >
                  AI Search
                </Button>
                <Button
                  variant={activeTab === 'create' ? 'default' : 'ghost'}
                  onClick={handleCreateProfileClick}
                >
                  Create Profile
                </Button>
                <Button
                  variant={activeTab === 'profiles' ? 'default' : 'ghost'}
                  onClick={() => setActiveTab('profiles')}
                >
                  Browse Profiles
                </Button>
              </nav>
              
              {user ? (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Welcome, {user.email}</span>
                  <Button variant="outline" onClick={handleSignOut}>
                    Sign Out
                  </Button>
                </div>
              ) : (
                <Button onClick={() => navigate("/auth")}>
                  Sign In
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'search' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Discover Professionals with AI
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Search through verified profiles of creators, freelancers, and entrepreneurs
              </p>
            </div>
            <AISearchInterface />
          </div>
        )}

        {activeTab === 'profiles' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Featured Profiles
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Browse verified professional profiles
              </p>
            </div>
            <UserProfiles />
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
