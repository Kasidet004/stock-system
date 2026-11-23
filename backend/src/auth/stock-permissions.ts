/** Maps existing system-role records to the approved stock API permissions. */
export const stockRolePermissions = {
  viewer: ['read'],
  staff: ['read', 'create', 'update'],
  admin: ['read', 'create', 'update', 'approve', 'export'],
} as const;
