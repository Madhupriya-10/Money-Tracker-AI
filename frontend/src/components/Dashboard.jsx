import { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

import {
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Activity,
  PiggyBank,
  Target,
  RefreshCw,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [username, setUsername] = useState('');
  const [balance, setBalance] = useState(0);
  const [monthlySpending, setMonthlySpending] = useState(0);
  const [categoryData, setCategoryData] = useState({});

  const [budget, setBudget] = useState(15000);
  const [budgetInput, setBudgetInput] = useState('15000');

  const [loading, setLoading] = useState(true);
  const [savingBudget, setSavingBudget] = useState(false);
  const [dashboardError, setDashboardError] = useState('');
  const [budgetError, setBudgetError] = useState('');

  useEffect(() => {
    fetchDashboardData();
    fetchBudget();
    fetchUserProfile();
  }, []);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');

    if (!token) {
      throw new Error('Authentication token not found. Please log in again.');
    }

    return {
      Authorization: `Bearer ${token}`
    };
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    setDashboardError('');

    try {
      const response = await axios.get(
        '/api/transactions/dashboard',
        {
          headers: getAuthHeaders()
        }
      );

      const data = response.data || {};

      const dashboardBalance = Number(data.balance);
      const spending = Number(data.monthlySpending);

      setBalance(
        Number.isFinite(dashboardBalance)
          ? dashboardBalance
          : 0
      );

      setMonthlySpending(
        Number.isFinite(spending)
          ? spending
          : 0
      );

      setCategoryData(
        data.categoryData &&
        typeof data.categoryData === 'object' &&
        !Array.isArray(data.categoryData)
          ? data.categoryData
          : {}
      );

    } catch (error) {
      console.error('Dashboard API error:', error);

      setDashboardError(
        error.response?.data?.error ||
        error.message ||
        'Unable to load dashboard information.'
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchBudget = async () => {
    try {
      const response = await axios.get(
        '/api/user/budget',
        {
          headers: getAuthHeaders()
        }
      );

      const monthlyBudget = Number(
        response.data?.monthlyBudget
      );

      if (
        Number.isFinite(monthlyBudget) &&
        monthlyBudget >= 0
      ) {
        setBudget(monthlyBudget);
        setBudgetInput(String(monthlyBudget));
      }

    } catch (error) {
      console.error('Budget fetch error:', error);

      setBudgetError(
        error.response?.data?.error ||
        'Unable to load your saved budget.'
      );
    }
  };

  const fetchUserProfile = async () => {
    try {
      const response = await axios.get(
        '/api/user/profile',
        {
          headers: getAuthHeaders()
        }
      );

      setUsername(response.data?.name || '');

    } catch (error) {
      console.error('Profile fetch error:', error);
    }
  };

  const handleBudgetSave = async () => {
    setBudgetError('');

    try {
      const amount = Number(budgetInput);

      if (
        budgetInput.trim() === '' ||
        !Number.isFinite(amount) ||
        amount < 0
      ) {
        setBudgetError('Please enter a valid budget amount.');
        return;
      }

      setSavingBudget(true);

      const response = await axios.put(
        '/api/user/budget',
        {
          monthlyBudget: amount
        },
        {
          headers: getAuthHeaders()
        }
      );

      const updatedBudget = Number(
        response.data?.monthlyBudget
      );

      const finalBudget = Number.isFinite(updatedBudget)
        ? updatedBudget
        : amount;

      setBudget(finalBudget);
      setBudgetInput(String(finalBudget));

      alert('Monthly budget updated successfully!');

    } catch (error) {
      console.error('Budget save error:', error);

      setBudgetError(
        error.response?.data?.error ||
        error.message ||
        'Unable to save your budget.'
      );

    } finally {
      setSavingBudget(false);
    }
  };

  const formatCurrency = (value) => {
    const amount = Number(value);

    if (!Number.isFinite(amount)) {
      return '₹0.00';
    }

    return `₹${amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  // Budget calculations

  const budgetUsage =
    budget > 0
      ? (monthlySpending / budget) * 100
      : 0;

  const progressWidth = Math.min(
    Math.max(budgetUsage, 0),
    100
  );

  const remainingBudget = budget - monthlySpending;

  const progressClass =
    budgetUsage >= 100
      ? 'over'
      : budgetUsage >= 80
        ? 'warning'
        : 'normal';

  // Financial health message

  const getFinancialHealth = () => {
    if (budget === 0) {
      return {
        title: 'Set your monthly budget',
        description:
          'Add a monthly budget to start tracking your spending against your financial limit.',
        icon: Target
      };
    }

    if (budgetUsage >= 100) {
      return {
        title: 'Budget exceeded',
        description:
          'Your monthly expenses have reached or exceeded your budget. Review your spending categories.',
        icon: AlertCircle
      };
    }

    if (budgetUsage >= 80) {
      return {
        title: 'Budget running low',
        description:
          'You have used most of your monthly budget. Keep an eye on upcoming expenses.',
        icon: Activity
      };
    }

    return {
      title: 'Looking good!',
      description:
        'Your spending is currently within your monthly budget. Keep maintaining this habit.',
      icon: CheckCircle2
    };
  };

  const health = getFinancialHealth();
  const HealthIcon = health.icon;

  // Chart data

  const categories = Object.keys(categoryData).filter(
    (category) => Number(categoryData[category]) > 0
  );

  const chartData = {
    labels: categories.length > 0
      ? categories
      : ['No expenses yet'],

    datasets: [
      {
        label: 'Spending by Category',

        data: categories.length > 0
          ? categories.map((category) =>
              Number(categoryData[category]) || 0
            )
          : [0],

        backgroundColor: [
          '#B9A7E5',
          '#E7A9C5',
          '#9FD7C2',
          '#F0CD91',
          '#A8C6E8',
          '#D9B6E8',
          '#F0A9A9',
          '#A9D9E8'
        ],

        borderRadius: 9,
        borderSkipped: false,
        maxBarThickness: 55
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        display: false
      },

      tooltip: {
        backgroundColor: '#39334b',
        titleFont: {
          family: 'Outfit'
        },
        bodyFont: {
          family: 'Outfit'
        },
        padding: 12,

        callbacks: {
          label: (context) =>
            ` ${formatCurrency(context.raw)}`
        }
      }
    },

    scales: {
      y: {
        beginAtZero: true,

        grid: {
          color: '#f0ebf5'
        },

        border: {
          display: false
        },

        ticks: {
          color: '#91899f',
          font: {
            family: 'Outfit'
          },

          callback: (value) =>
            `₹${Number(value).toLocaleString('en-IN')}`
        }
      },

      x: {
        grid: {
          display: false
        },

        border: {
          display: false
        },

        ticks: {
          color: '#817a91',
          font: {
            family: 'Outfit',
            size: 12
          }
        }
      }
    }
  };

  return (
    <div className="animate-fade-in">

      {/* HEADER */}

      <div className="page-header">
        <div>
          <h1>Dashboard Overview</h1>

          <p>
            {username
              ? `Welcome back, ${username}! Here's your financial overview.`
              : 'Here is your financial overview.'}
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={fetchDashboardData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {dashboardError && (
        <div className="dashboard-message dashboard-error">
          <AlertCircle size={17} />
          {' '}
          {dashboardError}
        </div>
      )}

      {budgetError && (
        <div className="dashboard-message dashboard-error">
          <AlertCircle size={17} />
          {' '}
          {budgetError}
        </div>
      )}

      {loading && (
        <div className="dashboard-message dashboard-loading">
          Loading your financial information...
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="dashboard-grid">

        {/* BALANCE */}

        <div className="glass-card dashboard-card animate-fade-in">

          <div className="dashboard-card-header">

            <div className="dashboard-card-content">
              <p className="dashboard-card-label">
                Total Balance
              </p>

              <h2 className="dashboard-card-value">
                {formatCurrency(balance)}
              </h2>
            </div>

            <div className="dashboard-card-icon balance-icon">
              <Wallet size={23} />
            </div>

          </div>

          <div className="dashboard-card-status success-status">
            <ArrowUpRight size={16} />
            <span>Your current account balance</span>
          </div>

        </div>

        {/* MONTHLY SPENDING */}

        <div className="glass-card dashboard-card animate-fade-in">

          <div className="dashboard-card-header">

            <div className="dashboard-card-content">
              <p className="dashboard-card-label">
                Monthly Spending
              </p>

              <h2 className="dashboard-card-value">
                {formatCurrency(monthlySpending)}
              </h2>
            </div>

            <div className="dashboard-card-icon spending-icon">
              <Activity size={23} />
            </div>

          </div>

          <div className="dashboard-card-status danger-status">
            <ArrowDownRight size={16} />
            <span>Your expenses this month</span>
          </div>

        </div>

        {/* MONTHLY BUDGET */}

        <div className="glass-card dashboard-card animate-fade-in">

          <div className="dashboard-card-header">

            <div className="dashboard-card-content">
              <p className="dashboard-card-label">
                Monthly Budget
              </p>

              <h2 className="dashboard-card-value">
                {formatCurrency(budget)}
              </h2>
            </div>

            <div className="dashboard-card-icon budget-icon">
              <PiggyBank size={23} />
            </div>

          </div>

          <div className="budget-update">

            <label htmlFor="monthly-budget">
              Update monthly budget
            </label>

            <div className="budget-input-row">

              <input
                id="monthly-budget"
                type="number"
                value={budgetInput}
                min="0"
                step="100"
                onChange={(e) =>
                  setBudgetInput(e.target.value)
                }
                placeholder="Enter budget"
              />

              <button
                onClick={handleBudgetSave}
                className="btn btn-primary"
                disabled={savingBudget}
              >
                {savingBudget ? 'Saving...' : 'Save'}
              </button>

            </div>

          </div>

        </div>

      </div>

      {/* LOWER DASHBOARD */}

      <div className="dashboard-lower-grid">

        {/* CATEGORY CHART */}

        <div className="dashboard-panel">

          <h3>Category Breakdown</h3>

          <p className="dashboard-panel-subtitle">
            Understand where your money is going this month.
          </p>

          <div className="dashboard-main-chart">

            {categories.length > 0 ? (
              <Bar
                data={chartData}
                options={chartOptions}
              />
            ) : (
              <div className="empty-state">
                <Activity size={35} />
                <p>No category expenses available yet.</p>
                <p>Add an expense transaction to see your chart.</p>
              </div>
            )}

          </div>

        </div>

        {/* FINANCIAL HEALTH */}

        <div className="dashboard-panel financial-health-card">

          <div className="financial-health-icon">
            <HealthIcon size={25} />
          </div>

          <h3>Budget Health</h3>

          <p className="financial-health-value">
            {health.title}
          </p>

          <p className="financial-health-description">
            {health.description}
          </p>

          <div className="budget-progress-section">

            <div className="budget-progress-heading">
              <span>Budget used</span>

              <strong>
                {budget > 0
                  ? `${budgetUsage.toFixed(1)}%`
                  : 'Not set'}
              </strong>
            </div>

            <div
              className="budget-progress-track"
              role="progressbar"
              aria-valuenow={Math.min(budgetUsage, 100)}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <div
                className={`budget-progress-fill ${progressClass}`}
                style={{
                  width: `${progressWidth}%`
                }}
              />
            </div>

            <p className="budget-remaining">
              {budget > 0 ? (
                remainingBudget >= 0 ? (
                  <>
                    Remaining budget:{' '}
                    <strong>
                      {formatCurrency(remainingBudget)}
                    </strong>
                  </>
                ) : (
                  <>
                    Amount over budget:{' '}
                    <strong>
                      {formatCurrency(Math.abs(remainingBudget))}
                    </strong>
                  </>
                )
              ) : (
                'Set a budget to calculate your remaining amount.'
              )}
            </p>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Dashboard;