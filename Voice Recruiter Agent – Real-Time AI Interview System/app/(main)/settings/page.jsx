'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useUser } from '@/app/provider';
import { Label } from '@/components/ui/label';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function SettingsPage() {
  const [session, setSession] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [userRowId, setUserRowId] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useUser();
  const router = useRouter();

  useEffect(() => {
    const getSessionAndUser = async () => {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        console.error('Error fetching session:', sessionError);
        setLoading(false);
        return;
      }

      setSession(session);

      const userEmail = session?.user?.email;
      if (!userEmail) {
        console.warn('No user email found');
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('Users')
        .select('id, name, email, created_at')
        .eq('email', userEmail)
        .single();

      if (error) {
        console.error('Error fetching user data:', error.message || error);
      } else {
        setUserRowId(data.id);
        setName(data.name || '');
        setEmail(data.email || '');
      }

      setLoading(false);
    };

    getSessionAndUser();
  }, []);

  const handleUpdate = async () => {
    if (!userRowId) return;

    const { error } = await supabase
      .from('Users')
      .update({ name })
      .eq('id', userRowId);

    if (error) {
      toast.error('Failed to update name');
    } else {
      toast.success('Name updated successfully!');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/auth');
  };

  const handleDeleteAccount = async () => {
    const confirmDelete = confirm('Are you sure you want to delete your account?');
    if (confirmDelete && user?.id) {
      await supabase.from('Users').delete().eq('id', userRowId);
      await supabase.auth.signOut();
      router.push('/auth');
    }
  };

  const handleSendResetLink = async () => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) {
      toast.error('Failed to send reset link');
    } else {
      toast.success('Password reset link sent to your email');
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8 space-y-8">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>User Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={email} disabled />
          </div>
          <Button onClick={handleUpdate}>Update Name</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Password Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <Button onClick={handleSendResetLink}>Send Reset Password Link</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account Management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button variant="destructive" onClick={handleDeleteAccount}>
            Delete Account
          </Button>
        </CardContent>
      </Card>

      <Button variant="destructive" onClick={handleLogout}>
        Log out
      </Button>
    </div>
  );
}
