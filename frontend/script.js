// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// State
let currentUser = null;
let userAccounts = [];
let userTransactions = [];

// DOM Elements
const loginBtn = document.getElementById('loginBtn');
const signupBtn = document.getElementById('signupBtn');
const heroSignupBtn = document.getElementById('heroSignupBtn');
const loginModal = document.getElementById('loginModal');
const signupModal = document.getElementById('signupModal');
const closeLoginModal = document.getElementById('closeLoginModal');
const closeSignupModal = document.getElementById('closeSignupModal');
const switchToSignup = document.getElementById('switchToSignup');
const switchToLogin = document.getElementById('switchToLogin');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const dashboard = document.getElementById('dashboard');
const logoutBtn = document.getElementById('dashboardLogoutBtn');
const authButtons = document.getElementById('authButtons');
const userMenu = document.getElementById('userMenu');
const userGreeting = document.getElementById('userGreeting');
const userName = document.getElementById('userName');
const loginTime = document.getElementById('loginTime');
const totalBalance = document.getElementById('totalBalance');
const accountsList = document.getElementById('accountsList');
const transactionList = document.getElementById('transactionList');
const depositBtn = document.getElementById('depositBtn');
const withdrawBtn = document.getElementById('withdrawBtn');
const transferBtn = document.getElementById('transferBtn');
const depositForm = document.getElementById('depositForm');
const withdrawForm = document.getElementById('withdrawForm');
const transferFormSection = document.getElementById('transferFormSection');
const cancelDeposit = document.getElementById('cancelDeposit');
const cancelWithdraw = document.getElementById('cancelWithdraw');
const cancelTransfer = document.getElementById('cancelTransfer');
const depositFormElement = document.getElementById('depositFormElement');
const withdrawFormElement = document.getElementById('withdrawFormElement');
const transferFormElement = document.getElementById('transferFormElement');

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    setupEventListeners();
});

