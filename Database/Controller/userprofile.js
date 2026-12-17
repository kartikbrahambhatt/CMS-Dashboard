const User = require('../Schemas/user');
const { resolveUserRole, resolveUserPermissions } = require('../Middleware/rbac');

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select(
      'firstName lastName email phone picture role permissions'
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userObj = user.toObject();
    userObj.role = resolveUserRole(userObj);
    userObj.permissions = resolveUserPermissions(userObj);

    res.json(userObj);
  } catch (err) {
    console.error('Error fetching profile:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getProfile };
