const express = require('express');

const router = express.Router();

const {
  register,
  login,
  getAllUsers,
  updateUserRole,
} = require('../Controller/usercontroller');

const { googleLogin } = require('../Controller/googlelogin');

const { getProfile } = require('../Controller/userprofile');

const { contact } = require('../Controller/usercontact');

const {
  addBlog,
  getAllBlogs,
  deleteBlog,
  updateBlog
} = require('../Controller/useraddblog');

const blogUpload = require('../Controller/uploadblog');

const {
  addInterview,
  getAllInterviews,
  editInterview,
  deleteInterview
} = require('../Controller/userinterview');

const {
  addCategory,
  getAllCategories,
  editCategory,
  deleteCategory
} = require('../Controller/usercategory');

const {
  addInsight,
  getAllInsights,
  editInsight,
  deleteInsight
} = require('../Controller/userinsight');

const interviewUpload = require('../Controller/uploadinterview');

const insightUpload = require('../Controller/uploadinsight');

const authMiddleware = require('../Middleware/auth');
const {
  ROLES,
  authorizeRoles,
  authorizePermission,
} = require('../Middleware/rbac');


router.post('/register', register);

router.post('/login', login);

router.post('/google-login', googleLogin);

router.get('/me', authMiddleware, getProfile);

router.post('/contact', contact);


// USER & ROLE MANAGEMENT (Super Admin only)
router.get(
  '/users',
  authMiddleware,
  authorizeRoles(ROLES.SUPER_ADMIN),
  getAllUsers
);

router.put(
  '/users/:id/role',
  authMiddleware,
  authorizeRoles(ROLES.SUPER_ADMIN),
  updateUserRole
);


// BLOG
router.post(
  '/addblog',
  authMiddleware,
  authorizePermission('create'),
  blogUpload.single('Image'),
  addBlog
);

router.get('/blogs', getAllBlogs);

router.delete(
  '/blogs/:id',
  authMiddleware,
  authorizePermission('delete'),
  deleteBlog
);

router.put(
  '/updateblog/:id',
  authMiddleware,
  authorizePermission('edit'),
  blogUpload.single('Image'),
  updateBlog
);


// INTERVIEW
router.post(
  '/addInterview',
  authMiddleware,
  authorizePermission('create'),
  interviewUpload.single('Image'),
  addInterview
);

router.get('/interviews', getAllInterviews);

router.put(
  '/updateinterview/:id',
  authMiddleware,
  authorizePermission('edit'),
  interviewUpload.single('Image'),
  editInterview
);

router.delete(
  '/interviews/:id',
  authMiddleware,
  authorizePermission('delete'),
  deleteInterview
);


// INSIGHT
router.post(
  '/addInsight',
  authMiddleware,
  authorizePermission('create'),
  insightUpload.single('Image'),
  addInsight
);

router.get('/insights', getAllInsights);

router.put(
  '/updateInsight/:id',
  authMiddleware,
  authorizePermission('edit'),
  insightUpload.single('Image'),
  editInsight
);

router.delete(
  '/insights/:id',
  authMiddleware,
  authorizePermission('delete'),
  deleteInsight
);


// CATEGORY
router.post(
  '/Categorys',
  authMiddleware,
  authorizePermission('create'),
  addCategory
);

router.get('/Categorys', getAllCategories);

router.put(
  '/Categorys/:id',
  authMiddleware,
  authorizePermission('edit'),
  editCategory
);

router.delete(
  '/Categorys/:id',
  authMiddleware,
  authorizePermission('delete'),
  deleteCategory
);


module.exports = router;
