const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const User = require('../Schemas/user');
const {
  SUPER_ADMIN_EMAIL,
  ROLES,
  DEFAULT_ROLE_PERMISSIONS,
  resolveUserRole,
  resolveUserPermissions,
} = require('../Middleware/rbac');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const GOOGLE_CLIENT_IDS = Array.from(
  new Set(
    [
      ...(process.env.GOOGLE_CLIENT_ID || '')
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean),
      '254165353440-m9586ts99glbnauhe9d02vdblcstte1p.apps.googleusercontent.com',
      '497310915536-81vumqe1s5h5i1qg35eoboua54s482j4.apps.googleusercontent.com',
    ]
  )
);

const getJwtSecret = () =>
  process.env.JWT_SECRET || 'cms-rbac-jwt-secret-change-in-production';

const client = new OAuth2Client();

const googleLogin = async (req, res) => {
  const { token } = req.body;

  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: GOOGLE_CLIENT_IDS,
    });

    const payload = ticket.getPayload();
    const { name, email, picture, sub } = payload;

    const [firstName, ...rest] = name.split(' ');
    const lastName = rest.join(' ');
    const normalizedEmail = email.trim().toLowerCase();
    const isSuperAdmin = normalizedEmail === SUPER_ADMIN_EMAIL;
    const initialRole = isSuperAdmin ? ROLES.SUPER_ADMIN : ROLES.VIEWER;

    let user =
      (await User.findOne({ email: normalizedEmail })) ||
      (await User.findOne({ email }));

    if (!user) {
      user = new User({
        firstName,
        lastName,
        email: normalizedEmail,
        picture,
        googleId: sub,
        role: initialRole,
        permissions: DEFAULT_ROLE_PERMISSIONS[initialRole],
      });

      await user.save();
    } else {
      const effectiveRole = resolveUserRole(user);
      const effectivePermissions = resolveUserPermissions(user);
      let needsSave = false;

      if (user.role !== effectiveRole) {
        user.role = effectiveRole;
        needsSave = true;
      }

      if (
        !user.permissions ||
        user.permissions.create !== effectivePermissions.create ||
        user.permissions.edit !== effectivePermissions.edit ||
        user.permissions.delete !== effectivePermissions.delete
      ) {
        user.permissions = effectivePermissions;
        needsSave = true;
      }

      if (needsSave) {
        await user.save();
      }
    }

    const { password: _, ...userData } = user._doc;
    const jwtToken = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: resolveUserRole(user),
      },
      getJwtSecret(),
      { expiresIn: '7d' }
    );

    res.status(200).json({
      message: 'Google login successful',
      token: jwtToken,
      user: userData,
    });
  } catch (error) {
    console.error('Google login failed:', error);
    res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = { googleLogin };
