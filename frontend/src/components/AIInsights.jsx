
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  Lightbulb,
  AlertTriangle,
  TrendingUp,
  Wallet,
  Target,
  RefreshCw,
  Brain,
  Activity,
  CheckCircle,
  CircleDollarSign
} from 'lucide-react';

const formatCurrency = (value) => {
  const amount = Number(value);

  return `₹${(Number.isFinite(amount) ? amount : 0).toLocaleString(
    'en-IN',
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }
  )}`;
};

const defaultInsights = {
  suggestions: [],
  alerts: [],
  monthlyExpense: 0,
  monthlyBudget: 0,
  budgetUsage: 0,
  topCategory: 'No expenses yet',
  trend: 'No trend available'
};

const AIInsights = () => {
  const [insights, setInsights] = useState(defaultInsights);
  const [prediction, setPrediction] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAIInsights = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error('Please log in to view your AI insights.');
      }

      const response = await axios.get('/api/ai/insights', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = response.data || {};

      // Support both direct and nested API response formats.
      const result = data.insights || data;

      setInsights({
        ...defaultInsights,
        ...result,
        monthlyExpense: Number(result.monthlyExpense) || 0,
        monthlyBudget: Number(result.monthlyBudget) || 0,
        budgetUsage: Number(result.budgetUsage) || 0,
        suggestions: Array.isArray(result.suggestions)
          ? result.suggestions
          : [],
        alerts: Array.isArray(result.alerts)
          ? result.alerts
          : [],
        topCategory: result.topCategory || 'No expenses yet',
        trend: result.trend || 'Not enough data available'
      });

      setPrediction(Number(result.prediction) || 0);

    } catch (err) {
      console.error('AI Insights Error:', err);
      console.error('AI API Response:', err.response?.data);

      setError(
        err.response?.data?.error ||
        err.message ||
        'Unable to load AI insights.'
      );

      setInsights(defaultInsights);
      setPrediction(0);

    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAIInsights();
  }, [fetchAIInsights]);

  const monthlyExpense = insights.monthlyExpense;
  const monthlyBudget = insights.monthlyBudget;

  const remainingBudget = monthlyBudget - monthlyExpense;

  const budgetUsage = monthlyBudget > 0
    ? (insights.budgetUsage || (monthlyExpense / monthlyBudget) * 100)
    : 0;

  const budgetExceeded = monthlyBudget > 0 &&
    monthlyExpense > monthlyBudget;

  const budgetPercentage = Math.min(Math.max(budgetUsage, 0), 100);

  if (loading) {
    return (
      <div className="animate-fade-in">
        <div className="page-header">
          <h1>AI Financial Insights</h1>
          <p className="text-secondary">
            Analyzing your financial activity...
          </p>
        </div>

        <div className="glass-panel" style={styles.loading}>
          <Brain size={36} />
          <h3>AI is analyzing your transactions</h3>
          <p className="text-secondary">
            Preparing your personalized financial insights.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">

      {/* PAGE HEADER */}
      <div className="page-header" style={styles.header}>
        <div>
          <h1>AI Financial Insights</h1>
          <p className="text-secondary">
            Monitor your spending and make smarter financial decisions.
          </p>
        </div>

        <button
          onClick={fetchAIInsights}
          style={styles.refreshButton}
        >
          <RefreshCw size={17} />
          Refresh Insights
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div style={styles.error}>
          <AlertTriangle size={22} />
          <div>
            <strong>AI Service Unavailable</strong>
            <p>{error}</p>
            <button onClick={fetchAIInsights}>
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* AI INTRODUCTION */}
      <div className="glass-card" style={styles.aiBanner}>
        <div style={styles.aiIcon}>
          <Brain size={30} />
        </div>

        <div>
          <h3 style={{ margin: '0 0 8px' }}>
            Your AI Financial Assistant
          </h3>
          <p className="text-secondary" style={{ margin: 0 }}>
            Analyze your financial activity, understand spending
            patterns and discover ways to improve your money management.
          </p>
        </div>
      </div>

      {/* FINANCIAL SUMMARY */}
      <div className="grid grid-3" style={styles.summaryGrid}>

        <div className="glass-panel" style={styles.statCard}>
          <Wallet size={25} color="var(--accent-primary)" />
          <p className="text-secondary">Monthly Expenses</p>
          <h2>{formatCurrency(monthlyExpense)}</h2>
          <span className="text-secondary">
            Total expenses this month
          </span>
        </div>

        <div className="glass-panel" style={styles.statCard}>
          <Target size={25} color="var(--accent-primary)" />
          <p className="text-secondary">Monthly Budget</p>
          <h2>{formatCurrency(monthlyBudget)}</h2>
          <span className="text-secondary">
            Your monthly spending limit
          </span>
        </div>

        <div className="glass-panel" style={styles.statCard}>
          <CircleDollarSign size={25} color="var(--accent-primary)" />
          <p className="text-secondary">Remaining Budget</p>
          <h2 style={{
            color: budgetExceeded ? 'var(--danger)' : 'var(--success)'
          }}>
            {formatCurrency(remainingBudget)}
          </h2>
          <span className="text-secondary">
            {budgetExceeded
              ? 'Budget exceeded'
              : 'Available budget'}
          </span>
        </div>

      </div>

      {/* NEXT MONTH PREDICTION */}
      <div className="glass-card" style={styles.predictionCard}>
        <div style={styles.predictionHeader}>
          <div style={styles.predictionIcon}>
            <TrendingUp size={30} />
          </div>

          <div>
            <h3 style={{ margin: 0 }}>
              Next Month Spending Projection
            </h3>
            <p className="text-secondary">
              Estimated spending based on your recent activity.
            </p>
          </div>
        </div>

        <h1 style={styles.predictionValue}>
          {formatCurrency(prediction)}
        </h1>

        <p className="text-secondary">
          AI-generated estimate, not a guaranteed future expense.
        </p>
      </div>

      {/* BUDGET PERFORMANCE */}
      <div className="glass-panel" style={styles.section}>
        <div style={styles.sectionHeader}>
          <div>
            <h3>
              <Target size={20} style={styles.inlineIcon} />
              Budget Performance
            </h3>
            <p className="text-secondary">
              Your monthly budget utilization.
            </p>
          </div>

          <strong style={{
            color: budgetExceeded ? 'var(--danger)' : 'var(--success)'
          }}>
            {budgetUsage.toFixed(1)}%
          </strong>
        </div>

        <div style={styles.progressTrack}>
          <div
            style={{
              ...styles.progressFill,
              width: `${budgetPercentage}%`,
              background: budgetExceeded
                ? 'var(--danger)'
                : 'var(--success)'
            }}
          />
        </div>

        <div style={styles.budgetDetails}>
          <span>Spent: {formatCurrency(monthlyExpense)}</span>
          <span>Budget: {formatCurrency(monthlyBudget)}</span>
        </div>

        {monthlyBudget <= 0 && (
          <p className="text-secondary">
            Set a monthly budget to activate budget monitoring.
          </p>
        )}

        {budgetExceeded && (
          <p style={{ color: 'var(--danger)' }}>
            Your spending has exceeded your monthly budget.
          </p>
        )}
      </div>

      {/* SPENDING ANALYSIS AND RECOMMENDATIONS */}
      <div className="grid grid-2" style={styles.analyticsGrid}>

        <div className="glass-panel" style={styles.section}>
          <h3>
            <Activity size={20} style={styles.inlineIcon} />
            Spending Analysis
          </h3>

          <div style={styles.analysisItem}>
            <span className="text-secondary">
              Top Spending Category
            </span>
            <strong>{insights.topCategory}</strong>
          </div>

          <div style={styles.analysisItem}>
            <span className="text-secondary">
              Spending Trend
            </span>
            <strong>{insights.trend}</strong>
          </div>

          <div style={styles.analysisItem}>
            <span className="text-secondary">
              Budget Status
            </span>
            <strong style={{
              color: budgetExceeded ? 'var(--danger)' : 'var(--success)'
            }}>
              {budgetExceeded ? 'Over Budget' : 'Within Budget'}
            </strong>
          </div>
        </div>

        <div className="glass-panel" style={styles.section}>
          <h3>
            <Lightbulb size={20} style={styles.inlineIcon} />
            AI Recommendations
          </h3>

          {!insights.suggestions?.length ? (
            <p className="text-secondary">
              No recommendations available yet.
              Add more transactions to generate insights.
            </p>
          ) : (
            <div style={styles.list}>
              {insights.suggestions.map((suggestion, index) => (
                <div key={index} style={styles.suggestion}>
                  <CheckCircle
                    size={18}
                    color="var(--success)"
                  />
                  <span>{suggestion}</span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* BUDGET ALERTS */}
      <div className="glass-panel" style={styles.section}>
        <h3>
          <AlertTriangle size={20} style={styles.inlineIcon} />
          Budget Alerts
        </h3>

        {!insights.alerts?.length ? (
          <div style={styles.noAlerts}>
            <CheckCircle size={22} color="var(--success)" />
            <span>
              No active AI alerts.
            </span>
          </div>
        ) : (
          <div style={styles.list}>
            {insights.alerts.map((alert, index) => (
              <div key={index} style={styles.alert}>
                <AlertTriangle
                  size={18}
                  color="var(--warning)"
                />
                <span>{alert}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FOOTER */}
      <p className="text-secondary" style={styles.footer}>
        <Brain size={15} />
        AI-generated insights are estimates based on your available
        transaction data.
      </p>

    </div>
  );
};

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px'
  },

  refreshButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '11px 16px',
    borderRadius: '10px',
    border: '1px solid rgba(129, 140, 248, 0.35)',
    background: 'rgba(129, 140, 248, 0.12)',
    color: 'var(--text-primary)',
    cursor: 'pointer'
  },

  loading: {
    padding: '50px 20px',
    textAlign: 'center'
  },

  error: {
    display: 'flex',
    gap: '12px',
    padding: '18px',
    marginBottom: '20px',
    borderRadius: '12px',
    background: 'rgba(239, 68, 68, 0.08)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    color: 'var(--danger)'
  },

  aiBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '18px',
    padding: '24px',
    marginBottom: '24px',
    background: 'linear-gradient(120deg, rgba(129, 140, 248, 0.14), rgba(16, 185, 129, 0.05))'
  },

  aiIcon: {
    padding: '15px',
    borderRadius: '14px',
    background: 'rgba(129, 140, 248, 0.18)',
    color: 'var(--accent-primary)'
  },

  summaryGrid: {
    marginBottom: '24px'
  },

  statCard: {
    padding: '22px'
  },

  predictionCard: {
    padding: '28px',
    marginBottom: '24px',
    background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.5), rgba(129, 140, 248, 0.12))',
    border: '1px solid rgba(129, 140, 248, 0.25)'
  },

  predictionHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },

  predictionIcon: {
    color: 'var(--accent-primary)',
    padding: '14px',
    borderRadius: '50%',
    background: 'rgba(129, 140, 248, 0.18)'
  },

  predictionValue: {
    fontSize: 'clamp(2rem, 5vw, 3rem)',
    margin: '24px 0 8px',
    color: 'var(--accent-primary)'
  },

  section: {
    padding: '24px',
    marginBottom: '24px'
  },

  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    flexWrap: 'wrap'
  },

  inlineIcon: {
    verticalAlign: 'middle',
    marginRight: '8px'
  },

  progressTrack: {
    width: '100%',
    height: '12px',
    borderRadius: '20px',
    background: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    margin: '20px 0 12px'
  },

  progressFill: {
    height: '100%',
    borderRadius: '20px',
    transition: 'width 0.5s ease'
  },

  budgetDetails: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '12px',
    flexWrap: 'wrap',
    fontSize: '0.9rem'
  },

  analyticsGrid: {
    alignItems: 'start'
  },

  analysisItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '15px 0',
    borderBottom: '1px solid rgba(255,255,255,0.08)'
  },

  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px'
  },

  suggestion: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '15px',
    borderRadius: '10px',
    background: 'rgba(16, 185, 129, 0.06)'
  },

  alert: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '15px',
    borderRadius: '10px',
    background: 'rgba(245, 158, 11, 0.07)'
  },

  noAlerts: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '15px',
    borderRadius: '10px',
    background: 'rgba(16, 185, 129, 0.06)'
  },

  footer: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    fontSize: '0.85rem',
    marginTop: '10px'
  }
};

export default AIInsights;
