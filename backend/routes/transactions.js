const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Routes
router.get('/', transactionController.getTransactions);
router.get('/:id', transactionController.getTransaction);
router.post('/deposit', transactionController.createDeposit);
router.post('/withdraw', transactionController.createWithdrawal);
router.post('/transfer', transactionController.createTransfer);

module.exports = router;