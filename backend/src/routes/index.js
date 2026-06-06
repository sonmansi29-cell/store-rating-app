const express = require('express');
const router = express.Router();
const { authenticate, requireRole } = require('../middleware/auth');
const { validateUser, validateStore } = require('../middleware/validation');

const { register, login, updatePassword, getMe } = require('../controllers/authController');
const { getDashboard, addUser, getUsers, getUserById, addStore, getStores: adminGetStores } = require('../controllers/adminController');
const { getStores, submitRating } = require('../controllers/storeController');
const { getOwnerDashboard } = require('../controllers/ownerController');

// Auth routes
router.post('/auth/register', validateUser, register);
router.post('/auth/login', login);
router.get('/auth/me', authenticate, getMe);
router.put('/auth/password', authenticate, updatePassword);

// Admin routes
router.get('/admin/dashboard', authenticate, requireRole('admin'), getDashboard);
router.post('/admin/users', authenticate, requireRole('admin'), validateUser, addUser);
router.get('/admin/users', authenticate, requireRole('admin'), getUsers);
router.get('/admin/users/:id', authenticate, requireRole('admin'), getUserById);
router.post('/admin/stores', authenticate, requireRole('admin'), validateStore, addStore);
router.get('/admin/stores', authenticate, requireRole('admin'), adminGetStores);

// Normal user routes
router.get('/stores', authenticate, requireRole('user'), getStores);
router.post('/stores/:storeId/rating', authenticate, requireRole('user'), submitRating);

// Store owner routes
router.get('/owner/dashboard', authenticate, requireRole('store_owner'), getOwnerDashboard);

module.exports = router;
