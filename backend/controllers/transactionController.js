const Transaction = require('../models/Transaction');
const Account = require('../models/Account');

// Get All Transactions for User
exports.getTransactions = async (req, res) => {
  try {
    // Get user's accounts
    const userAccounts = await Account.find({ userId: req.user.id });
    const accountIds = userAccounts.map(account => account._id);

    // Get transactions where fromAccount or toAccount is user's account
    const transactions = await Transaction.find({
      $or: [
        { fromAccount: { $in: accountIds } },
        { toAccount: { $in: accountIds } }
      ]
    })
    .populate('fromAccount', 'accountNumber accountType')
    .populate('toAccount', 'accountNumber accountType')
    .sort({ createdAt: -1 })
    .limit(50);

    res.json({
      success: true,
      count: transactions.length,
      transactions
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get Single Transaction
exports.getTransaction = async (req, res) => {
  try {
    // Get user's accounts
    const userAccounts = await Account.find({ userId: req.user.id });
    const accountIds = userAccounts.map(account => account._id);

    const transaction = await Transaction.findOne({
      _id: req.params.id,
      $or: [
        { fromAccount: { $in: accountIds } },
        { toAccount: { $in: accountIds } }
      ]
    })
    .populate('fromAccount', 'accountNumber accountType')
    .populate('toAccount', 'accountNumber accountType');

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      transaction
    });
  } catch (error) {
    console.error('Get transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Create Deposit
exports.createDeposit = async (req, res) => {
  try {
    const { accountId, amount, description } = req.body;

    // Find account
    const account = await Account.findOne({
      _id: accountId,
      userId: req.user.id
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    // Update account balance
    account.balance += amount;
    account.lastTransactionDate = new Date();
    await account.save();

    // Create transaction
    const transaction = new Transaction({
      fromAccount: account._id,
      transactionType: 'deposit',
      amount,
      description: description || 'Deposit',
      status: 'completed'
    });

    await transaction.save();

    res.status(201).json({
      success: true,
      message: 'Deposit successful',
      transaction,
      newBalance: account.balance
    });
  } catch (error) {
    console.error('Deposit error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Create Withdrawal
exports.createWithdrawal = async (req, res) => {
  try {
    const { accountId, amount, description } = req.body;

    // Find account
    const account = await Account.findOne({
      _id: accountId,
      userId: req.user.id
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    // Check sufficient balance
    if (account.balance < amount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient funds'
      });
    }

    // Update account balance
    account.balance -= amount;
    account.lastTransactionDate = new Date();
    await account.save();

    // Create transaction
    const transaction = new Transaction({
      fromAccount: account._id,
      transactionType: 'withdrawal',
      amount,
      description: description || 'Withdrawal',
      status: 'completed'
    });

    await transaction.save();

    res.status(201).json({
      success: true,
      message: 'Withdrawal successful',
      transaction,
      newBalance: account.balance
    });
  } catch (error) {
    console.error('Withdrawal error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Create Transfer
exports.createTransfer = async (req, res) => {
  const session = await Transaction.startSession();
  session.startTransaction();

  try {
    const { fromAccountId, toAccountNumber, amount, description } = req.body;

    // Find source account
    const fromAccount = await Account.findOne({
      _id: fromAccountId,
      userId: req.user.id
    }).session(session);

    if (!fromAccount) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Source account not found'
      });
    }

    // Check sufficient balance
    if (fromAccount.balance < amount) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Insufficient funds'
      });
    }

    // Find destination account
    const toAccount = await Account.findOne({
      accountNumber: toAccountNumber
    }).session(session);

    if (!toAccount) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Destination account not found'
      });
    }

    // Check if transferring to same account
    if (fromAccount._id.toString() === toAccount._id.toString()) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Cannot transfer to the same account'
      });
    }

    // Update balances
    fromAccount.balance -= amount;
    fromAccount.lastTransactionDate = new Date();
    await fromAccount.save({ session });

    toAccount.balance += amount;
    toAccount.lastTransactionDate = new Date();
    await toAccount.save({ session });

    // Create transaction
    const transaction = new Transaction({
      fromAccount: fromAccount._id,
      toAccount: toAccount._id,
      transactionType: 'transfer',
      amount,
      description: description || 'Transfer',
      status: 'completed'
    });

    await transaction.save({ session });

    // Commit transaction
    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      message: 'Transfer successful',
      transaction,
      newBalance: fromAccount.balance
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    
    console.error('Transfer error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during transfer'
    });
  }
};