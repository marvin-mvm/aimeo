import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, ExternalLink } from "lucide-react";
import { useProfileView } from "@/hooks/useProfileView";
import { Skeleton } from "@/components/ui/skeleton";
import { PersonalChatbot } from "@/components/profile/PersonalChatbot";
import { FloatingChatBox } from "@/components/FloatingChatBox";
import { useNavigate } from "react-router-dom";
import { SearchType } from "@/components/search/SearchTypeToggle";

export const AimeoProfileEmbed = () => {
  const { profile, loading } = useProfileView("marvin-mata");
  const navigate = useNavigate();

  const handleStartChat = (message: string, searchType: SearchType = 'persona') => {
    const searchParams = new URLSearchParams();
    searchParams.set('message', message);
    searchParams.set('type', searchType);
    navigate(`/search?${searchParams.toString()}`);
  };

  if (loading) {
    return (
      <section className="py-16 bg-gradient-to-br from-slate-50 via-white to-slate-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Skeleton className="h-8 w-64 mx-auto mb-4" />
            <Skeleton className="h-4 w-96 mx-auto" />
          </div>
          <div className="max-w-2xl mx-auto">
            <Skeleton className="h-96 w-full rounded-2xl" />
          </div>
        </div>
      </section>
    );
  }

  if (!profile) {
    return null;
  }

  const getDisplayName = () => {
    if (profile.name && profile.surname) {
      return `${profile.name} ${profile.surname}`;
    }
    return profile.name || 'Profile';
  };

  const getInitials = () => {
    if (profile.name && profile.surname) {
      return `${profile.name[0]}${profile.surname[0]}`;
    }
    return profile.name ? profile.name[0] : 'P';
  };

  return (
    <section id="try-it" className="py-16 bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            See a Real Example in Action
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Experience how Aimeo transforms professional data into an interactive AI persona. Chat with this live example to see the power of AI-driven professional profiles.
          </p>
        </div>
        
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8">
          {/* Profile Showcase Card */}
          <Card className="relative overflow-hidden bg-white border border-gray-200 shadow-2xl hover:shadow-3xl transition-all duration-500 h-[297px]">
            <div className="absolute inset-0 bg-gradient-to-br from-gray-50/30 via-transparent to-gray-100/30 opacity-30" />
            
            <CardContent className="relative space-y-6 pt-6 h-full overflow-y-auto">
              {/* Header */}
              <div className="flex items-start gap-4">
                <Avatar className="h-20 w-20 border-4 border-background shadow-lg ring-2 ring-primary/20">
                  <AvatarImage src={profile?.avatar_url || ''} />
                  <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground text-xl font-bold">
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 space-y-2">
                  <div>
                    <h3 className="text-2xl font-bold text-foreground">{getDisplayName()}</h3>
                    {profile.country && (
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{profile.country}</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Source Links */}
                  {profile.links && profile.links.length > 0 && (
                    <div className="space-y-1">
                      {profile.links.slice(0, 3).map((link) => (
                        <a
                          key={link.id}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-xs text-primary hover:text-primary/80 transition-colors group"
                        >
                          <ExternalLink className="w-3 h-3 opacity-70 group-hover:opacity-100" />
                          <span className="truncate flex-1">
                            {link.title || new URL(link.url).hostname}
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* AI Summary or Bio */}
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-muted-foreground">About</h4>
                <p className="text-sm text-foreground leading-relaxed">
                  Marvin is the founder of aimeo.ai, a platform that allows professionals, small businesses, and freelancers to take control of their online presence and ensure that AI represents them accurately.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Personal Chatbot */}
          <div className="flex flex-col h-[297px]">
            <PersonalChatbot 
              profileId={profile.id}
              profileName={getDisplayName()}
            />
          </div>
        </div>

        {/* Search Tool - Full width to match combined cards above */}
        <div className="max-w-6xl mx-auto mt-8">
          <FloatingChatBox onStartChat={handleStartChat} />
        </div>
      </div>
    </section>
  );
};