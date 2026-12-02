
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { MiniJourneyProgress } from './MiniJourneyProgress';
import { UserDetailModal } from './UserDetailModal';
import { UserWithProgress } from '@/types/adminTypes';
import { Users, User, Building, Shield, Mail, Phone, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { MatchingStatusToggle } from './MatchingStatusToggle';
import { Button } from "@/components/ui/button";
import { ManageUserMenu } from './user-actions/ManageUserMenu';

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  active: { label: 'Active', className: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  free_only: { label: 'Free Plan — Subscription Cancelled', className: 'bg-amber-100 text-amber-800 border-amber-200' },
  limited: { label: 'Limited Access', className: 'bg-orange-100 text-orange-800 border-orange-200' },
  banned: { label: 'Banned', className: 'bg-red-100 text-red-800 border-red-200' },
  deleted: { label: 'Deleted', className: 'bg-gray-200 text-gray-700 border-gray-300' },
};

interface RoleBasedUserGridProps {
  users: UserWithProgress[];
  selectedUsers: string[];
  onUserSelect: (userId: string, checked: boolean) => void;
  onRefresh?: () => void;
  onDeleteUser?: (userId: string, user: UserWithProgress) => void;
}

export function RoleBasedUserGrid({ users, selectedUsers, onUserSelect, onRefresh, onDeleteUser }: RoleBasedUserGridProps) {
  const [selectedUser, setSelectedUser] = useState<UserWithProgress | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'family': return <Users className="h-5 w-5 text-blue-600" />;
      case 'professional': return <User className="h-5 w-5 text-green-600" />;
      case 'community': return <Building className="h-5 w-5 text-amber-600" />;
      case 'agency': return <Building className="h-5 w-5 text-teal-600" />;
      case 'admin': return <Shield className="h-5 w-5 text-purple-600" />;
      default: return <User className="h-5 w-5 text-gray-600" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'family': return 'border-blue-200 bg-blue-50';
      case 'professional': return 'border-green-200 bg-green-50';
      case 'community': return 'border-amber-200 bg-amber-50';
      case 'agency': return 'border-teal-200 bg-teal-50';
      case 'admin': return 'border-purple-200 bg-purple-50';
      default: return 'border-gray-200 bg-gray-50';
    }
  };

  const handleUserClick = (user: UserWithProgress) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const roleGroups = {
    family: users.filter(user => user.role === 'family'),
    professional: users.filter(user => user.role === 'professional'),
    community: users.filter(user => user.role === 'community'),
    agency: users.filter(user => user.role === 'agency'),
    admin: users.filter(user => user.role === 'admin')
  };

  const renderUserCard = (user: UserWithProgress) => (
    <motion.div
      key={user.id}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="border rounded-lg p-4 bg-white hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => handleUserClick(user)}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between">
          <Checkbox
            checked={selectedUsers.includes(user.id)}
            onCheckedChange={(checked) => {
              onUserSelect(user.id, checked as boolean);
            }}
            onClick={(e) => e.stopPropagation()}
            className="shrink-0"
          />
          
          <Badge variant="outline" className="text-xs">
            {user.role}
          </Badge>
        </div>
        
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-900 truncate">
            {user.full_name || 'Unnamed User'}
          </h4>
          
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Mail className="h-3 w-3" />
              <span className="truncate">{user.email}</span>
            </div>
            
            {user.phone_number && (
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Phone className="h-3 w-3" />
                <span className="truncate">{user.phone_number}</span>
              </div>
            )}
            
            {user.location && (
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <MapPin className="h-3 w-3" />
                <span className="truncate">{user.location}</span>
              </div>
            )}
            
            <div className="text-xs text-gray-400">
              ID: {user.id.slice(0, 8)}...
            </div>
          </div>
          
          <MiniJourneyProgress 
            userId={user.id} 
            userRole={user.role as any}
          />
          
          {/* Actions Row */}
          <div className="pt-2 border-t space-y-2">
            {/* Matching Status for Professionals and Families */}
            {(user.role === 'professional' || user.role === 'family') && (
              <MatchingStatusToggle
                userId={user.id}
                currentStatus={user.available_for_matching ?? true}
                userFullName={user.full_name || 'Unknown User'}
                onStatusChange={onRefresh || (() => {})}
                compact={true}
              />
            )}
            
            {/* Account status badge */}
            {user.account_status && user.account_status !== 'active' && (
              <Badge
                variant="outline"
                className={`text-xs whitespace-normal ${STATUS_BADGE[user.account_status]?.className ?? ''}`}
                title={user.account_status_reason || undefined}
              >
                {STATUS_BADGE[user.account_status]?.label ?? user.account_status}
              </Badge>
            )}

            {/* Manage menu (Move to Free / Limit / Ban / Restore / Delete) */}
            <div onClick={(e) => e.stopPropagation()}>
              <ManageUserMenu
                userId={user.id}
                userFullName={user.full_name || 'Unnamed User'}
                userRole={user.role}
                currentStatus={user.account_status}
                onAfterChange={onRefresh}
                onDeleteUser={
                  onDeleteUser ? () => onDeleteUser(user.id, user) : undefined
                }
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderRoleCard = (role: keyof typeof roleGroups, title: string) => {
    const roleUsers = roleGroups[role];
    
    if (roleUsers.length === 0) return null;

    return (
      <Card key={role} className={`${getRoleColor(role)} border-2`}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg capitalize">
            {getRoleIcon(role)}
            {title}
            <Badge variant="outline" className="ml-auto">
              {roleUsers.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            {roleUsers.map(renderUserCard)}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {renderRoleCard('family', 'Family Members')}
      {renderRoleCard('professional', 'Professionals')}
      {renderRoleCard('community', 'Community Members')}
      {renderRoleCard('agency', 'Agencies')}
      {renderRoleCard('admin', 'Administrators')}
      
      {users.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>No users found matching your criteria.</p>
        </div>
      )}

      <UserDetailModal
        user={selectedUser}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onUserUpdate={onRefresh || (() => {})}
      />
    </div>
  );
};
