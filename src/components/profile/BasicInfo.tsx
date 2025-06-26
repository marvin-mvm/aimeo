import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ProfileData } from "@/types/profile";

interface BasicInfoProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  points: number;
}

export const BasicInfo = ({
  profile,
  onUpdate,
  points
}: BasicInfoProps) => {
  const workDescriptionLength = profile.workDescription?.length || 0;
  const maxWorkDescriptionLength = 180;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Basic Information
          <span className="text-sm font-normal bg-purple-100 text-purple-700 px-3 py-1 rounded-full">
            {points} points
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="name">First Name *</Label>
            <Input
              id="name"
              value={profile.name}
              onChange={(e) => onUpdate({ name: e.target.value })}
              placeholder="Enter your first name"
            />
          </div>
          <div>
            <Label htmlFor="surname">Last Name</Label>
            <Input
              id="surname"
              value={profile.surname || ''}
              onChange={(e) => onUpdate({ surname: e.target.value })}
              placeholder="Enter your last name"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="nickname">Nickname</Label>
            <Input
              id="nickname"
              value={profile.nickname || ''}
              onChange={(e) => onUpdate({ nickname: e.target.value })}
              placeholder="How should people know you?"
            />
          </div>
          <div>
            <Label htmlFor="country">Country</Label>
            <Input
              id="country"
              value={profile.country || ''}
              onChange={(e) => onUpdate({ country: e.target.value })}
              placeholder="Where are you based?"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="birthday">Birthday</Label>
          <Input
            id="birthday"
            type="date"
            value={profile.birthday || ''}
            onChange={(e) => onUpdate({ birthday: e.target.value })}
          />
        </div>

        <div>
          <Label htmlFor="work_description">Work Description *</Label>
          <div className="space-y-2">
            <Textarea
              id="work_description"
              value={profile.workDescription || ''}
              onChange={(e) => {
                if (e.target.value.length <= maxWorkDescriptionLength) {
                  onUpdate({ workDescription: e.target.value });
                }
              }}
              placeholder="Describe what you do professionally..."
              rows={2}
            />
            <div className="flex justify-between text-sm text-gray-500">
              <span>Required field</span>
              <span>{workDescriptionLength}/{maxWorkDescriptionLength}</span>
            </div>
          </div>
        </div>

        <div>
          <Label htmlFor="bio">About You *</Label>
          <Textarea
            id="bio"
            value={profile.bio}
            onChange={(e) => onUpdate({ bio: e.target.value })}
            placeholder="Tell us about yourself, your interests, and your story..."
            rows={3}
          />
        </div>
      </CardContent>
    </Card>
  );
};
