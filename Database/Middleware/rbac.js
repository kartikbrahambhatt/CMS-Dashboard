const SUPER_ADMIN_EMAIL = (
  process.env.SUPER_ADMIN_EMAIL || 'kartikbrahambhatt08@gmail.com'
)
  .trim()
  .toLowerCase();

const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  EDITOR: 'editor',
  VIEWER: 'viewer',
};

const ASSIGNABLE_ROLES = [ROLES.ADMIN, ROLES.EDITOR, ROLES.VIEWER];

const DEFAULT_ROLE_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: { create: true, edit: true, delete: true },
  [ROLES.ADMIN]: { create: true, edit: true, delete: false },
  [ROLES.EDITOR]: { create: true, edit: true, delete: false },
  [ROLES.VIEWER]: { create: false, edit: false, delete: false },
};

const resolveUserRole = (user) => {
  if (!user) return ROLES.VIEWER;
  if (user.email && user.email.trim().toLowerCase() === SUPER_ADMIN_EMAIL) {
    return ROLES.SUPER_ADMIN;
  }
  return user.role || ROLES.VIEWER;
};

const resolveUserPermissions = (user) => {
  const role = resolveUserRole(user);
  if (role === ROLES.SUPER_ADMIN) {
    return { create: true, edit: true, delete: true };
  }
  return {
    create: Boolean(user?.permissions?.create),
    edit: Boolean(user?.permissions?.edit),
    delete: Boolean(user?.permissions?.delete),
  };
};

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    const userRole = req.user?.role || resolveUserRole(req.user);

    if (!req.user) {
      return res.status(401).json({
        message: 'Unauthorized: Authentication required',
        error: 'Unauthorized: Authentication required',
      });
    }

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        message: `Access denied: Role "${userRole}" is not permitted to perform this action`,
        error: `Access denied: Role "${userRole}" is not permitted to perform this action`,
      });
    }

    next();
  };
};

const authorizePermission = (action) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: 'Unauthorized: Authentication required',
        error: 'Unauthorized: Authentication required',
      });
    }

    const permissions = resolveUserPermissions(req.user);
    if (!permissions[action]) {
      const userRole = resolveUserRole(req.user);
      return res.status(403).json({
        message: `Access denied: Only Super Admin can grant "${action}" access (your role: ${userRole})`,
        error: `Access denied: Only Super Admin can grant "${action}" access (your role: ${userRole})`,
      });
    }

    next();
  };
};

module.exports = {
  SUPER_ADMIN_EMAIL,
  ROLES,
  ASSIGNABLE_ROLES,
  DEFAULT_ROLE_PERMISSIONS,
  resolveUserRole,
  resolveUserPermissions,
  authorizeRoles,
  authorizePermission,
};
