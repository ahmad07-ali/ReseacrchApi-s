const express = require('express');
const router = express.Router();
const userController = require('../App/Controller/UserController');

router.post('/register', userController.register);
router.post('/login', userController.login);
router.post('/forgot-password', userController.requestReset);
router.post('/verify-otp', userController.verifyOTP);
router.post('/reset-password', userController.resetPassword);
router.get('/getSingle/:Id', userController.getSingle)
router.get('/all-users', userController.getAllUsers);
router.get('/logout', userController.logout); 



module.exports = router;