// Check if user is authenticated
async function checkAuthStatus() {
    const token = localStorage.getItem('banking_token');
    if (token) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/me`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                currentUser = data.user;
                userAccounts = data.accounts || [];
                updateUIAfterLogin();
                loadUserData();
            } else {
                localStorage.removeItem('banking_token');
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            localStorage.removeItem('banking_token');
        }
    }
}

// Setup event listeners
function setupEventListeners() {
    // Modal controls
    loginBtn.addEventListener('click', () => showModal(loginModal));
    signupBtn.addEventListener('click', () => showModal(signupModal));
    heroSignupBtn.addEventListener('click', () => showModal(signupModal));
    
    closeLoginModal.addEventListener('click', () => hideModal(loginModal));
    closeSignupModal.addEventListener('click', () => hideModal(signupModal));
    
    switchToSignup.addEventListener('click', (e) => {
        e.preventDefault();
        hideModal(loginModal);
        showModal(signupModal);
    });
    
    switchToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        hideModal(signupModal);
        showModal(loginModal);
    });
    
    // Close modals on outside click
    window.addEventListener('click', (e) => {
        if (e.target === loginModal) hideModal(loginModal);
        if (e.target === signupModal) hideModal(signupModal);
    });
    
    // Login form
    loginForm.addEventListener('submit', handleLogin);
    
    // Signup form
    signupForm.addEventListener('submit', handleSignup);
    
    // Logout
    logoutBtn.addEventListener('click', handleLogout);
    
    // Transaction buttons
    depositBtn.addEventListener('click', () => showForm(depositForm));
    withdrawBtn.addEventListener('click', () => showForm(withdrawForm));
    transferBtn.addEventListener('click', () => showForm(transferFormSection));
    
    // Cancel buttons
    cancelDeposit.addEventListener('click', () => hideForm(depositForm));
    cancelWithdraw.addEventListener('click', () => hideForm(withdrawForm));
    cancelTransfer.addEventListener('click', () => hideForm(transferFormSection));
    
    // Transaction forms
    depositFormElement.addEventListener('submit', handleDeposit);
    withdrawFormElement.addEventListener('submit', handleWithdrawal);
    transferFormElement.addEventListener('submit', handleTransfer);
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Store token
            localStorage.setItem('banking_token', data.token);
            currentUser = data.user;
            
            // Update UI
            hideModal(loginModal);
            updateUIAfterLogin();
            loadUserData();
            
            // Show success message
            showNotification('Login successful! Welcome back.', 'success');
            
            // Clear form
            loginForm.reset();
        } else {
            showNotification(data.message || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
}

// Handle signup
async function handleSignup(e) {
    e.preventDefault();
    
    const fullName = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const phone = document.getElementById('signupPhone').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                fullName,
                email,
                password,
                phone,
                dateOfBirth: '1990-01-01', // Default for demo
                address: {
                    street: '123 Main St',
                    city: 'New York',
                    state: 'NY',
                    zipCode: '10001',
                    country: 'USA'
                }
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Store token
            localStorage.setItem('banking_token', data.token);
            currentUser = data.user;
            
            // Update UI
            hideModal(signupModal);
            updateUIAfterLogin();
            loadUserData();
            
            // Show success message
            showNotification('Account created successfully!', 'success');
            
            // Clear form
            signupForm.reset();
        } else {
            showNotification(data.message || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Signup error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
}

// Handle logout
async function handleLogout() {
    try {
        const token = localStorage.getItem('banking_token');
        
        await fetch(`${API_BASE_URL}/auth/logout`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        // Clear local storage
        localStorage.removeItem('banking_token');
        
        // Reset state
        currentUser = null;
        userAccounts = [];
        userTransactions = [];
        
        // Update UI
        updateUIAfterLogout();
        
        // Show message
        showNotification('Logged out successfully', 'success');
    } catch (error) {
        console.error('Logout error:', error);
        showNotification('Logout failed', 'error');
    }
}

// Load user data
async function loadUserData() {
    try {
        const token = localStorage.getItem('banking_token');
        
        // Load accounts
        const accountsResponse = await fetch(`${API_BASE_URL}/accounts`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (accountsResponse.ok) {
            const accountsData = await accountsResponse.json();
            userAccounts = accountsData.accounts || [];
            updateAccountsUI();
        }
        
        // Load transactions
        const transactionsResponse = await fetch(`${API_BASE_URL}/transactions`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (transactionsResponse.ok) {
            const transactionsData = await transactionsResponse.json();
            userTransactions = transactionsData.transactions || [];
            updateTransactionsUI();
        }
        
        // Update forms with account options
        updateAccountSelects();
    } catch (error) {
        console.error('Load data error:', error);
        showNotification('Failed to load data', 'error');
    }
}

// Update UI after login
function updateUIAfterLogin() {
    // Update header
    authButtons.style.display = 'none';
    userMenu.style.display = 'flex';
    userGreeting.textContent = `Welcome, ${currentUser.fullName}`;
    
    // Update dashboard
    userName.textContent = currentUser.fullName;
    loginTime.textContent = new Date().toLocaleTimeString();
    dashboard.style.display = 'block';
    
    // Scroll to dashboard
    dashboard.scrollIntoView({ behavior: 'smooth' });
}

// Update UI after logout
function updateUIAfterLogout() {
    // Update header
    authButtons.style.display = 'flex';
    userMenu.style.display = 'none';
    
    // Hide dashboard
    dashboard.style.display = 'none';
    
    // Clear dashboard data
    accountsList.innerHTML = '';
    transactionList.innerHTML = '';
    totalBalance.textContent = '$0.00';
}

// Update accounts UI
function updateAccountsUI() {
    if (userAccounts.length === 0) {
        accountsList.innerHTML = `
            <div class="no-accounts">
                <p>No accounts found. Create your first account to get started.</p>
                <button class="btn btn-primary" id="createFirstAccount">Create Account</button>
            </div>
        `;
        return;
    }
    
    // Calculate total balance
    const total = userAccounts.reduce((sum, account) => sum + account.balance, 0);
    totalBalance.textContent = `$${total.toFixed(2)}`;
    
    // Render accounts
    accountsList.innerHTML = userAccounts.map(account => `
        <div class="account-item">
            <div class="account-info">
                <h4>${formatAccountType(account.accountType)} Account</h4>
                <p>${account.accountNumber}</p>
            </div>
            <div class="account-balance">
                $${account.balance.toFixed(2)}
            </div>
        </div>
    `).join('');
}

// Update transactions UI
function updateTransactionsUI() {
    if (userTransactions.length === 0) {
        transactionList.innerHTML = '<p class="no-transactions">No transactions yet.</p>';
        return;
    }
    
    transactionList.innerHTML = userTransactions.map(transaction => `
        <div class="transaction-item">
            <div class="transaction-info">
                <h4>${transaction.description || formatTransactionType(transaction.transactionType)}</h4>
                <p>${new Date(transaction.createdAt).toLocaleDateString()}</p>
            </div>
            <div class="transaction-amount ${transaction.amount > 0 ? 'positive' : 'negative'}">
                ${transaction.amount > 0 ? '+' : ''}$${Math.abs(transaction.amount).toFixed(2)}
            </div>
        </div>
    `).join('');
}

// Update account selects in forms
function updateAccountSelects() {
    const accountOptions = userAccounts.map(account => 
        `<option value="${account._id}">${account.accountNumber} ($${account.balance.toFixed(2)})</option>`
    ).join('');
    
    // Update all select elements
    document.querySelectorAll('.account-select').forEach(select => {
        select.innerHTML = accountOptions;
    });
    
    // Update specific selects
    if (document.getElementById('depositAccount')) {
        document.getElementById('depositAccount').innerHTML = accountOptions;
    }
    if (document.getElementById('withdrawAccount')) {
        document.getElementById('withdrawAccount').innerHTML = accountOptions;
    }
    if (document.getElementById('fromAccount')) {
        document.getElementById('fromAccount').innerHTML = accountOptions;
    }
}

// Handle deposit
async function handleDeposit(e) {
    e.preventDefault();
    
    const accountId = document.getElementById('depositAccount').value;
    const amount = parseFloat(document.getElementById('depositAmount').value);
    const description = document.getElementById('depositDescription').value;
    
    try {
        const token = localStorage.getItem('banking_token');
        
        const response = await fetch(`${API_BASE_URL}/transactions/deposit`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ accountId, amount, description })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Update UI
            hideForm(depositForm);
            loadUserData();
            
            // Show success message
            showNotification(`Deposited $${amount.toFixed(2)} successfully`, 'success');
            
            // Clear form
            depositFormElement.reset();
        } else {
            showNotification(data.message || 'Deposit failed', 'error');
        }
    } catch (error) {
        console.error('Deposit error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
}

// Handle withdrawal
async function handleWithdrawal(e) {
    e.preventDefault();
    
    const accountId = document.getElementById('withdrawAccount').value;
    const amount = parseFloat(document.getElementById('withdrawAmount').value);
    const description = document.getElementById('withdrawDescription').value;
    
    try {
        const token = localStorage.getItem('banking_token');
        
        const response = await fetch(`${API_BASE_URL}/transactions/withdraw`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ accountId, amount, description })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Update UI
            hideForm(withdrawForm);
            loadUserData();
            
            // Show success message
            showNotification(`Withdrew $${amount.toFixed(2)} successfully`, 'success');
            
            // Clear form
            withdrawFormElement.reset();
        } else {
            showNotification(data.message || 'Withdrawal failed', 'error');
        }
    } catch (error) {
        console.error('Withdrawal error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
}

// Handle transfer
async function handleTransfer(e) {
    e.preventDefault();
    
    const fromAccountId = document.getElementById('fromAccount').value;
    const toAccountNumber = document.getElementById('toAccount').value;
    const amount = parseFloat(document.getElementById('transferAmount').value);
    const description = document.getElementById('transferDescription').value;
    
    try {
        const token = localStorage.getItem('banking_token');
        
        const response = await fetch(`${API_BASE_URL}/transactions/transfer`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ fromAccountId, toAccountNumber, amount, description })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Update UI
            hideForm(transferFormSection);
            loadUserData();
            
            // Show success message
            showNotification(`Transferred $${amount.toFixed(2)} successfully`, 'success');
            
            // Clear form
            transferFormElement.reset();
        } else {
            showNotification(data.message || 'Transfer failed', 'error');
        }
    } catch (error) {
        console.error('Transfer error:', error);
        showNotification('Network error. Please try again.', 'error');
    }
}

// Helper functions
function showModal(modal) {
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function hideModal(modal) {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function showForm(form) {
    // Hide all forms first
    document.querySelectorAll('.transaction-form').forEach(f => {
        f.style.display = 'none';
    });
    
    // Show requested form
    form.style.display = 'block';
    
    // Update account selects
    updateAccountSelects();
    
    // Scroll to form
    form.scrollIntoView({ behavior: 'smooth' });
}

function hideForm(form) {
    form.style.display = 'none';
    // Clear form
    const formElement = form.querySelector('form');
    if (formElement) formElement.reset();
}

function formatAccountType(type) {
    const types = {
        'checking': 'Checking',
        'savings': 'Savings',
        'business': 'Business',
        'fixed-deposit': 'Fixed Deposit'
    };
    return types[type] || type;
}

function formatTransactionType(type) {
    const types = {
        'deposit': 'Deposit',
        'withdrawal': 'Withdrawal',
        'transfer': 'Transfer',
        'payment': 'Payment',
        'interest': 'Interest'
    };
    return types[type] || type;
}

function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    });
    
    // Create new notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Mobile menu toggle
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
mobileMenuBtn.addEventListener('click', () => {
    const navLinks = document.getElementById('navLinks');
    const authButtons = document.getElementById('authButtons');
    
    const isVisible = navLinks.style.display === 'flex';
    
    if (isVisible) {
        navLinks.style.display = 'none';
        authButtons.style.display = 'none';
    } else {
        navLinks.style.display = 'flex';
        authButtons.style.display = 'flex';
        navLinks.style.flexDirection = 'column';
        navLinks.style.position = 'absolute';
        navLinks.style.top = '100%';
        navLinks.style.left = '0';
        navLinks.style.width = '100%';
        navLinks.style.backgroundColor = 'white';
        navLinks.style.padding = '20px';
        navLinks.style.boxShadow = '0 10px 20px rgba(0,0,0,0.1)';
        
        authButtons.style.flexDirection = 'column';
        authButtons.style.position = 'absolute';
        authButtons.style.top = 'calc(100% + 180px)';
        authButtons.style.left = '0';
        authButtons.style.width = '100%';
        authButtons.style.padding = '20px';
        authButtons.style.backgroundColor = 'white';
        authButtons.style.boxShadow = '0 10px 20px rgba(0,0,0,0.1)';
    }
});