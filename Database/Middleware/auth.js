const jwt = require('jsonwebtoken');
const User = require('../Schemas/user');
const { resolveUserRole, resolveUserPermissions } = require('./rbac');

const getJwtSecret = () =>
  process.env.JWT_SECRET || 'cms-rbac-jwt-secret-change-in-production';

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Unauthorized: No token',
      error: 'Unauthorized: No token',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({
        message: 'Unauthorized: User not found',
        error: 'Unauthorized: User not found',
      });
    }

    const effectiveRole = resolveUserRole(user);
    const effectivePermissions = resolveUserPermissions(user);
    let needsSave = false;

    if (user.role !== effectiveRole) {
      user.role = effectiveRole;
      needsSave = true;
    }

    if (
      effectiveRole === 'super_admin' &&
      (!user.permissions?.create ||
        !user.permissions?.edit ||
        !user.permissions?.delete)
    ) {
      user.permissions = effectivePermissions;
      needsSave = true;
    }

    if (needsSave) {
      await user.save();
    }

    req.userId = user._id;
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      message: 'Unauthorized: Invalid token',
      error: 'Unauthorized: Invalid token',
    });
  }
};

module.exports = authMiddleware;
