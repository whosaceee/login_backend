
const express = require('express');
const router = express.Router();

const authController = require('../controller/authControllers');

// Register API
router.post('/register', authController.register);

// Login API
router.post('/login', authController.login);

module.exports = router;
