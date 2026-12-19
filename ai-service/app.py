import pkgutil
import importlib.util

# Compatibility fix (for newer Python versions)
if not hasattr(pkgutil, 'get_loader'):
    def _compat_get_loader(name):
        try:
            spec = importlib.util.find_spec(name)
            return spec.loader if spec is not None else None
        except Exception:
            return None
    pkgutil.get_loader = _compat_get_loader

from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from sklearn.linear_model import LinearRegression
import numpy as np
from datetime import datetime, timedelta

app = Flask(__name__)
CORS(app)

@app.route('/analyze', methods=['POST'])
def analyze():
    data = request.get_json() or {}

    transactions = data.get('transactions', [])
    budget = data.get('budget', None)

    # Convert to DataFrame
    df = pd.DataFrame(transactions)

    if df.empty:
        df = pd.DataFrame(columns=['user', 'type', 'amount', 'category', 'date', 'note', 'createdAt'])

    # Safe column handling
    if 'date' in df.columns:
        df['date'] = pd.to_datetime(df['date'], errors='coerce')
    else:
        df['date'] = pd.to_datetime([])

    if 'amount' not in df.columns:
        df['amount'] = 0

    if 'type' not in df.columns:
        df['type'] = ''

    if 'category' not in df.columns:
        df['category'] = ''

    # Filter expenses and income
    expenses = df[df['type'] == 'expense'].copy()
    incomes = df[df['type'] == 'income'].copy()

    # Prepare outputs
    insights = {}
    suggestions = []
    alerts = []

    # Current month calculations
    today = pd.Timestamp(datetime.now())
    current_month = today.month
    current_year = today.year

    current_expenses = expenses[
        (expenses['date'].dt.month == current_month) &
        (expenses['date'].dt.year == current_year)
    ]

    current_incomes = incomes[
        (incomes['date'].dt.month == current_month) &
        (incomes['date'].dt.year == current_year)
    ]

    monthly_spending = float(current_expenses['amount'].sum())
    monthly_income = float(current_incomes['amount'].sum())

    # Budget logic
    default_budget = max(15000.0, monthly_income * 0.75) if monthly_income > 0 else 15000.0
    monthly_budget = float(budget) if budget is not None else default_budget

    # Category analysis
    category_spending = expenses.groupby('category')['amount'].sum().to_dict()

    top_category = None
    if category_spending:
        top_category = max(category_spending, key=category_spending.get)
        top_amount = category_spending[top_category]

        if monthly_spending > 0 and top_amount > monthly_spending * 0.4:
            alerts.append(f"{top_category.capitalize()} is your largest expense category. Watch this area closely.")

    # Smart suggestions
    if category_spending.get('food', 0) > 500:
        suggestions.append("You are overspending on food. Try planning meals and buying in bulk.")

    if category_spending.get('shopping', 0) > 300:
        suggestions.append("Try to reduce shopping expenses by setting a weekly spending limit.")

    if category_spending.get('travel', 0) > 250:
        suggestions.append("Use public transport more often to save on travel costs.")

    if category_spending.get('study', 0) < 100 and monthly_spending > 0:
        suggestions.append("Consider investing more in study materials for long-term benefits.")

    if monthly_income > 0 and monthly_spending > monthly_income * 0.8:
        suggestions.append("Your expenses are high relative to income. Try saving at least 20%.")

    if monthly_spending == 0:
        suggestions.append("Start adding expenses to track your budget effectively.")

    # Budget alerts
    if monthly_budget > 0:
        if monthly_spending > monthly_budget:
            alerts.append(f"Your spending ₹{monthly_spending:.2f} exceeds budget ₹{monthly_budget:.2f}.")
        elif monthly_spending > monthly_budget * 0.8:
            alerts.append(f"You are close to your budget: ₹{monthly_spending:.2f} of ₹{monthly_budget:.2f}.")

    # Trend analysis
    previous_month = today - timedelta(days=30)

    prev_expenses = expenses[
        (expenses['date'].dt.month == previous_month.month) &
        (expenses['date'].dt.year == previous_month.year)
    ]

    prev_spending = float(prev_expenses['amount'].sum())
    trend_diff = monthly_spending - prev_spending

    if trend_diff > 0:
        trend = "higher"
    elif trend_diff < 0:
        trend = "lower"
    else:
        trend = "the same"

    # AI Prediction (Linear Regression)
    prediction = 0.0

    if len(expenses) > 5 and not expenses['date'].isna().all():
        expenses = expenses.dropna(subset=['date'])

        if not expenses.empty:
            expenses['days'] = (expenses['date'] - expenses['date'].min()).dt.days

            X = expenses[['days']].values
            y = expenses['amount'].values

            model = LinearRegression()
            model.fit(X, y)

            last_date = expenses['date'].max()
            next_day = (last_date - expenses['date'].min()).days + 30

            prediction = model.predict([[next_day]])[0]

            if np.isnan(prediction):
                prediction = 0.0
    else:
        prediction = float(expenses['amount'].mean()) if len(expenses) > 0 else 0.0

    # Final response
    insights['suggestions'] = suggestions
    insights['alerts'] = alerts
    insights['prediction'] = round(float(prediction), 2)
    insights['monthlyExpense'] = round(monthly_spending, 2)
    insights['monthlyBudget'] = round(monthly_budget, 2)
    insights['topCategory'] = top_category or 'No expenses yet'
    insights['budgetUsage'] = round((monthly_spending / monthly_budget) * 100, 2) if monthly_budget > 0 else 0.0
    insights['trend'] = f"This month is {trend} than last month by ₹{abs(trend_diff):.2f}."

    return jsonify(insights)


if __name__ == '__main__':
    app.run(debug=True, port=8000)