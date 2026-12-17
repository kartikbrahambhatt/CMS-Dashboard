export const SUPER_ADMIN_EMAIL = 'kartikbrahambhatt08@gmail.com';

export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  EDITOR: 'editor',
  VIEWER: 'viewer',
};

export const DEFAULT_ROLE_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: { create: true, edit: true, delete: true },
  [ROLES.ADMIN]: { create: true, edit: true, delete: false },
  [ROLES.EDITOR]: { create: true, edit: true, delete: false },
  [ROLES.VIEWER]: { create: false, edit: false, delete: false },
};

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const getAuthToken = () => {
  return localStorage.getItem('token') || '';
};

export const getUserRole = (user = getStoredUser()) => {
  if (!user) return ROLES.VIEWER;
  if (
    user.email &&
    user.email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
  ) {
    return ROLES.SUPER_ADMIN;
  }
  return user.role || ROLES.VIEWER;
};

export const hasPermission = (action, user = getStoredUser()) => {
  const role = getUserRole(user);
  if (role === ROLES.SUPER_ADMIN) {
    return true;
  }
  if (action === 'manage_users') {
    return false;
  }
  return Boolean(user?.permissions?.[action]);
};

export const getRoleDeniedMessage = (action) => {
  const role = formatRoleLabel(getUserRole());
  return `Access denied: Your role (${role}) does not have permission to ${action}. Only Super Admin (${SUPER_ADMIN_EMAIL}) can grant this access.`;
};

export const getAuthHeaders = (extraHeaders = {}) => {
  const token = getAuthToken();
  return token
    ? { ...extraHeaders, Authorization: `Bearer ${token}` }
    : { ...extraHeaders };
};

export const formatRoleLabel = (role) => {
  switch (role) {
    case ROLES.SUPER_ADMIN:
      return 'Super Admin';
    case ROLES.ADMIN:
      return 'Admin';
    case ROLES.EDITOR:
      return 'Editor';
    case ROLES.VIEWER:
    default:
      return 'Viewer';
  }
};
