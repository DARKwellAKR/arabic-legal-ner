const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

// All routes below require you to be authenticated
router.use(protect);

router.get('/dashboard', getDashboardStats);

module.exports = router;
