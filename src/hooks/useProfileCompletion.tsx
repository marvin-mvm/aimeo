import { useMemo } from 'react';
import { useUserProfile } from './useUserProfile';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface ProfileCompletionData {
  percentage: number;
  completedSections: string[];
  missingSections: string[];
  suggestions: string[];
  isNewUser: boolean;
}

export const useProfileCompletion = (): ProfileCompletionData => {
  const { user } = useUserProfile();
  const [profile, setProfile] = useState<any>(null);
  const [links, setLinks] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [asks, setAsks] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      // Fetch profile data
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      if (profileData) {
        setProfile(profileData);

        // Fetch related data
        const [linksRes, productsRes, offersRes, asksRes, projectsRes] = await Promise.all([
          supabase.from('links').select('*').eq('profile_id', profileData.id),
          supabase.from('products').select('*').eq('profile_id', profileData.id),
          supabase.from('offers').select('*').eq('profile_id', profileData.id),
          supabase.from('asks').select('*').eq('profile_id', profileData.id),
          supabase.from('projects').select('*').eq('profile_id', profileData.id)
        ]);

        setLinks(linksRes.data || []);
        setProducts(productsRes.data || []);
        setOffers(offersRes.data || []);
        setAsks(asksRes.data || []);
        setProjects(projectsRes.data || []);
      }
    };

    fetchData();
  }, [user]);

  const completionData = useMemo(() => {
    if (!profile) {
      return {
        percentage: 0,
        completedSections: [],
        missingSections: ['basic-info', 'bio', 'links', 'products', 'ai-summary'],
        suggestions: ['Start by filling out your basic information'],
        isNewUser: true
      };
    }

    const sections = {
      'basic-info': Boolean(profile.name && profile.surname),
      'bio': Boolean(profile.bio && profile.bio.length > 10),
      'links': links.length > 0,
      'products': products.length > 0,
      'offers': offers.length > 0,
      'asks': asks.length > 0,
      'projects': projects.length > 0,
      'ai-summary': Boolean(profile.ai_summary),
    };

    const completedSections = Object.entries(sections)
      .filter(([_, completed]) => completed)
      .map(([section]) => section);

    const missingSections = Object.entries(sections)
      .filter(([_, completed]) => !completed)
      .map(([section]) => section);

    const totalSections = Object.keys(sections).length;
    const percentage = Math.round((completedSections.length / totalSections) * 100);

    // Generate contextual suggestions
    const suggestions: string[] = [];
    if (!sections['basic-info']) {
      suggestions.push('Complete your basic information (name, surname)');
    } else if (!sections['bio']) {
      suggestions.push('Add a compelling bio to tell your story');
    } else if (!sections['links']) {
      suggestions.push('Add your portfolio links to showcase your work');
    } else if (!sections['products'] && !sections['offers']) {
      suggestions.push('Add products or services you offer');
    } else if (!sections['ai-summary']) {
      suggestions.push('Generate an AI summary to highlight your expertise');
    } else {
      suggestions.push('Your profile looks great! Consider adding asks or projects');
    }

    const isNewUser = percentage < 25 && completedSections.length <= 2;

    return {
      percentage,
      completedSections,
      missingSections,
      suggestions,
      isNewUser
    };
  }, [profile, links, products, offers, asks, projects]);

  return completionData;
};