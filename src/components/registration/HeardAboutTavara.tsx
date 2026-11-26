import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';

export const HEARD_ABOUT_OPTIONS = [
  { value: 'friend_family', label: 'A friend or family member' },
  { value: 'caregiver_nurse', label: 'A caregiver or nurse I know' },
  { value: 'whatsapp', label: 'WhatsApp (message, status or channel)' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'google_search', label: 'Google search' },
  { value: 'tavara_blog', label: 'Tavara blog' },
  { value: 'flyer_poster', label: 'Flyer or poster' },
  { value: 'church_community', label: 'Church or community group' },
  { value: 'doctor_hospital', label: 'Doctor, clinic or hospital' },
  { value: 'pharmacy', label: 'Pharmacy' },
  { value: 'workplace', label: 'Workplace or colleague' },
  { value: 'event_workshop', label: 'Event or workshop' },
  { value: 'radio_tv_news', label: 'Radio, TV or newspaper' },
  { value: 'other', label: 'Other' },
];

interface Props {
  sources: string[];
  other: string;
  onSourcesChange: (v: string[]) => void;
  onOtherChange: (v: string) => void;
}

export const HeardAboutTavara: React.FC<Props> = ({ sources, other, onSourcesChange, onOtherChange }) => {
  const toggle = (v: string) =>
    onSourcesChange(sources.includes(v) ? sources.filter(s => s !== v) : [...sources, v]);
  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>How did you hear about Tavara?</CardTitle>
        <CardDescription>Tick all that apply. This helps us reach more families and caregivers.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {HEARD_ABOUT_OPTIONS.map(o => (
            <div key={o.value} className="flex items-start space-x-2">
              <Checkbox id={`heard-${o.value}`} checked={sources.includes(o.value)} onCheckedChange={() => toggle(o.value)} className="mt-1" />
              <Label htmlFor={`heard-${o.value}`} className="font-normal">{o.label}</Label>
            </div>
          ))}
        </div>
        {sources.includes('other') && (
          <Input placeholder="Tell us where" value={other} onChange={e => onOtherChange(e.target.value)} />
        )}
      </CardContent>
    </Card>
  );
};

/** Saves answers only when something was ticked, so editing a profile never wipes earlier answers. */
export async function saveHeardAbout(sources: string[], other: string) {
  if (!sources.length && !other.trim()) return;
  const { error } = await (supabase.rpc as any)('set_profile_heard_about', { _sources: sources, _other: other });
  if (error) throw error;
}

export function loadHeardAbout(profile: any, setSources: (v: string[]) => void, setOther: (v: string) => void) {
  if (Array.isArray(profile?.heard_about_sources)) setSources(profile.heard_about_sources);
  if (profile?.heard_about_other) setOther(profile.heard_about_other);
}
