const express = require('express');
const router = express.Router();
const {
    getUsers,
    updateUser,
    deleteUser,
    getStats,
    searchAnnotations
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All routes below require you to be authenticated AND an admin
router.use(protect);
router.use(authorize('admin', 'super_admin'));

router.get('/users',        getUsers);
router.put('/users/:id',    updateUser);
router.delete('/users/:id', deleteUser);
router.get('/stats',        getStats);
router.get('/search',       searchAnnotations);

module.exports = router;
