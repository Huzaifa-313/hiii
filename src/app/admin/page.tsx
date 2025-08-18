
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ShieldCheck, UserPlus } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface GrantedUser {
  email: string;
  duration: string;
  grantedAt: string;
}

export default function AdminPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [duration, setDuration] = useState('7');
  const [grantedUsers, setGrantedUsers] = useState<GrantedUser[]>([]);

  const handleGrantAccess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({
        title: 'Error',
        description: 'Please enter a user email.',
        variant: 'destructive',
      });
      return;
    }

    if (grantedUsers.some(user => user.email === email)) {
        toast({
            title: 'Access Denied',
            description: 'This user has already been granted a free trial.',
            variant: 'destructive',
        });
        return;
    }

    const newUser: GrantedUser = {
      email,
      duration: `${duration} days`,
      grantedAt: new Date().toLocaleString(),
    };

    setGrantedUsers(prev => [newUser, ...prev]);

    toast({
      title: 'Access Granted!',
      description: `${email} has been granted ${duration} days of premium access.`,
    });
    setEmail('');
    setDuration('7');
  };

  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline">
          Admin Dashboard
        </h1>
        <p className="max-w-2xl mx-auto text-muted-foreground md:text-lg mt-4">
          Manage user access and grant premium features.
        </p>
      </div>

      <div className="grid gap-12 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus /> Grant Premium Access
            </CardTitle>
            <CardDescription>
              Select a user and a duration to grant them Pro access. This can only be done once per user.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleGrantAccess}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="user-email">User Email</Label>
                <Input
                  id="user-email"
                  type="email"
                  placeholder="user@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration</Label>
                <Select value={duration} onValueChange={setDuration}>
                  <SelectTrigger id="duration">
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">7 Days</SelectItem>
                    <SelectItem value="14">14 Days</SelectItem>
                    <SelectItem value="30">30 Days</SelectItem>
                    <SelectItem value="90">90 Days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full">
                <ShieldCheck className="mr-2 h-4 w-4" />
                Grant Access
              </Button>
            </CardFooter>
          </form>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Recently Granted Users</CardTitle>
                <CardDescription>List of users with recently granted premium access.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Email</TableHead>
                            <TableHead>Duration</TableHead>
                            <TableHead>Granted At</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {grantedUsers.length > 0 ? (
                            grantedUsers.map((user) => (
                                <TableRow key={user.grantedAt + user.email}>
                                    <TableCell className="font-medium">{user.email}</TableCell>
                                    <TableCell>{user.duration}</TableCell>
                                    <TableCell>{user.grantedAt}</TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center text-muted-foreground">
                                    No users have been granted access yet.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
