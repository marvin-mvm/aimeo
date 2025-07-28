import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Package, Wrench, Gift, MessageCircle, FolderOpen, Link2 } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { toast } from "sonner";

interface MenuVisibilityState {
  products: boolean;
  services: boolean;
  offers: boolean;
  asks: boolean;
  projects: boolean;
  socials: boolean;
}

const defaultVisibility: MenuVisibilityState = {
  products: true,
  services: true,
  offers: true,
  asks: true,
  projects: true,
  socials: true,
};

const menuItems = [
  {
    key: 'products' as keyof MenuVisibilityState,
    title: 'Products',
    description: 'Show/hide products section',
    icon: Package,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
  },
  {
    key: 'services' as keyof MenuVisibilityState,
    title: 'Services',
    description: 'Show/hide services section',
    icon: Wrench,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
  },
  {
    key: 'offers' as keyof MenuVisibilityState,
    title: 'Offers',
    description: 'Show/hide offers section',
    icon: Gift,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-100',
  },
  {
    key: 'asks' as keyof MenuVisibilityState,
    title: 'Asks',
    description: 'Show/hide asks section',
    icon: MessageCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-100',
  },
  {
    key: 'projects' as keyof MenuVisibilityState,
    title: 'Projects',
    description: 'Show/hide projects section',
    icon: FolderOpen,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-100',
  },
  {
    key: 'socials' as keyof MenuVisibilityState,
    title: 'Socials',
    description: 'Show/hide social links section',
    icon: Link2,
    color: 'text-teal-600',
    bgColor: 'bg-teal-100',
  },
];

export const MenuVisibilitySettings = () => {
  const { user } = useUserProfile();
  const [visibility, setVisibility] = useState<MenuVisibilityState>(defaultVisibility);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load visibility settings from database
  useEffect(() => {
    const loadVisibilitySettings = async () => {
      if (!user?.id) return;

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('menu_visibility')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) {
          console.error('Error loading visibility settings:', error);
          return;
        }

        if (data?.menu_visibility && typeof data.menu_visibility === 'object') {
          setVisibility({ ...defaultVisibility, ...(data.menu_visibility as unknown as MenuVisibilityState) });
        }
      } catch (error) {
        console.error('Error loading visibility settings:', error);
      } finally {
        setLoading(false);
      }
    };

    loadVisibilitySettings();
  }, [user?.id]);

  // Save visibility settings to database
  const saveVisibilitySettings = async (newVisibility: MenuVisibilityState) => {
    if (!user?.id) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ menu_visibility: newVisibility as any })
        .eq('user_id', user.id);

      if (error) {
        throw error;
      }

      toast.success('Menu visibility settings saved');
    } catch (error) {
      console.error('Error saving visibility settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (key: keyof MenuVisibilityState) => {
    const newVisibility = {
      ...visibility,
      [key]: !visibility[key],
    };
    
    setVisibility(newVisibility);
    await saveVisibilitySettings(newVisibility);
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Menu Visibility</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">Loading settings...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Menu Visibility</CardTitle>
        <p className="text-sm text-muted-foreground">
          Control which sections appear on your profile page
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isVisible = visibility[item.key];
          
          return (
            <div key={item.key} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${item.bgColor}`}>
                  <IconComponent className={`h-4 w-4 ${item.color}`} />
                </div>
                <div>
                  <Label htmlFor={item.key} className="text-sm font-medium">
                    {item.title}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`text-xs ${isVisible ? 'text-green-600' : 'text-gray-500'}`}>
                  {isVisible ? 'Visible' : 'Hidden'}
                </span>
                <Switch
                  id={item.key}
                  checked={isVisible}
                  onCheckedChange={() => handleToggle(item.key)}
                  disabled={saving}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};