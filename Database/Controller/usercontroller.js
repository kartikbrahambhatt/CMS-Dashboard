const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../Schemas/user');
const {
  SUPER_ADMIN_EMAIL,
  ROLES,
  ASSIGNABLE_ROLES,
  DEFAULT_ROLE_PERMISSIONS,
  resolveUserRole,
  resolveUserPermissions,
} = require('../Middleware/rbac');

const getJwtSecret = () =>
  process.env.JWT_SECRET || 'cms-rbac-jwt-secret-change-in-production';

const createToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: resolveUserRole(user),
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
};

exports.register = async (req, res) => {
  try {
    console.log(' REQUEST BODY:', req.body);

    const { firstName, lastName, phone, email, password } = req.body;

    if (!firstName || !lastName || !phone || !email || !password) {
      console.log('Missing fields');
      return res.status(400).json({ message: 'All fields are required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      console.log('User already exists');
      return res.status(409).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const assignedRole =
      normalizedEmail === SUPER_ADMIN_EMAIL ? ROLES.SUPER_ADMIN : ROLES.VIEWER;
    const assignedPermissions = DEFAULT_ROLE_PERMISSIONS[assignedRole];

    const newUser = new User({
      firstName,
      lastName,
      phone,
      email: normalizedEmail,
      password: hashedPassword,
      role: assignedRole,
      permissions: assignedPermissions,
    });

    await newUser.save();
    console.log(' User registered:', normalizedEmail);

    const { password: _, ...userData } = newUser._doc;
    const token = createToken(newUser);

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: userData,
    });
  } catch (err) {
    console.error(' Error while registering:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user =
      (await User.findOne({ email: email?.trim().toLowerCase() })) ||
      (await User.findOne({ email }));
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.password) {
      return res.status(400).json({
        message: 'This account uses Google Sign-In. Please login with Google.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Incorrect password' });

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

    const { password: _, ...userData } = user._doc;
    const token = createToken(user);

    res.status(200).json({ message: 'Login successful', token, user: userData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    const normalizedUsers = users.map((u) => {
      const obj = u.toObject();
      obj.role = resolveUserRole(obj);
      obj.permissions = resolveUserPermissions(obj);
      return obj;
    });
    res.status(200).json(normalizedUsers);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching users', error: err.message });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, permissions } = req.body;

    if (!ASSIGNABLE_ROLES.includes(role)) {
      return res.status(400).json({
        message: `Invalid role. Allowed roles: ${ASSIGNABLE_ROLES.join(', ')}`,
      });
    }

    const targetUser = await User.findById(id).select('-password');
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (
      targetUser.email &&
      targetUser.email.trim().toLowerCase() === SUPER_ADMIN_EMAIL
    ) {
      return res.status(403).json({
        message: 'Cannot modify the Super Admin role or permissions',
      });
    }

    targetUser.role = role;

    if (permissions && typeof permissions === 'object') {
      targetUser.permissions = {
        create: Boolean(permissions.create),
        edit: Boolean(permissions.edit),
        delete: Boolean(permissions.delete),
      };
    } else {
      targetUser.permissions = DEFAULT_ROLE_PERMISSIONS[role];
    }

    await targetUser.save();

    res.status(200).json({
      message: 'User role and access updated successfully',
      user: targetUser,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error updating user role', error: err.message });
  }
};
