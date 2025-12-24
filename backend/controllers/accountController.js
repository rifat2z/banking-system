const Account = require('../models/Account');
const Transaction = require('../models/Transaction');

// Get All Accounts for User
exports.getAccounts = async (req, res) => {
  try {
    const accounts = await Account.find({ userId: req.user.id });
    
    // Calculate total balance
    const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
    
    res.json({
      success: true,
      count: accounts.length,
      totalBalance,
      accounts
    });
  } catch (error) {
    console.error('Get accounts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get Single Account
exports.getAccount = async (req, res) => {
  try {
    const account = await Account.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    res.json({
      success: true,
      account
    });
  } catch (error) {
    console.error('Get account error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Create New Account
exports.createAccount = async (req, res) => {
  try {
    const { accountType, initialDeposit, currency } = req.body;

    // Create new account
    const account = new Account({
      userId: req.user.id,
      accountType: accountType || 'checking',
      balance: initialDeposit || 0,
      currency: currency || 'USD'
    });

    await account.save();

    // If initial deposit is provided, create a transaction
    if (initialDeposit && initialDeposit > 0) {
      const transaction = new Transaction({
        fromAccount: account._id,
        transactionType: 'deposit',
        amount: initialDeposit,
        description: 'Initial deposit',
        status: 'completed'
      });

      await transaction.save();
    }

    res.status(201).json({
      success: true,
      account
    });
  } catch (error) {
    console.error('Create account error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Update Account
exports.updateAccount = async (req, res) => {
  try {
    const account = await Account.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    res.json({
      success: true,
      account
    });
  } catch (error) {
    console.error('Update account error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Delete Account
exports.deleteAccount = async (req, res) => {
  try {
    const account = await Account.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    // Check if account has balance
    if (account.balance > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete account with balance. Please withdraw all funds first.'
      });
    }

    await account.deleteOne();

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};