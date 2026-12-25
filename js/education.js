/**
 * ML Algo Studio — Educational Layer Module
 * Renders textbook-quality mathematical theory, hand-traces, code blocks,
 * complexity analyses, and experiment breakdowns for all 11 algorithms.
 */

(function () {
  'use strict';

  const EDUCATION_DATA = {
    linear_reg: {
      id: 'linear_reg',
      title: 'Linear Regression (OLS & Gradient Descent)',
      category: 'Supervised Regression',
      difficulty: 'Beginner',
      summary: 'Linear Regression models the relationship between an independent input feature $x$ and a continuous dependent target $y$ by fitting a straight line $\\hat{y} = w x + b$. It serves as the bedrock of statistical learning and parameter optimization.',
      prerequisites: [
        'Slope-Intercept Line ($y = mx + b$)',
        'Summation Notation ($\\sum$)',
        'Sample Mean & Variance'
      ],
      math: {
        intro: 'The objective is to find parameter weights that minimize the total discrepancy between true target values $y_i$ and model predictions $\\hat{y}_i$.',
        equations: [
          {
            name: 'Hypothesis Function',
            latex: '\\hat{y}_i = w x_i + b',
            description: 'Computes the continuous predicted target value for any given input point $x_i$, parameterized by slope $w$ and y-intercept $b$.',
            canvasConnection: 'The solid blue line crossing the 2D coordinate plane.'
          },
          {
            name: 'Mean Squared Error (MSE Loss)',
            latex: 'J(w, b) = \\frac{1}{N} \\sum_{i=1}^{N} \\left(y_i - (w x_i + b)\\right)^2',
            description: 'Calculates the average squared vertical distance from each observed data point to the predicted regression line.',
            canvasConnection: 'The vertical dotted red/orange residual lines connecting each data point to the regression line.'
          },
          {
            name: 'OLS Closed-Form Solution (Normal Equation)',
            latex: 'w = \\frac{\\sum_{i=1}^{N}(x_i - \\bar{x})(y_i - \\bar{y})}{\\sum_{i=1}^{N}(x_i - \\bar{x})^2} = \\frac{\\text{Cov}(X, Y)}{\\text{Var}(X)}, \\quad b = \\bar{y} - w \\bar{x}',
            description: 'Calculates the exact global optimal parameters in a single mathematical step by setting the analytical partial derivatives of $J(w, b)$ to zero.',
            canvasConnection: 'The instant solution rendered when the Regression Solver is set to "Exact (OLS)".'
          },
          {
            name: 'Gradient Descent Parameter Updates',
            latex: 'w \\leftarrow w + \\alpha \\frac{2}{N} \\sum_{i=1}^N (y_i - \\hat{y}_i) x_i, \\quad b \\leftarrow b + \\alpha \\frac{2}{N} \\sum_{i=1}^N (y_i - \\hat{y}_i)',
            description: 'Iteratively refines parameters by stepping proportionally in the opposite direction of the gradient vector, scaled by learning rate $\\alpha$.',
            canvasConnection: 'Watch the line rotate and translate step-by-step toward the points when clicking "Step" or "Train" in GD mode.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Exact Step-by-Step OLS Walkthrough)',
          description: 'Let us calculate the exact Ordinary Least Squares regression line by hand for the fixed 4-point sample: $(1, 2)$, $(2, 3)$, $(3, 5)$, $(4, 6)$ where $N = 4$.',
          points: [
            { x: 1, y: 2 },
            { x: 2, y: 3 },
            { x: 3, y: 5 },
            { x: 4, y: 6 }
          ],
          steps: [
            {
              step: 'Step 1: Compute Sample Means',
              heading: 'Calculate the central averages \\(\\bar{x}\\) and \\(\\bar{y}\\)',
              latex: '\\bar{x} = \\frac{1 + 2 + 3 + 4}{4} = \\frac{10}{4} = 2.5, \\quad \\bar{y} = \\frac{2 + 3 + 5 + 6}{4} = \\frac{16}{4} = 4.0'
            },
            {
              step: 'Step 2: Compute Coordinate Deviations from Mean',
              heading: 'Calculate centered coordinates \\((x_i - \\bar{x})\\) and \\((y_i - \\bar{y})\\)',
              latex: '\\begin{aligned} x - \\bar{x} &= [1 - 2.5,\\; 2 - 2.5,\\; 3 - 2.5,\\; 4 - 2.5] = [-1.5,\\; -0.5,\\; 0.5,\\; 1.5] \\\\ y - \\bar{y} &= [2 - 4.0,\\; 3 - 4.0,\\; 5 - 4.0,\\; 6 - 4.0] = [-2.0,\\; -1.0,\\; 1.0,\\; 2.0] \\end{aligned}'
            },
            {
              step: 'Step 3: Compute Numerator (Covariance Sum) and Denominator (Variance Sum)',
              heading: 'Calculate cross-product sums and squared input deviations',
              latex: '\\begin{aligned} \\sum (x_i - \\bar{x})(y_i - \\bar{y}) &= (-1.5)(-2.0) + (-0.5)(-1.0) + (0.5)(1.0) + (1.5)(2.0) = 3.0 + 0.5 + 0.5 + 3.0 = 7.0 \\\\ \\sum (x_i - \\bar{x})^2 &= (-1.5)^2 + (-0.5)^2 + (0.5)^2 + (1.5)^2 = 2.25 + 0.25 + 0.25 + 2.25 = 5.0 \\end{aligned}'
            },
            {
              step: 'Step 4: Compute Slope (w) and Intercept (b)',
              heading: 'Derive the optimal linear parameters',
              latex: 'w = \\frac{7.0}{5.0} = 1.4, \\quad b = \\bar{y} - w \\bar{x} = 4.0 - (1.4 \\times 2.5) = 4.0 - 3.5 = 0.5 \\implies \\hat{y} = 1.4 x + 0.5'
            },
            {
              step: 'Step 5: Compute Residuals ($r_i = y_i - \\hat{y}_i$), SSE, MSE, and $R^2$',
              heading: 'Evaluate model fit and sum of squared errors',
              latex: '\\begin{aligned} \\hat{y} &= [1.4(1)+0.5,\\; 1.4(2)+0.5,\\; 1.4(3)+0.5,\\; 1.4(4)+0.5] = [1.9,\\; 3.3,\\; 4.7,\\; 6.1] \\\\ r_i &= [2 - 1.9,\\; 3 - 3.3,\\; 5 - 4.7,\\; 6 - 6.1] = [+0.1,\\; -0.3,\\; +0.3,\\; -0.1] \\quad (\\textstyle\\sum r_i = 0) \\\\ \\text{SSE} &= (0.1)^2 + (-0.3)^2 + (0.3)^2 + (-0.1)^2 = 0.01 + 0.09 + 0.09 + 0.01 = 0.20 \\\\ \\text{MSE} &= \\frac{\\text{SSE}}{N} = \\frac{0.20}{4} = 0.05, \\quad \\text{SST} = \\sum(y_i - \\bar{y})^2 = 10.0 \\implies R^2 = 1 - \\frac{0.20}{10.0} = 0.98 \\end{aligned}'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'High-Leverage Outlier Sensitivity',
          tag: 'Outlier Vulnerability',
          setup: 'Keep the "Linear + Noise" preset, then click on the canvas to place a single lone point far away at (4.5, -4.0).',
          whatBreaks: 'The fitted regression line pivots aggressively downward, completely misaligning with the dense cluster of authentic points.',
          whyItBreaks: 'Ordinary Least Squares squares every error term: $(y_i - \\hat{y}_i)^2$. A point with an error of 8 generates a loss penalty of 64—equivalent to 64 points with error 1. To minimize the overall sum of squares, OLS is mathematically coerced into rotating the line toward the outlier.'
        },
        {
          title: 'Gradient Descent Learning Rate Divergence',
          tag: 'Optimization Failure',
          setup: 'Switch Regression Solver to "Gradient Descent (Step-by-Step)", slide Step Size (Learning Rate) to 0.40, and click "Train".',
          whatBreaks: 'The fitted line oscillates violently back and forth, slanting steeply across the canvas, while the MSE metric surges toward infinity.',
          whyItBreaks: 'The MSE loss surface is a quadratic paraboloid with curvature determined by the eigenvalues of $X^T X$. When learning rate $\\alpha > 2 / \\lambda_{\\max}$, the parameter update overshoots the minimum by a distance greater than the current error, triggering catastrophic exponential divergence.'
        }
      ],
      code: {
        filename: 'linear_regression.py',
        snippet: `import numpy as np
from sklearn.linear_model import LinearRegression

# 1. Exact Analytical OLS Solution (Pure NumPy)
def fit_linear_ols(x: np.ndarray, y: np.ndarray):
    """
    Computes exact OLS parameters w (slope) and b (intercept).
    x: 1D array of input features
    y: 1D array of target values
    """
    x_mean = np.mean(x)
    y_mean = np.mean(y)
    
    # Analytical normal equation for 1D: w = Cov(x, y) / Var(x)
    numerator = np.sum((x - x_mean) * (y - y_mean))
    denominator = np.sum((x - x_mean) ** 2)
    
    w = numerator / denominator
    b = y_mean - w * x_mean
    return w, b

# 2. Iterative Batch Gradient Descent Solution
def fit_linear_gd(x: np.ndarray, y: np.ndarray, lr: float = 0.05, epochs: int = 100):
    w, b = 0.0, 0.0
    N = len(x)
    for _ in range(epochs):
        y_pred = w * x + b
        # Derivatives of MSE: d/dw and d/db
        dw = (-2.0 / N) * np.sum((y - y_pred) * x)
        db = (-2.0 / N) * np.sum(y - y_pred)
        
        w -= lr * dw
        b -= lr * db
    return w, b

# 3. Scikit-Learn Reference Comparison
if __name__ == "__main__":
    X = np.array([[1.0], [2.0], [3.0], [4.0]])
    y = np.array([2.0, 3.0, 5.0, 6.0])
    
    w, b = fit_linear_ols(X.ravel(), y)
    print(f"NumPy OLS:  y = {w:.2f}x + {b:.2f}")
    
    model = LinearRegression().fit(X, y)
    print(f"Scikit OLS: y = {model.coef_[0]:.2f}x + {model.intercept_:.2f}")
    print(f"R² Score:   {model.score(X, y):.4f}")`
      },
      complexity: [
        {
          stage: 'Training (OLS Closed-Form)',
          time: '$\\mathcal{O}(N)$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Requires only single-pass summations of $x_i$, $y_i$, $x_i^2$, and $x_i y_i$ for 1D.'
        },
        {
          stage: 'Training (General Matrix OLS)',
          time: '$\\mathcal{O}(N D^2 + D^3)$',
          space: '$\\mathcal{O}(D^2)$',
          notes: 'Inverting $(X^T X)$ takes cubic time in number of feature dimensions $D$.'
        },
        {
          stage: 'Training (Gradient Descent)',
          time: '$\\mathcal{O}(\\text{epochs} \\cdot N)$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Each epoch scans all $N$ data points to accumulate parameter gradients.'
        },
        {
          stage: 'Prediction',
          time: '$\\mathcal{O}(1)$',
          space: '$\\mathcal{O}(1)$',
          notes: 'One scalar multiplication and addition: $\\hat{y} = w x + b$.'
        }
      ],
      faq: [
        {
          q: 'Why does Linear Regression minimize vertical distance rather than perpendicular distance?',
          a: 'Ordinary Least Squares treats the input $x$ as an independent, deterministic variable measured without error, assuming noise exists solely in the target observation $y$. Minimizing orthogonal (perpendicular) distance treats $x$ and $y$ symmetrically, which is the exact mathematical formulation of Principal Component Analysis (PCA).'
        },
        {
          q: 'When should Gradient Descent be chosen over the exact OLS Normal Equation?',
          a: 'While OLS is instantaneous for 1D or small feature counts, computing $(X^T X)^{-1}$ requires $O(D^3)$ arithmetic operations. When dealing with tens of thousands of features ($D > 10^4$) or streaming datasets that exceed system RAM, Gradient Descent or Mini-Batch SGD is vastly faster and more memory efficient.'
        },
        {
          q: 'Can the R² (Coefficient of Determination) score ever be negative?',
          a: 'Yes. $R^2 = 1 - \\frac{\\text{SSE}}{\\text{SST}}$. A baseline model predicting the mean $\\bar{y}$ has an $R^2$ of 0. If a regression model is tested on unseen out-of-sample data, or if fitted without an intercept, its predictions can be worse than predicting the mean ($\\text{SSE} > \\text{SST}$), resulting in a negative $R^2$.'
        },
        {
          q: 'Does a correlation coefficient of zero imply that two variables have no relationship?',
          a: 'No. Pearson correlation and linear regression detect strictly linear relationships. For example, if $y = x^2$ sampled symmetrically on $[-3, 3]$, $y$ is completely and deterministically dependent on $x$, but the linear slope and correlation coefficient are exactly 0.0.'
        }
      ],
      related: [
        {
          id: 'logistic_reg',
          name: 'Logistic Regression',
          badge: 'Binary Classification',
          reason: 'Passes the linear equation $z = w x + b$ through the nonlinear sigmoid function $\\sigma(z)$ to predict calibrated probabilities for classification.'
        },
        {
          id: 'pca',
          name: 'Principal Component Analysis (PCA)',
          badge: 'Dimensionality Reduction',
          reason: 'Finds the direction of maximum variance by minimizing perpendicular (orthogonal) projection distances rather than vertical target errors.'
        }
      ]
    },
    logistic_reg: {
      id: 'logistic_reg',
      title: 'Logistic Regression (Binary Classification)',
      category: 'Supervised Classification (Probabilistic)',
      difficulty: 'Beginner',
      summary: 'Logistic Regression models binary categorical outcomes by passing an affine linear combination of features through the nonlinear sigmoid (logistic) link function. It is the foundational baseline for probability estimation, clinical trials, and credit risk assessment.',
      prerequisites: [
        'Linear Combinations ($z = \\mathbf{w}^T \\mathbf{x} + b$)',
        'Sigmoid Function ($\\sigma(z) = \\frac{1}{1 + e^{-z}}$)',
        'Binary Cross-Entropy (Log-Loss)',
        'Gradient Descent Optimization'
      ],
      math: {
        intro: 'Unlike Linear Regression which predicts unbounded continuous values, Logistic Regression maps raw scores $z \\in (-\\infty, +\\infty)$ onto calibrated probabilities $P(y=1|\\mathbf{x}) \\in (0, 1)$ using the S-shaped sigmoid curve.',
        equations: [
          {
            name: 'Sigmoid Hypothesis Function',
            latex: 'P(y=1|\\mathbf{x}) = \\sigma(z) = \\frac{1}{1 + e^{-(\\mathbf{w}^T \\mathbf{x} + b)}} = \\frac{1}{1 + e^{-(w_1 x_1 + w_2 x_2 + b)}}',
            description: 'Computes the posterior probability that point $\\mathbf{x}$ belongs to Class 1. When $z = 0$, $\\sigma(0) = 0.5$, marking the decision threshold.',
            canvasConnection: 'The background color saturation shows class confidence; the central white line marks $P(y=1) = 0.5$.'
          },
          {
            name: 'Binary Cross-Entropy Loss (Log-Loss)',
            latex: 'J(\\mathbf{w}, b) = -\\frac{1}{N} \\sum_{i=1}^N \\left[ y_i \\ln(\\hat{y}_i) + (1 - y_i) \\ln(1 - \\hat{y}_i) \\right]',
            description: 'Penalizes confident misclassifications logarithmically: if true label is 1 but $\\hat{y} \\to 0$, the penalty surges toward $+\\infty$.',
            canvasConnection: 'Reflected in the "Log Loss" readout in the metrics panel and the live loss curve chart during training.'
          },
          {
            name: 'Analytical Gradient Descent Updates',
            latex: '\\frac{\\partial J}{\\partial w_j} = \\frac{1}{N} \\sum_{i=1}^N (\\hat{y}_i - y_i) x_{ij}, \\quad \\mathbf{w} \\leftarrow \\mathbf{w} - \\alpha \\nabla_{\\mathbf{w}} J',
            description: 'The gradient takes the exact same form as linear regression, but the residual $(\\hat{y}_i - y_i)$ is now between probability and binary label.',
            canvasConnection: 'Clicking "Step" or "Train" updates the weights, pivoting and translating the boundary line.'
          },
          {
            name: 'Linear Decision Boundary Equation',
            latex: 'w_1 x_1 + w_2 x_2 + b = 0 \\implies x_2 = -\\frac{w_1}{w_2} x_1 - \\frac{b}{w_2}',
            description: 'The decision boundary is strictly a straight 1D hyperplane in 2D space where predicted log-odds equal zero.',
            canvasConnection: 'The solid dividing line separating the blue and orange shaded regions on canvas.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Logistic Regression Step Walkthrough)',
          description: 'Step-by-step hand calculation of forward logit, sigmoid probability, cross-entropy loss, and gradient descent update for 4 points with initial parameters $w = 1.0, b = 0.0$ and learning rate $\\alpha = 0.5$.',
          points: [
            { text: 'x_1 = -2, y_1 = 0' },
            { text: 'x_2 = -1, y_2 = 0' },
            { text: 'x_3 = 1, y_3 = 1' },
            { text: 'x_4 = 2, y_4 = 1' }
          ],
          steps: [
            {
              step: 'Step 1: Compute Linear Logits (z_i = w x_i + b)',
              heading: 'Calculate pre-activation scores across all points',
              latex: '\\begin{aligned} z_1 &= 1.0(-2) + 0 = -2.0, \\quad z_2 = 1.0(-1) + 0 = -1.0 \\\\ z_3 &= 1.0(1) + 0 = +1.0, \\quad z_4 = 1.0(2) + 0 = +2.0 \\\\ \\mathbf{z} &= [-2.0,\\; -1.0,\\; +1.0,\\; +2.0] \\end{aligned}'
            },
            {
              step: 'Step 2: Apply Sigmoid Function ($\\hat{p}_i = \\sigma(z_i)$)',
              heading: 'Convert linear logits into posterior class probabilities',
              latex: '\\begin{aligned} \\hat{p}_1 &= \\sigma(-2) = \\frac{1}{1 + e^{2}} \\approx 0.119 \\\\ \\hat{p}_2 &= \\sigma(-1) = \\frac{1}{1 + e^{1}} \\approx 0.269 \\\\ \\hat{p}_3 &= \\sigma(1) = \\frac{1}{1 + e^{-1}} \\approx 0.731 \\\\ \\hat{p}_4 &= \\sigma(2) = \\frac{1}{1 + e^{-2}} \\approx 0.881 \\end{aligned}'
            },
            {
              step: 'Step 3: Evaluate Cross-Entropy Loss on Sample x_3 & Total Sample Loss',
              heading: 'Calculate negative log-likelihood on sample 3 and average loss',
              latex: '\\begin{aligned} L_3 &= -\\left[1 \\cdot \\ln(\\hat{p}_3) + 0 \\cdot \\ln(1 - \\hat{p}_3)\\right] = -\\ln(0.731) \\approx 0.313 \\\\ L_1 &= -\\ln(1 - 0.119) \\approx 0.127, \\quad L_2 = -\\ln(1 - 0.269) \\approx 0.313, \\quad L_4 = -\\ln(0.881) \\approx 0.127 \\\\ J(w, b) &= \\frac{1}{4}(0.127 + 0.313 + 0.313 + 0.127) = \\frac{0.880}{4} \\approx 0.220 \\end{aligned}'
            },
            {
              step: 'Step 4: Compute Gradient and Parameter Update on Sample x_3',
              heading: 'Execute analytical gradient descent step for slope w and intercept b',
              latex: '\\begin{aligned} \\frac{\\partial L_3}{\\partial w} &= (\\hat{p}_3 - y_3) x_3 = (0.731 - 1.0)(1.0) = -0.269 \\\\ \\frac{\\partial L_3}{\\partial b} &= (\\hat{p}_3 - y_3) = (0.731 - 1.0) = -0.269 \\\\ w_{\\text{new}} &= w - \\alpha \\frac{\\partial L_3}{\\partial w} = 1.0 - 0.5(-0.269) = 1.0 + 0.135 = 1.135 \\\\ b_{\\text{new}} &= b - \\alpha \\frac{\\partial L_3}{\\partial b} = 0.0 - 0.5(-0.269) = 0.0 + 0.135 = 0.135 \\end{aligned}'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Linearly Inseparable Data (Two Moons & XOR)',
          tag: 'Underfitting Boundary',
          setup: 'Switch Dataset Preset to "Two Moons (Curved)" or "XOR Quadrants" and train Logistic Regression.',
          whatBreaks: 'The model plateaus near 75% accuracy on Moons and 50% on XOR, unable to separate the intertwined classes.',
          whyItBreaks: 'Logistic Regression possesses a strictly linear inductive bias ($w_1 x_1 + w_2 x_2 + b = 0$). Because its decision boundary is an affine hyperplane, it cannot curve around crescent moons or isolate opposing diagonal quadrants without polynomial feature expansions.'
        },
        {
          title: 'Complete Separation & Weight Explosion',
          tag: 'Numerical Saturation',
          setup: 'Switch to "Linearly Separable", erase overlapping points to create an empty buffer, and train for 200+ steps.',
          whatBreaks: 'Log loss continues drifting downward toward zero, but parameter weights $(\\|\\mathbf{w}\\|)$ grow excessively large, turning the smooth probability transition into an abrupt cliff.',
          whyItBreaks: 'When classes are perfectly separable, $\\hat{y}_i \\to y_i$ only when $z_i \\to \\pm\\infty$. Unregularized cross-entropy drives weights toward infinity to make the sigmoid slope infinitely steep, which causes numerical instability.'
        }
      ],
      code: {
        filename: 'logistic_regression.py',
        snippet: `import numpy as np
from sklearn.linear_model import LogisticRegression

# 1. Pure NumPy Logistic Regression with Gradient Descent
def sigmoid(z: np.ndarray) -> np.ndarray:
    return 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))

def train_logistic_regression(X: np.ndarray, y: np.ndarray, lr: float = 0.1, epochs: int = 300):
    N, D = X.shape
    w = np.zeros(D)
    b = 0.0
    
    for epoch in range(epochs):
        z = np.dot(X, w) + b
        y_hat = sigmoid(z)
        
        # Binary cross-entropy gradient
        dw = (1.0 / N) * np.dot(X.T, (y_hat - y))
        db = (1.0 / N) * np.sum(y_hat - y)
        
        w -= lr * dw
        b -= lr * db
        
    return w, b

# 2. Scikit-Learn Comparison
if __name__ == "__main__":
    X = np.array([[-1.8, 1.5], [-1.2, 1.1], [1.8, -1.5], [1.2, -1.1]])
    y = np.array([0, 0, 1, 1])
    
    w, b = train_logistic_regression(X, y, lr=0.2, epochs=500)
    print(f"NumPy Model:  w = {w.round(3)}, b = {b:.3f}")
    
    sk_model = LogisticRegression(penalty=None).fit(X, y)
    print(f"Scikit Model: w = {sk_model.coef_[0].round(3)}, b = {sk_model.intercept_[0]:.3f}")`
      },
      complexity: [
        {
          stage: 'Training (Batch Gradient Descent)',
          time: '$\\mathcal{O}(\\text{epochs} \\cdot N \\cdot D)$',
          space: '$\\mathcal{O}(D)$',
          notes: 'Each epoch computes forward dot products and gradients over all $N$ data points.'
        },
        {
          stage: 'Training (L-BFGS / Newton-Raphson)',
          time: '$\\mathcal{O}(\\text{iters} \\cdot (N D^2 + D^3))$',
          space: '$\\mathcal{O}(D^2)$',
          notes: 'Second-order Hessian optimization converges in fewer steps but takes cubic time in features.'
        },
        {
          stage: 'Prediction (Inference)',
          time: '$\\mathcal{O}(D)$',
          space: '$\\mathcal{O}(1)$',
          notes: 'One vector dot product $\\mathbf{w}^T \\mathbf{x} + b$ followed by scalar sigmoid evaluation.'
        }
      ],
      faq: [
        {
          q: 'Why use Cross-Entropy Log-Loss instead of Mean Squared Error (MSE)?',
          a: 'Squaring the difference between labels and the non-linear sigmoid $(y - \\sigma(z))^2$ produces a non-convex loss surface with numerous local plateaus where gradients vanish to zero. Log-loss is mathematically guaranteed to be strictly convex, ensuring gradient descent always finds the unique global optimum.'
        },
        {
          q: 'What is the relationship between Odds, Log-Odds, and Probability?',
          a: 'Probability $P \\in (0, 1)$ expresses chance. The Odds ratio is $\\frac{P}{1 - P} \\in (0, +\\infty)$. Log-Odds (or logit) is $\\ln\\left(\\frac{P}{1 - P}\\right) = \\mathbf{w}^T \\mathbf{x} + b \\in (-\\infty, +\\infty)$, transforming bounded probability into an unbounded linear scale.'
        },
        {
          q: 'How does the Query Probe in the Studio evaluate a test point?',
          a: 'When you click on the canvas in "Test Query" mode, the model computes $z = w_1 x_1 + w_2 x_2 + b$, evaluates $\\hat{p} = \\sigma(z)$, and reports the exact percentage probability for Class 1 ($\\hat{p}$) vs Class 0 ($1 - \\hat{p}$).'
        },
        {
          q: 'How does Logistic Regression handle more than 2 classes?',
          a: 'Multi-class classification is handled either via One-vs-Rest (OvR), training $C$ independent binary models, or Multinomial Softmax regression (Cross-Entropy), where $P(y=c|\\mathbf{x}) = \\frac{e^{\\mathbf{w}_c^T \\mathbf{x}}}{\\sum_k e^{\\mathbf{w}_k^T \\mathbf{x}}}$.'
        }
      ],
      related: [
        {
          id: 'svm',
          name: 'Linear Support Vector Machine (SVM)',
          badge: 'Max-Margin Classification',
          reason: 'Uses hinge loss to optimize the widest street (margin) between classes rather than predicting probabilistic calibration.'
        },
        {
          id: 'neural_net',
          name: 'Neural Network (MLP)',
          badge: 'Nonlinear Classification',
          reason: 'Stacks multiple logistic or tanh layers together to bend and curve decision boundaries around complex datasets like Two Moons.'
        },
        {
          id: 'linear_reg',
          name: 'Linear Regression',
          badge: 'Continuous Regression',
          reason: 'The linear ancestor of logistic regression; uses an identical linear combination but predicts real numbers instead of probabilities.'
        }
      ]
    },
    svm: {
      id: 'svm',
      title: 'Linear Support Vector Machine (SVM)',
      category: 'Supervised Classification (Max-Margin)',
      difficulty: 'Intermediate',
      summary: 'Linear SVM seeks the unique separating hyperplane that maximizes the geometric margin—the perpendicular distance between the decision boundary and the closest data points (Support Vectors). It provides strong generalization guarantees rooted in Vapnik-Chervonenkis (VC) dimension theory.',
      prerequisites: [
        'Hyperplane Geometry ($\\mathbf{w}^T \\mathbf{x} + b = 0$)',
        'Euclidean Norm ($\\|\\mathbf{w}\\|$)',
        'Hinge Loss & Convex Penalties',
        'Constrained Optimization (Primal vs Dual)'
      ],
      math: {
        intro: 'While Logistic Regression shifts its boundary in response to all data points, Linear SVM isolates the most informative border samples. Points far from the margin exert zero gradient force.',
        equations: [
          {
            name: 'Geometric Margin Formula',
            latex: '\\text{Margin Width} = \\frac{2}{\\|\\mathbf{w}\\|_2} = \\frac{2}{\\sqrt{w_1^2 + w_2^2}}',
            description: 'Maximizing the margin width is mathematically equivalent to minimizing the squared Euclidean norm $\\frac{1}{2} \\|\\mathbf{w}\\|^2$.',
            canvasConnection: 'The width of the clear corridor bounded by the two dashed parallel margin lines.'
          },
          {
            name: 'Soft-Margin Hinge Loss Objective',
            latex: '\\min_{\\mathbf{w}, b} \\; \\frac{1}{2} \\|\\mathbf{w}\\|^2 + C \\sum_{i=1}^N \\max\\left(0, \\; 1 - y_i (\\mathbf{w}^T \\mathbf{x}_i + b)\\right)',
            description: 'Penalizes margin violations with hinge loss where $y_i \\in \\{-1, +1\\}$. Hyperparameter $C$ balances maximum margin width against penalty for margin intruders.',
            canvasConnection: 'The "Penalty Weight (C)" slider in the controls rail tunes this trade-off in real time.'
          },
          {
            name: 'Subgradient Descent Parameter Update',
            latex: '\\mathbf{w} \\leftarrow \\begin{cases} \\mathbf{w} - \\alpha (\\mathbf{w} - C y_i \\mathbf{x}_i) & \\text{if } y_i (\\mathbf{w}^T \\mathbf{x}_i + b) < 1 \\\\ \\mathbf{w} - \\alpha \\mathbf{w} & \\text{if } y_i (\\mathbf{w}^T \\mathbf{x}_i + b) \\ge 1 \\end{cases}',
            description: 'If a point is correctly classified outside the margin gutter, it only undergoes L2 weight decay. Only margin violators push the hyperplane.',
            canvasConnection: 'Watch the dashed gutters shift when training; points with rings are the active support vectors.'
          },
          {
            name: 'Linear Decision Boundary Rule',
            latex: 'f(\\mathbf{x}) = \\operatorname{sign}(\\mathbf{w}^T \\mathbf{x} + b)',
            description: 'A point is classified as $+1$ if $\\mathbf{w}^T \\mathbf{x} + b > 0$ and $-1$ if $\\mathbf{w}^T \\mathbf{x} + b < 0$.',
            canvasConnection: 'The solid center line dividing the blue and orange classes.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Support Vector & Margin Walkthrough)',
          description: 'Step-by-step calculation of functional margins, support vector identification, hinge loss, and geometric margin width for 3 points with candidate hyperplane $\\mathbf{w} = [0.5, 0.5], b = -3.0$ and $C = 1.0$.',
          points: [
            { text: 'A = (1, 1), y_1 = -1' },
            { text: 'B = (2, 2), y_2 = -1' },
            { text: 'C = (4, 4), y_3 = +1' }
          ],
          steps: [
            {
              step: 'Step 1: Compute Raw Decision Scores (f(x_i) = w · x_i + b)',
              heading: 'Evaluate functional distances from candidate hyperplane',
              latex: '\\begin{aligned} f(A) &= 0.5(1) + 0.5(1) - 3.0 = 1.0 - 3.0 = -2.0 \\\\ f(B) &= 0.5(2) + 0.5(2) - 3.0 = 2.0 - 3.0 = -1.0 \\\\ f(C) &= 0.5(4) + 0.5(4) - 3.0 = 4.0 - 3.0 = +1.0 \\end{aligned}'
            },
            {
              step: 'Step 2: Compute Functional Margin (y_i f(x_i)) & Identify Support Vectors',
              heading: 'Check margin constraint satisfaction and locate boundary points',
              latex: '\\begin{aligned} \\text{Point } A: \\quad & y_1 f(A) = (-1)(-2.0) = +2.0 \\ge 1 \\implies \\text{Outside margin corridor (Hinge Loss = 0)} \\\\ \\text{Point } B: \\quad & y_2 f(B) = (-1)(-1.0) = +1.0 = 1 \\implies \\mathbf{\\text{On negative margin gutter (Active Support Vector)}} \\\\ \\text{Point } C: \\quad & y_3 f(C) = (+1)(+1.0) = +1.0 = 1 \\implies \\mathbf{\\text{On positive margin gutter (Active Support Vector)}} \\end{aligned}'
            },
            {
              step: 'Step 3: Evaluate Hinge Loss and Geometric Margin Width',
              heading: 'Verify zero loss penalty and calculate perpendicular street width',
              latex: '\\begin{aligned} \\text{Hinge Loss}_i &= \\max\\left(0, \\; 1 - y_i f(\\mathbf{x}_i)\\right) = 0 \\quad \\forall i \\in \\{A, B, C\\} \\\\ \\|\\mathbf{w}\\|_2 &= \\sqrt{0.5^2 + 0.5^2} = \\sqrt{0.25 + 0.25} = \\sqrt{0.5} \\approx 0.7071 \\\\ \\text{Margin Width} &= \\frac{2}{\\|\\mathbf{w}\\|_2} = \\frac{2}{\\sqrt{0.5}} = 2\\sqrt{2} \\approx 2.828 \\end{aligned}'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Margin Softness Tuning (High C vs Low C)',
          tag: 'Regularization Control',
          setup: 'On "Linearly Separable", slide Penalty Weight (C) up to 10.0 (Hard Margin), then drop it down to 0.2 (Soft Margin).',
          whatBreaks: 'At C=10.0, the margin corridor becomes razor-thin to prevent any intrusion. At C=0.2, the corridor widens dramatically, tolerating points deep inside the street.',
          whyItBreaks: 'Large $C$ penalizes margin violations severely, coercing the solver to narrow the margin to accommodate edge cases. Small $C$ prioritizes small $\\|\\mathbf{w}\\|^2$ (wide street) over margin violations, boosting generalization against noisy outliers.'
        },
        {
          title: 'XOR Quadrants Breakdown',
          tag: 'Linear Inseparability',
          setup: 'Select "XOR Quadrants" and train Linear SVM.',
          whatBreaks: 'Classification accuracy stalls at 50%; the hyperplane slices aimlessly through the diagonal quadrants.',
          whyItBreaks: 'The convex hulls of the two XOR classes overlap: $\\text{conv}(C_0) \\cap \\text{conv}(C_1) \\neq \\emptyset$. Because a single linear hyperplane cannot partition non-convex alternating quadrants, a linear SVM fails fundamentally without an RBF or polynomial kernel.'
        }
      ],
      code: {
        filename: 'linear_svm.py',
        snippet: `import numpy as np
from sklearn.svm import LinearSVC

# 1. Linear SVM with Subgradient Descent (Pegasos / SGD style)
def fit_linear_svm(X: np.ndarray, y: np.ndarray, C: float = 1.0, lr: float = 0.01, epochs: int = 400):
    # Convert binary {0, 1} to hinge targets {-1, +1}
    y_svm = np.where(y == 0, -1.0, 1.0)
    N, D = X.shape
    w = np.zeros(D)
    b = 0.0
    
    for epoch in range(epochs):
        for i in range(N):
            margin = y_svm[i] * (np.dot(w, X[i]) + b)
            if margin < 1.0:
                # Point violates margin or is misclassified
                w = w - lr * (w - C * y_svm[i] * X[i])
                b = b + lr * (C * y_svm[i])
            else:
                # Correct point outside margin gutter (L2 weight decay)
                w = w - lr * w
    return w, b

# 2. Scikit-Learn LinearSVC Verification
if __name__ == "__main__":
    X = np.array([[-2.0, 1.5], [-1.5, 2.0], [2.0, -1.5], [1.5, -2.0]])
    y = np.array([0, 0, 1, 1])
    
    w, b = fit_linear_svm(X, y, C=2.0)
    print(f"NumPy SVM:  w = {w.round(3)}, b = {b:.3f}")
    
    clf = LinearSVC(C=2.0, loss='hinge', dual=True, random_state=42).fit(X, y)
    print(f"Scikit SVM: w = {clf.coef_[0].round(3)}, b = {clf.intercept_[0]:.3f}")`
      },
      complexity: [
        {
          stage: 'Training (Stochastic Subgradient / Pegasos)',
          time: '$\\mathcal{O}(\\text{epochs} \\cdot N \\cdot D)$',
          space: '$\\mathcal{O}(D)$',
          notes: 'Iterative subgradient descent scales linearly with samples and feature dimensions.'
        },
        {
          stage: 'Training (Dual Quadratic Programming / SMO)',
          time: '$\\mathcal{O}(N^2) \\text{ to } \\mathcal{O}(N^3)$',
          space: '$\\mathcal{O}(N)$',
          notes: 'Standard dual solvers scale superlinearly with dataset size $N$.'
        },
        {
          stage: 'Prediction (Inference)',
          time: '$\\mathcal{O}(D)$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Evaluates single inner product $\\mathbf{w}^T \\mathbf{x} + b$ and takes sign.'
        }
      ],
      faq: [
        {
          q: 'What makes a point a "Support Vector"?',
          a: 'A support vector is any training sample $\\mathbf{x}_i$ satisfying $y_i (\\mathbf{w}^T \\mathbf{x}_i + b) \\le 1$—meaning it lies directly on the margin boundary or violates it. All points strictly outside the margin ($> 1$) could be erased from the dataset without altering the fitted hyperplane in the slightest.'
        },
        {
          q: 'How does Linear SVM differ fundamentally from Logistic Regression?',
          a: 'Logistic Regression uses exponential log-loss where every point exerts some gravitational pull on the boundary. SVM uses piecewise linear hinge loss where points outside the street have zero gradient, making SVM robust against distant outliers.'
        },
        {
          q: 'What does the Query Probe show for Linear SVM?',
          a: 'In Test Query mode, the probe computes raw functional margin $z = \\mathbf{w}^T \\mathbf{x} + b$ and normalized geometric distance $d = \\frac{z}{\\|\\mathbf{w}\\|}$, reporting whether the test query sits inside the margin street or outside.'
        },
        {
          q: 'Why does Linear SVM perform exceptionally well in high dimensions?',
          a: 'According to statistical learning theory, SVM generalization bounds depend on margin width $\\frac{2}{\\|\\mathbf{w}\\|}$ rather than raw feature dimension $D$, preventing overfitting even when $D > N$ (such as in genomics or text classification).'
        }
      ],
      related: [
        {
          id: 'logistic_reg',
          name: 'Logistic Regression',
          badge: 'Probabilistic Classification',
          reason: 'Smooths the boundary using cross-entropy and outputs calibrated probabilities rather than hard margin distances.'
        },
        {
          id: 'neural_net',
          name: 'Neural Network (MLP)',
          badge: 'Nonlinear Classification',
          reason: 'Bypasses linear separability restrictions by learning hidden feature representations to separate curved datasets.'
        },
        {
          id: 'naive_bayes',
          name: 'Gaussian Naive Bayes',
          badge: 'Generative Classification',
          reason: 'Models class density ellipsoids with Bayes theorem rather than hunting for maximum geometric margin boundaries.'
        }
      ]
    },
    knn: {
      id: 'knn',
      title: 'K-Nearest Neighbors (KNN)',
      category: 'Instance-Based Classification',
      difficulty: 'Beginner',
      summary: 'K-Nearest Neighbors is a non-parametric, lazy learning algorithm that memorizes the training data. Given a query point, it computes distances across all stored samples, identifies the K nearest neighbors, and assigns the class label that commands the majority vote.',
      prerequisites: [
        'Cartesian Distance Formulas (Euclidean & Manhattan)',
        'Majority Voting & Plurality Rules',
        'Voronoi Tessellations'
      ],
      math: {
        intro: 'Unlike parametric models which learn fixed weight coefficients during training, KNN stores data points verbatim and defers all mathematical computation to inference time.',
        equations: [
          {
            name: 'Euclidean Distance (L2 Metric)',
            latex: 'd_2(\\mathbf{p}, \\mathbf{q}) = \\sqrt{(p_1 - q_1)^2 + (p_2 - q_2)^2} = \\|\\mathbf{p} - \\mathbf{q}\\|_2',
            description: 'Computes straight-line Euclidean geometric distance between two points in the feature space.',
            canvasConnection: 'Produces smooth, circular boundary contours around point clusters.'
          },
          {
            name: 'Manhattan Distance (L1 Metric)',
            latex: 'd_1(\\mathbf{p}, \\mathbf{q}) = |p_1 - q_1| + |p_2 - q_2| = \\|\\mathbf{p} - \\mathbf{q}\\|_1',
            description: 'Computes grid-aligned distance following horizontal and vertical axes (taxicab metric).',
            canvasConnection: 'Produces sharp, 45-degree diamond-shaped boundary contours when selected in the Distance Formula dropdown.'
          },
          {
            name: 'Majority Vote Decision Rule',
            latex: '\\hat{y} = \\operatorname{arg\\,max}_{c} \\sum_{i \\in \\mathcal{N}_K(\\mathbf{x})} \\mathbb{I}(y_i = c)',
            description: 'Counts class memberships among the $K$ closest neighbors $\\mathcal{N}_K(\\mathbf{x})$ and predicts the mode class.',
            canvasConnection: 'When using Test Query mode, dotted lines point to the $K$ chosen neighbors, and the probe banner counts vote tallies.'
          },
          {
            name: 'Effective Model Degrees of Freedom',
            latex: '\\text{Degrees of Freedom} \\approx \\frac{N}{K}',
            description: 'At $K=1$, the model has $N$ degrees of freedom (high variance/overfitting). As $K \\to N$, degrees of freedom drop to 1 (high bias/oversmoothing).',
            canvasConnection: 'Slide K from 1 to 15 on canvas to witness jagged isolated pockets dissolve into broad regional zones.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Distance & Majority Vote Walkthrough)',
          description: 'Step-by-step calculation of Euclidean distances, sorting, and plurality voting for query point $Q = (2, 2)$ with $K = 3$ over a 5-point dataset.',
          points: [
            { text: 'P_1 = (1, 1) [Class A]' },
            { text: 'P_2 = (2, 1) [Class A]' },
            { text: 'P_3 = (1, 3) [Class B]' },
            { text: 'P_4 = (4, 4) [Class B]' },
            { text: 'P_5 = (5, 4) [Class B]' }
          ],
          steps: [
            {
              step: 'Step 1: Compute Euclidean Distances to All Stored Points',
              heading: 'Calculate straight-line distance d(Q, P_i) from query Q(2, 2)',
              latex: '\\begin{aligned} d(Q, P_1) &= \\sqrt{(1 - 2)^2 + (1 - 2)^2} = \\sqrt{(-1)^2 + (-1)^2} = \\sqrt{2} \\approx 1.414 \\quad [\\text{Class A}] \\\\ d(Q, P_2) &= \\sqrt{(2 - 2)^2 + (1 - 2)^2} = \\sqrt{0^2 + (-1)^2} = \\sqrt{1} = 1.000 \\quad [\\text{Class A}] \\\\ d(Q, P_3) &= \\sqrt{(1 - 2)^2 + (3 - 2)^2} = \\sqrt{(-1)^2 + 1^2} = \\sqrt{2} \\approx 1.414 \\quad [\\text{Class B}] \\\\ d(Q, P_4) &= \\sqrt{(4 - 2)^2 + (4 - 2)^2} = \\sqrt{2^2 + 2^2} = \\sqrt{8} \\approx 2.828 \\quad [\\text{Class B}] \\\\ d(Q, P_5) &= \\sqrt{(5 - 2)^2 + (4 - 2)^2} = \\sqrt{3^2 + 2^2} = \\sqrt{13} \\approx 3.606 \\quad [\\text{Class B}] \\end{aligned}'
            },
            {
              step: 'Step 2: Sort Distances in Ascending Order',
              heading: 'Rank nearest neighbors by proximity',
              latex: '\\begin{aligned} 1.\\; & P_2: \\quad d = 1.000 \\quad [\\text{Class A}] \\\\ 2.\\; & P_1: \\quad d \\approx 1.414 \\quad [\\text{Class A}] \\\\ 3.\\; & P_3: \\quad d \\approx 1.414 \\quad [\\text{Class B}] \\\\ 4.\\; & P_4: \\quad d \\approx 2.828 \\quad [\\text{Class B}] \\\\ 5.\\; & P_5: \\quad d \\approx 3.606 \\quad [\\text{Class B}] \\end{aligned}'
            },
            {
              step: 'Step 3: Extract Top K=3 Neighbors and Cast Plurality Vote',
              heading: 'Determine winning class by majority vote',
              latex: '\\begin{aligned} \\mathcal{N}_3(Q) &= \\{P_2, P_1, P_3\\} \\\\ \\text{Votes for Class A} &= \\mathbb{I}(y_2 = A) + \\mathbb{I}(y_1 = A) = 1 + 1 = 2 \\\\ \\text{Votes for Class B} &= \\mathbb{I}(y_3 = B) = 1 \\\\ \\hat{y}(Q) &= \\mathbf{\\text{Class A}} \\quad \\left(\\text{Confidence: } \\frac{2}{3} \\approx 66.7\\%\\right) \\end{aligned}'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Overfitting Islands (K=1 vs K=15)',
          tag: 'Variance vs Bias',
          setup: 'On "3 Cluster Blobs", click once to place an isolated Class 1 point directly inside the Class 0 cluster. Set K=1, then raise K to 11.',
          whatBreaks: 'At K=1, a jagged circular "island" of Class 1 territory forms around the single noise point. At K=11, the outlier is outvoted and the island disappears.',
          whyItBreaks: 'At $K=1$, the boundary forms a Voronoi diagram where training error is 0% but variance is maximal. Raising $K$ acts as a spatial low-pass filter, forcing consensus among neighbors and dampening local noise.'
        },
        {
          title: 'Metric Geometry Distortion (Euclidean vs Manhattan)',
          tag: 'Norm Invariance',
          setup: 'Select "Two Moons" and switch Distance Formula between "Euclidean" and "Manhattan (Grid)".',
          whatBreaks: 'The decision boundary shifts from rounded, organic curves into stair-stepped, diamond-facet polygonal ridges.',
          whyItBreaks: 'The unit ball in $L_1$ space is a rotated square ($|x_1| + |x_2| \\le r$). Equidistant boundaries in Manhattan space adhere to diamond coordinates rather than circular Euclidean level curves.'
        }
      ],
      code: {
        filename: 'k_nearest_neighbors.py',
        snippet: `import numpy as np
from collections import Counter
from sklearn.neighbors import KNeighborsClassifier

# 1. Pure NumPy Vectorized KNN Classifier
class PureKNN:
    def __init__(self, k: int = 5, metric: str = 'euclidean'):
        self.k = k
        self.metric = metric
        self.X_train = None
        self.y_train = None

    def fit(self, X: np.ndarray, y: np.ndarray):
        # Lazy training: simply stores references to points
        self.X_train = np.asarray(X)
        self.y_train = np.asarray(y)
        return self

    def predict(self, X_query: np.ndarray) -> np.ndarray:
        preds = []
        for q in X_query:
            if self.metric == 'euclidean':
                dists = np.sqrt(np.sum((self.X_train - q) ** 2, axis=1))
            else: # manhattan
                dists = np.sum(np.abs(self.X_train - q), axis=1)
                
            # Get indices of K smallest distances
            k_indices = np.argsort(dists)[:self.k]
            k_labels = self.y_train[k_indices]
            
            # Majority vote
            most_common = Counter(k_labels).most_common(1)[0][0]
            preds.append(most_common)
        return np.array(preds)

# 2. Verification against Scikit-Learn
if __name__ == "__main__":
    X = np.array([[-2.0, 2.0], [-1.8, 1.9], [2.0, -2.0], [1.9, -1.8]])
    y = np.array([0, 0, 1, 1])
    
    knn = PureKNN(k=3).fit(X, y)
    print("NumPy KNN query (0, 0):", knn.predict([[0.0, 0.0]])[0])
    
    sk_knn = KNeighborsClassifier(n_neighbors=3).fit(X, y)
    print("Scikit KNN query (0, 0):", sk_knn.predict([[0.0, 0.0]])[0])`
      },
      complexity: [
        {
          stage: 'Training Stage',
          time: '$\\mathcal{O}(1)$',
          space: '$\\mathcal{O}(N \\cdot D)$',
          notes: 'Lazy learner: zero pre-computation; simply stores all $N$ data points in memory.'
        },
        {
          stage: 'Prediction (Brute-Force Search)',
          time: '$\\mathcal{O}(N D + N \\log K)$',
          space: '$\\mathcal{O}(K)$',
          notes: 'Must compute pairwise distance to all $N$ points and partition the top $K$.'
        },
        {
          stage: 'Prediction (KD-Tree / Ball-Tree)',
          time: '$\\mathcal{O}(D \\log N)$',
          space: '$\\mathcal{O}(N D)$',
          notes: 'Space partitioning accelerates queries in low dimensions ($D < 20$).'
        }
      ],
      faq: [
        {
          q: 'Why is KNN called a "lazy" algorithm?',
          a: 'KNN performs no parameter optimization or abstraction during training. It merely memorizes the raw training points. All computational effort—calculating distances, sorting, and voting—is deferred until a prediction is requested.'
        },
        {
          q: 'Why should K typically be an odd number?',
          a: 'For binary classification, choosing an odd $K$ mathematically prevents ties during majority voting. When ties occur in multi-class setups, the Studio breaks them deterministically by comparing the smallest individual neighbor distance.'
        },
        {
          q: 'What is the "Curse of Dimensionality" in KNN?',
          a: 'As the number of dimensions $D$ increases, the volume of the feature space expands exponentially. In 50+ dimensions, all pairs of points become roughly equidistant from one another, rendering Euclidean proximity meaningless.'
        },
        {
          q: 'Why is feature normalization critical before running KNN?',
          a: 'Because distance metrics compute absolute differences $(p_j - q_j)^2$, an unscaled feature with a large range (e.g., Annual Income: $[20000, 200000]$) would completely dominate a feature with a small range (e.g., Age: $[18, 65]$).'
        }
      ],
      related: [
        {
          id: 'kmeans',
          name: 'K-Means Clustering',
          badge: 'Unsupervised Clustering',
          reason: 'Uses the exact same Euclidean distance formulas, but clusters unlabeled data by alternating centroid calculations rather than supervised voting.'
        },
        {
          id: 'decision_tree',
          name: 'Decision Tree (CART)',
          badge: 'Tree Partitioning',
          reason: 'Partitions space using axis-aligned orthogonal cuts rather than computing distance metrics to all points.'
        },
        {
          id: 'naive_bayes',
          name: 'Gaussian Naive Bayes',
          badge: 'Probabilistic Classification',
          reason: 'Replaces raw point-by-point distance checks with smooth continuous Gaussian bell curves around each class.'
        }
      ]
    },
    naive_bayes: {
      id: 'naive_bayes',
      title: 'Gaussian Naive Bayes',
      category: 'Generative Probabilistic Classification',
      difficulty: 'Intermediate',
      summary: 'Gaussian Naive Bayes is a generative classifier rooted in Bayes Theorem. It operates on the "naive" conditional independence assumption that features are uncorrelated given the class label, modeling each feature as an independent 1D Gaussian distribution.',
      prerequisites: [
        'Bayes Theorem & Posterior Probability',
        'Gaussian (Normal) Distribution ($\\mu, \\sigma^2$)',
        'Class Conditional Independence'
      ],
      math: {
        intro: 'While discriminative models learn the boundary $P(y|\\mathbf{x})$ directly, Naive Bayes models the data generator $P(\\mathbf{x}|y)$ for each class and inverts it using Bayes Theorem.',
        equations: [
          {
            name: 'Bayes Theorem for Classification',
            latex: 'P(y=c|\\mathbf{x}) = \\frac{P(y=c) P(\\mathbf{x}|y=c)}{P(\\mathbf{x})} = \\frac{P(y=c) \\prod_{j=1}^D P(x_j|y=c)}{\\sum_k P(y=k) P(\\mathbf{x}|y=k)}',
            description: 'Computes posterior class probability by combining prior class belief $P(y=c)$ with the product of independent feature likelihoods.',
            canvasConnection: 'In Test Query mode, the probe banner reports calculated posterior probabilities for every class.'
          },
          {
            name: 'Gaussian Feature Likelihood',
            latex: 'P(x_j|y=c) = \\frac{1}{\\sqrt{2\\pi \\sigma_{cj}^2}} \\exp\\left(-\\frac{(x_j - \\mu_{cj})^2}{2\\sigma_{cj}^2}\\right)',
            description: 'Models feature $x_j$ in class $c$ as a normal distribution parameterized by sample mean $\\mu_{cj}$ and variance $\\sigma_{cj}^2$.',
            canvasConnection: 'The dashed concentric ellipses show the 1- $\\sigma$ and 2- $\\sigma$ probability density clouds for each class.'
          },
          {
            name: 'Quadratic Log-Posterior Decision Function',
            latex: 'g_c(\\mathbf{x}) = \\ln P(y=c) - \\frac{1}{2} \\sum_{j=1}^D \\ln(2\\pi \\sigma_{cj}^2) - \\frac{1}{2} \\sum_{j=1}^D \\frac{(x_j - \\mu_{cj})^2}{\\sigma_{cj}^2}',
            description: 'Taking the logarithm prevents numerical underflow. Points are assigned to whichever class maximizes $g_c(\\mathbf{x})$.',
            canvasConnection: 'The decision boundary between classes forms parabolic, hyperbolic, or elliptic curves.'
          },
          {
            name: 'Variance Smoothing (Epsilon Stabilizer)',
            latex: '\\sigma_{cj}^2 \\leftarrow \\sigma_{cj}^2 + \\epsilon, \\quad \\epsilon = 10^{-6} \\cdot \\max(\\sigma^2)',
            description: 'Adds a small epsilon to computed variances to prevent division-by-zero errors when data points in a class have zero spread.',
            canvasConnection: 'Ensures the model remains stable even if you place multiple points on top of each other.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Gaussian Likelihood & Bayes Walkthrough)',
          description: 'Step-by-step calculation of class priors, Gaussian means/variances, conditional likelihoods, and posterior probability for query point $x_{\\text{new}} = 3.5$ over a 1D 6-point dataset.',
          points: [
            { text: 'Class 0: x ∈ {1, 2, 3}' },
            { text: 'Class 1: x ∈ {5, 6, 7}' },
            { text: 'Query: x_{new} = 3.5' }
          ],
          steps: [
            {
              step: 'Step 1: Compute Class Priors',
              heading: 'Calculate prior probabilities P(y = c)',
              latex: 'P(y = 0) = \\frac{3}{6} = 0.5, \\quad P(y = 1) = \\frac{3}{6} = 0.5'
            },
            {
              step: 'Step 2: Compute Class Means ($\\mu_c$) and Variances ($\\sigma_c^2$)',
              heading: 'Fit 1D normal distributions to each class',
              latex: '\\begin{aligned} \\mu_0 &= \\frac{1 + 2 + 3}{3} = 2.0, \\quad \\sigma_0^2 = \\frac{(1-2)^2 + (2-2)^2 + (3-2)^2}{3} = \\frac{1 + 0 + 1}{3} = \\frac{2}{3} \\approx 0.667 \\\\ \\mu_1 &= \\frac{5 + 6 + 7}{3} = 6.0, \\quad \\sigma_1^2 = \\frac{(5-6)^2 + (6-6)^2 + (7-6)^2}{3} = \\frac{1 + 0 + 1}{3} = \\frac{2}{3} \\approx 0.667 \\end{aligned}'
            },
            {
              step: 'Step 3: Evaluate Gaussian Likelihoods at x_{new} = 3.5',
              heading: 'Calculate continuous Gaussian likelihood density values',
              latex: '\\begin{aligned} P(3.5 \\mid y=0) &= \\frac{1}{\\sqrt{2\\pi(0.667)}} \\exp\\left(-\\frac{(3.5 - 2.0)^2}{2(0.667)}\\right) = \\frac{1}{\\sqrt{4.189}} \\exp\\left(-\\frac{2.25}{1.333}\\right) = 0.489 \\cdot e^{-1.688} \\approx 0.0904 \\\\ P(3.5 \\mid y=1) &= \\frac{1}{\\sqrt{2\\pi(0.667)}} \\exp\\left(-\\frac{(3.5 - 6.0)^2}{2(0.667)}\\right) = \\frac{1}{\\sqrt{4.189}} \\exp\\left(-\\frac{6.25}{1.333}\\right) = 0.489 \\cdot e^{-4.688} \\approx 0.0045 \\end{aligned}'
            },
            {
              step: 'Step 4: Compute Normalized Posterior Probabilities & Decision',
              heading: 'Apply Bayes Theorem and classify by argmax',
              latex: '\\begin{aligned} P(y=0 \\mid x=3.5) &\\propto P(y=0) P(3.5 \\mid y=0) = 0.5 \\times 0.0904 = 0.0452 \\\\ P(y=1 \\mid x=3.5) &\\propto P(y=1) P(3.5 \\mid y=1) = 0.5 \\times 0.0045 = 0.00225 \\\\ P(y=0 \\mid x=3.5) &= \\frac{0.0452}{0.0452 + 0.00225} = \\frac{0.0452}{0.04745} \\approx \\mathbf{95.3\\%} \\\\ \\hat{y}(3.5) &= \\mathbf{\\text{Class 0}} \\end{aligned}'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Correlated Features Breakdown (The "Naive" Fallacy)',
          tag: 'Independence Violation',
          setup: 'Switch Dataset Preset to "Correlated Ellipse" or plot two diagonally elongated oval clusters.',
          whatBreaks: 'The fitted dashed ellipses remain strictly horizontal/vertical (axis-aligned) and cannot tilt diagonally to match the true data correlation.',
          whyItBreaks: 'The conditional independence assumption asserts $\\text{Cov}(x_1, x_2 | y) = 0$. The covariance matrix is forced to be purely diagonal $(\\begin{bmatrix} \\sigma_x^2 & 0 \\\\ 0 & \\sigma_y^2 \\end{bmatrix})$. Because it cannot represent off-diagonal cross-covariance, it cannot rotate its distribution to match diagonal trends.'
        },
        {
          title: 'Zero-Variance Density Collapse',
          tag: 'Singularity Prevention',
          setup: 'Erase points until Class 1 contains only two points that share the exact same X coordinate.',
          whatBreaks: 'Without variance smoothing, $\\sigma_{1x}^2 = 0$, causing probability density $\\frac{1}{\\sqrt{2\\pi \\sigma^2}} \\to \\infty$ and crashing computations.',
          whyItBreaks: 'Zero variance collapses a continuous Gaussian into an infinitely dense Dirac delta spike. Studio adds a variance smoothing factor $\\epsilon = 10^{-6}$ to keep denominators positive and finite.'
        }
      ],
      code: {
        filename: 'gaussian_naive_bayes.py',
        snippet: `import numpy as np
from sklearn.naive_bayes import GaussianNB

# 1. Pure NumPy Vectorized Gaussian Naive Bayes
class PureGaussianNB:
    def __init__(self, eps: float = 1e-9):
        self.eps = eps
        self.classes = None
        self.priors = {}
        self.means = {}
        self.vars = {}

    def fit(self, X: np.ndarray, y: np.ndarray):
        self.classes = np.unique(y)
        N = len(y)
        
        for c in self.classes:
            X_c = X[y == c]
            self.priors[c] = len(X_c) / N
            self.means[c] = np.mean(X_c, axis=0)
            self.vars[c] = np.var(X_c, axis=0) + self.eps
        return self

    def predict(self, X: np.ndarray) -> np.ndarray:
        preds = []
        for x in X:
            posteriors = []
            for c in self.classes:
                prior = np.log(self.priors[c])
                # Log likelihood of Gaussian
                log_lik = -0.5 * np.sum(np.log(2.0 * np.pi * self.vars[c])) \\
                          -0.5 * np.sum(((x - self.means[c]) ** 2) / self.vars[c])
                posteriors.append(prior + log_lik)
            preds.append(self.classes[np.argmax(posteriors)])
        return np.array(preds)

# 2. Verification against Scikit-Learn
if __name__ == "__main__":
    X = np.array([[-2.0, 2.0], [-1.5, 1.8], [2.0, -2.0], [1.8, -1.5]])
    y = np.array([0, 0, 1, 1])
    
    gnb = PureGaussianNB().fit(X, y)
    print("NumPy GNB Prediction:", gnb.predict([[-1.9, 1.9]])[0])
    
    sk_gnb = GaussianNB().fit(X, y)
    print("Scikit GNB Prediction:", sk_gnb.predict([[-1.9, 1.9]])[0])`
      },
      complexity: [
        {
          stage: 'Training Stage',
          time: '$\\mathcal{O}(N \\cdot D)$',
          space: '$\\mathcal{O}(C \\cdot D)$',
          notes: 'Single pass to compute class mean $\\mu_{cj}$, variance $\\sigma_{cj}^2$, and class priors.'
        },
        {
          stage: 'Prediction (Inference)',
          time: '$\\mathcal{O}(C \\cdot D)$',
          space: '$\\mathcal{O}(C)$',
          notes: 'Evaluates Gaussian log-densities for all $C$ candidate classes in dimension $D$.'
        }
      ],
      faq: [
        {
          q: 'Why is Naive Bayes called "naive"?',
          a: 'It naively assumes every input feature is conditionally independent of every other feature given the class label. In reality, features are almost always correlated (e.g., height and weight, or words like "machine" and "learning").'
        },
        {
          q: 'If the independence assumption is false, why does Naive Bayes work so well?',
          a: 'Classification requires finding the maximum posterior class (the argmax), not exact probability calibration. Even if independence violations distort individual probability percentages, the true class often still scores highest.'
        },
        {
          q: 'What do the dashed ellipses on the canvas represent?',
          a: 'The ellipses visualize the Gaussian probability density contours for each class. The inner ellipse marks 1 standard deviation ($1\\sigma$, enclosing ~39.3% of 2D density) and the outer marks 2 standard deviations ($2\\sigma$, enclosing ~86.5%).'
        },
        {
          q: 'Can Gaussian Naive Bayes create non-linear decision boundaries?',
          a: 'Yes! Because each class has its own independent variances $\\sigma_{cj}^2$, the log-posterior includes quadratic terms $\\frac{x^2}{\\sigma^2}$. When variances differ across classes, the decision boundary curves into parabolic, hyperbolic, or elliptical shapes.'
        }
      ],
      related: [
        {
          id: 'logistic_reg',
          name: 'Logistic Regression',
          badge: 'Discriminative Classification',
          reason: 'The discriminative counterpart to Gaussian Naive Bayes; does not assume feature independence.'
        },
        {
          id: 'knn',
          name: 'K-Nearest Neighbors',
          badge: 'Instance-Based Classification',
          reason: 'Classifies using local voting over actual nearby data points rather than assuming parametric Gaussian distributions.'
        },
        {
          id: 'kmeans',
          name: 'K-Means Clustering',
          badge: 'Unsupervised Clustering',
          reason: 'Computes spherical cluster centroids with Euclidean distance, resembling Gaussian NB with equal variances.'
        }
      ]
    },
    decision_tree: {
      id: 'decision_tree',
      title: 'Decision Tree (CART)',
      category: 'Tree-Based Supervised Learning',
      difficulty: 'Beginner',
      summary: 'Classification and Regression Trees (CART) recursively partition the 2D plane using a sequence of axis-aligned orthogonal cuts ($x_1 \\le t$ or $x_2 \\le t$). At every node, it greedily evaluates all possible cut locations and chooses the threshold that maximizes child node purity as quantified by Gini Impurity.',
      prerequisites: [
        'Gini Impurity & Entropy',
        'Binary Trees (Root, Nodes, Leaves)',
        'Greedy Recursive Partitioning',
        'Overfitting & Depth Regularization'
      ],
      math: {
        intro: 'A Decision Tree turns complex classification boundaries into an interpretable chain of nested if-else rules. It evaluates candidate cuts across both axes to minimize class mixture.',
        equations: [
          {
            name: 'Gini Impurity Formula',
            latex: 'G(S) = 1 - \\sum_{c=0}^{C-1} p_c^2, \\quad p_c = \\frac{N_c}{|S|}',
            description: 'Quantifies the probability of mislabeling a randomly selected sample if labeled according to the empirical class distribution $p_c$. A node containing only one class has $G(S) = 0$ (perfect purity).',
            canvasConnection: 'Each rectangular bounding box on canvas seeks to encompass points of a single uniform color.'
          },
          {
            name: 'Information Gain (Impurity Drop)',
            latex: '\\Delta G(S, j, t) = G(S) - \\left( \\frac{|S_L|}{|S|} G(S_L) + \\frac{|S_R|}{|S|} G(S_R) \\right)',
            description: 'Calculates the reduction in impurity when splitting feature $x_j$ at threshold $t$, dividing parent node $S$ into left child $S_L$ and right child $S_R$.',
            canvasConnection: 'Determines the exact coordinate location of each horizontal or vertical partition line on canvas.'
          },
          {
            name: 'Optimal Greedy Split Rule',
            latex: '(j^*, t^*) = \\operatorname{arg\\,max}_{j \\in \\{1, \\dots, D\\}, \\; t \\in \\text{Cuts}} \\Delta G(S, j, t)',
            description: 'Scans all midpoint intervals between adjacent sorted point coordinates to select the single split yielding maximum impurity reduction.',
            canvasConnection: 'In the Model Internals panel, click through the tree nodes to inspect the chosen axis ($x$ or $y$) and split threshold $t$.'
          },
          {
            name: 'Stopping Criteria & Pruning Bounds',
            latex: '\\text{Stop if } \\operatorname{depth} \\ge d_{\\max}, \\quad |S| < N_{\\min}, \\quad \\text{or } G(S) = 0',
            description: 'Halts recursive splitting when reaching the maximum allowed tree depth or when a node falls below the minimum required sample count.',
            canvasConnection: 'Directly governed by the "Tree Depth Limit" and "Min Points to Split" sliders in the controls panel.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Gini Impurity & Split Gain Walkthrough)',
          description: 'Step-by-step calculation of parent Gini impurity, child partition impurities, and impurity gain for candidate split $x \\le 2.5$ over a 5-point dataset.',
          points: [
            { text: '(x=1, A)' },
            { text: '(x=2, A)' },
            { text: '(x=3, B)' },
            { text: '(x=4, B)' },
            { text: '(x=5, B)' }
          ],
          steps: [
            {
              step: 'Step 1: Compute Parent Node Gini Impurity (2 Class A, 3 Class B)',
              heading: 'Evaluate baseline class mixture of unsplit sample (N = 5)',
              latex: 'G_{\\text{parent}} = 1 - \\left(\\frac{2}{5}\\right)^2 - \\left(\\frac{3}{5}\\right)^2 = 1 - 0.16 - 0.36 = 0.480'
            },
            {
              step: 'Step 2: Partition at Threshold x ≤ 2.5 & Compute Child Impurities',
              heading: 'Evaluate purity of left and right child subsets',
              latex: '\\begin{aligned} \\text{Left subset } S_L \\; (x \\le 2.5): & \\quad \\{x=1, 2\\} \\implies 2A, \\; 0B \\\\ G(S_L) &= 1 - \\left(\\frac{2}{2}\\right)^2 - \\left(\\frac{0}{2}\\right)^2 = 1 - 1.0 = 0.000 \\quad (\\text{Pure}) \\\\ \\text{Right subset } S_R \\; (x > 2.5): & \\quad \\{x=3, 4, 5\\} \\implies 0A, \\; 3B \\\\ G(S_R) &= 1 - \\left(\\frac{0}{3}\\right)^2 - \\left(\\frac{3}{3}\\right)^2 = 1 - 1.0 = 0.000 \\quad (\\text{Pure}) \\end{aligned}'
            },
            {
              step: 'Step 3: Compute Weighted Child Gini & Information Gain (ΔG)',
              heading: 'Calculate total reduction in impurity achieved by split',
              latex: '\\begin{aligned} G_{\\text{split}} &= \\frac{|S_L|}{|S|} G(S_L) + \\frac{|S_R|}{|S|} G(S_R) = \\frac{2}{5}(0.000) + \\frac{3}{5}(0.000) = 0.000 \\\\ \\Delta G &= G_{\\text{parent}} - G_{\\text{split}} = 0.480 - 0.000 = \\mathbf{0.480} \\end{aligned}'
            },
            {
              step: 'Step 4: Conclude Optimal Split Rule',
              heading: 'Maximum possible impurity gain isolates classes into pure leaf nodes',
              latex: '\\text{Optimal Cut: Split on } x \\le 2.5 \\implies \\text{Left: Predict A (100\\%), Right: Predict B (100\\%)}'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Unbounded Depth Overfitting (Max Depth 1 vs 4)',
          tag: 'Capacity Control',
          setup: 'Select "XOR Quadrants", slide Tree Depth Limit to 1 (decision stump), then raise it to 4.',
          whatBreaks: 'At Depth 1, the model makes a single vertical slice and stalls at 50% accuracy. At Depth 4, it slices the plane into tiny, intricate rectangular boxes isolating individual outlier points.',
          whyItBreaks: 'A depth-1 tree can only produce two half-spaces, mathematically unable to resolve alternating XOR quadrants. At unconstrained depth, CART splits repeatedly until every single sample is isolated, trading high bias for extreme variance.'
        },
        {
          title: 'Axis-Aligned Staircasing on Diagonal Data',
          tag: 'Orthogonal Limitation',
          setup: 'Switch Dataset Preset to "Linearly Separable (2 Classes)" or "Correlated Ellipse" where points separate along a 45-degree diagonal.',
          whatBreaks: 'Instead of drawing a smooth diagonal boundary line, the tree produces a jagged, jagged staircase of alternating horizontal and vertical wall segments.',
          whyItBreaks: 'Standard CART decision trees evaluate single features independently ($x_1 \\le t$ or $x_2 \\le t$). Because each cut is strictly parallel to a coordinate axis, approximating a diagonal boundary requires an infinite series of tiny step cuts.'
        }
      ],
      code: {
        filename: 'decision_tree_cart.py',
        snippet: `import numpy as np
from sklearn.tree import DecisionTreeClassifier

# 1. Recursive CART Decision Tree (Pure NumPy)
class TreeNode:
    def __init__(self, depth=0):
        self.depth = depth
        self.feature = None
        self.threshold = None
        self.left = None
        self.right = None
        self.prediction = None

def gini_impurity(y: np.ndarray) -> float:
    if len(y) == 0:
        return 0.0
    _, counts = np.unique(y, return_counts=True)
    probs = counts / len(y)
    return 1.0 - np.sum(probs ** 2)

def fit_tree(X: np.ndarray, y: np.ndarray, max_depth: int = 3, min_samples: int = 2, depth: int = 0) -> TreeNode:
    node = TreeNode(depth=depth)
    classes, counts = np.unique(y, return_counts=True)
    node.prediction = classes[np.argmax(counts)]
    
    if depth >= max_depth or len(y) < min_samples or len(classes) == 1:
        return node
        
    best_gain = 0.0
    best_feat, best_thresh = None, None
    current_gini = gini_impurity(y)
    N, D = X.shape
    
    for j in range(D):
        sorted_vals = np.unique(X[:, j])
        thresholds = (sorted_vals[:-1] + sorted_vals[1:]) / 2.0
        for t in thresholds:
            left_mask = X[:, j] <= t
            right_mask = ~left_mask
            if np.sum(left_mask) == 0 or np.sum(right_mask) == 0:
                continue
            g_l = gini_impurity(y[left_mask])
            g_r = gini_impurity(y[right_mask])
            gain = current_gini - (np.sum(left_mask)/N * g_l + np.sum(right_mask)/N * g_r)
            if gain > best_gain:
                best_gain = gain
                best_feat, best_thresh = j, t
                
    if best_gain > 0:
        node.feature = best_feat
        node.threshold = best_thresh
        mask = X[:, best_feat] <= best_thresh
        node.left = fit_tree(X[mask], y[mask], max_depth, min_samples, depth + 1)
        node.right = fit_tree(X[~mask], y[~mask], max_depth, min_samples, depth + 1)
    return node

# 2. Scikit-Learn Verification
if __name__ == "__main__":
    X = np.array([[-2.0, 2.0], [2.0, -2.0], [2.0, 2.0], [-2.0, -2.0]])
    y = np.array([0, 0, 1, 1])
    
    tree = fit_tree(X, y, max_depth=2)
    print(f"NumPy Root Split: Feature {tree.feature} at threshold {tree.threshold:.2f}")
    
    sk_tree = DecisionTreeClassifier(max_depth=2, criterion='gini').fit(X, y)
    print(f"Scikit Root Split: Feature {sk_tree.tree_.feature[0]} at threshold {sk_tree.tree_.threshold[0]:.2f}")`
      },
      complexity: [
        {
          stage: 'Training Stage',
          time: '$\\mathcal{O}(D \\cdot N \\log N \\cdot d_{\\max})$',
          space: '$\\mathcal{O}(2^{d_{\\max}})$',
          notes: 'Sorting $N$ points along $D$ features takes $N \\log N$ at each of the $d_{\\max}$ tree levels.'
        },
        {
          stage: 'Prediction (Inference)',
          time: '$\\mathcal{O}(d_{\\max})$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Traversing the binary decision tree from root to leaf takes time bounded by maximum depth.'
        }
      ],
      faq: [
        {
          q: 'What is the practical difference between Gini Impurity and Shannon Entropy?',
          a: 'Gini Impurity evaluates $1 - \\sum p_c^2$, whereas Shannon Entropy evaluates $-\\sum p_c \\log_2 p_c$. In practice, they produce identical trees in over 98% of cases. Gini is the industry default because avoiding logarithmic calculations makes training measurably faster.'
        },
        {
          q: 'Why are Decision Tree boundaries strictly horizontal and vertical?',
          a: 'Standard decision trees are univariate: each decision split evaluates a single isolated feature coordinate ($x \\le t$ or $y \\le t$). This creates axis-aligned orthogonal boundaries that slice the feature plane into rectangular cells.'
        },
        {
          q: 'Why is CART described as a "greedy" algorithm?',
          a: 'At each node, CART picks the split that maximizes immediate impurity drop without looking ahead to future depths. A locally optimal split chosen at the root may prevent a globally optimal partitioning later.'
        },
        {
          q: 'What does the Model Internals panel display for Decision Tree?',
          a: 'The Model Internals card below the canvas renders the complete tree topology as an SVG graph, showing feature test conditions, sample counts, and class distributions at every branch and leaf.'
        }
      ],
      related: [
        {
          id: 'random_forest',
          name: 'Random Forest',
          badge: 'Ensemble Bagging',
          reason: 'Averages many decorrelated decision trees to smooth out the jagged axis-aligned staircase boundaries and dramatically reduce variance.'
        },
        {
          id: 'gradient_boosting',
          name: 'Gradient Boosting',
          badge: 'Sequential Boosting',
          reason: 'Builds shallow decision stumps sequentially where each tree fits the negative gradient residuals of the previous stages.'
        },
        {
          id: 'knn',
          name: 'K-Nearest Neighbors',
          badge: 'Distance-Based Model',
          reason: 'Forms organic, distance-based classification territories rather than rectangular axis-aligned partition boxes.'
        }
      ]
    },
    random_forest: {
      id: 'random_forest',
      title: 'Random Forest',
      category: 'Ensemble Learning (Bagging)',
      difficulty: 'Intermediate',
      summary: 'Random Forest is an ensemble learning method that constructs a collection of decorrelated decision trees during training. By combining bootstrap aggregating (bagging) with random feature subsampling, it averages individual tree votes to achieve substantially lower variance and higher generalization than any single tree.',
      prerequisites: [
        'Decision Trees (CART)',
        'Bootstrap Sampling (Bagging)',
        'Variance Reduction & Law of Large Numbers',
        'Out-of-Bag (OOB) Generalization'
      ],
      math: {
        intro: 'A single decision tree is notorious for high variance and sensitive overfitting. Random Forest solves this by generating $B$ randomized trees and letting them vote.',
        equations: [
          {
            name: 'Bootstrap Aggregating (Bagging)',
            latex: '\\mathcal{D}^{(b)} \\sim \\text{Uniform}(\\mathcal{D}) \\quad \\text{with replacement}, \\quad |\\mathcal{D}^{(b)}| = N',
            description: 'Each of the $B$ trees is fitted on an independently drawn bootstrap sample of $N$ points. On average, each tree sees approximately $1 - e^{-1} \\approx 63.2\\%$ unique training points.',
            canvasConnection: 'In Duel Mode against Decision Tree, observe how the ensemble softens sharp single-tree borders.'
          },
          {
            name: 'Ensemble Plurality Voting',
            latex: '\\hat{y}(\\mathbf{x}) = \\operatorname{arg\\,max}_{c \\in \\{0, \\dots, C-1\\}} \\sum_{b=1}^{B} \\mathbb{I}\\left(\\hat{y}^{(b)}(\\mathbf{x}) = c\\right)',
            description: 'To classify a test coordinate $\\mathbf{x}$, each tree casts a vote. The forest predicts whichever class receives the majority or plurality vote.',
            canvasConnection: 'Background color shading indicates ensemble consensus; border transitions become blended and probabilistic.'
          },
          {
            name: 'Ensemble Variance Reduction Formula',
            latex: '\\operatorname{Var}(\\bar{f}) = \\rho \\sigma^2 + \\frac{1 - \\rho}{B} \\sigma^2',
            description: 'If individual trees have variance $\\sigma^2$ and average pairwise correlation $\\rho$, expanding ensemble size $B$ eliminates the second term $\\frac{1-\\rho}{B}\\sigma^2$, leaving minimum variance $\\rho \\sigma^2$.',
            canvasConnection: 'Increasing "Trees in Forest" from 3 to 9 stabilizes boundary jitter and prevents single-tree overfit.'
          },
          {
            name: 'Out-of-Bag (OOB) Generalization Estimate',
            latex: '\\text{OOB Error} = \\frac{1}{N} \\sum_{i=1}^N \\mathbb{I}\\left(y_i \\neq \\operatorname{arg\\,max}_c \\sum_{b: \\mathbf{x}_i \\notin \\mathcal{D}^{(b)}} \\mathbb{I}(\\hat{y}^{(b)}(\\mathbf{x}_i) = c)\\right)',
            description: 'Samples omitted from a tree\'s bootstrap sample (the out-of-bag $\\approx 36.8\\%$) serve as a built-in cross-validation set without requiring a separate validation split.',
            canvasConnection: 'Reported in the "Ensemble Acc" card in the metrics grid.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Bagging & Majority Voting Walkthrough)',
          description: 'Step-by-step trace showing 3 bootstrap samples drawn with replacement from a 4-point dataset and aggregating individual tree predictions on query point $Q$.',
          points: [
            { text: 'P_1(A)' },
            { text: 'P_2(A)' },
            { text: 'P_3(B)' },
            { text: 'P_4(B)' },
            { text: 'Query: Q' }
          ],
          steps: [
            {
              step: 'Step 1: Bootstrap Sample Generation with Replacement (B = 3 Trees)',
              heading: 'Draw N = 4 samples per tree, leaving ~36.8% Out-of-Bag (OOB)',
              latex: '\\begin{aligned} \\text{Tree 1 Sample } \\mathcal{D}^{(1)}: & \\quad \\{P_1(A), P_1(A), P_3(B), P_4(B)\\} \\quad (\\text{OOB: } P_2) \\\\ \\text{Tree 2 Sample } \\mathcal{D}^{(2)}: & \\quad \\{P_2(A), P_3(B), P_3(B), P_4(B)\\} \\quad (\\text{OOB: } P_1) \\\\ \\text{Tree 3 Sample } \\mathcal{D}^{(3)}: & \\quad \\{P_1(A), P_2(A), P_2(A), P_4(B)\\} \\quad (\\text{OOB: } P_3) \\end{aligned}'
            },
            {
              step: 'Step 2: Collect Individual Tree Predictions on Query Point Q',
              heading: 'Each independent tree classifies test coordinate Q',
              latex: '\\hat{y}^{(1)}(Q) = \\text{Class A}, \\quad \\hat{y}^{(2)}(Q) = \\text{Class B}, \\quad \\hat{y}^{(3)}(Q) = \\text{Class A}'
            },
            {
              step: 'Step 3: Tally Ensemble Plurality Vote & Final Classification',
              heading: 'Consensus voting reduces single-tree variance and stabilizes borders',
              latex: '\\begin{aligned} \\text{Votes for Class A} &= \\mathbb{I}(\\hat{y}^{(1)}=A) + \\mathbb{I}(\\hat{y}^{(3)}=A) = 1 + 1 = 2 \\\\ \\text{Votes for Class B} &= \\mathbb{I}(\\hat{y}^{(2)}=B) = 1 \\\\ \\hat{y}_{\\text{ensemble}}(Q) &= \\operatorname{arg\\,max}_c \\sum_{b=1}^3 \\mathbb{I}(\\hat{y}^{(b)}=c) = \\mathbf{\\text{Class A}} \\quad \\left(\\text{Confidence: } \\frac{2}{3} \\approx 66.7\\%\\right) \\end{aligned}'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Single Tree Jaggedness vs Forest Smoothing (Duel Mode)',
          tag: 'Variance Elimination',
          setup: 'Enable Duel Mode with Decision Tree on Primary and Random Forest on Challenger over the "Two Moons" dataset.',
          whatBreaks: 'The single Decision Tree produces harsh right-angle boxes with outlier spikes. The Random Forest produces smooth, contoured boundaries hugging the moons.',
          whyItBreaks: 'A single tree has high variance locked to local training samples. Averaging $B$ distinct trees averages their individual piecewise-constant step functions, effectively rounding sharp orthogonal corners into smooth probabilistic curves.'
        },
        {
          title: 'Diminishing Returns of Ensemble Size',
          tag: 'Ensemble Sizing',
          setup: 'Select "XOR Quadrants" and step Trees in Forest from 3 to 5, 7, and 9.',
          whatBreaks: 'Going from 1 to 5 trees yields a massive accuracy boost (~15-20%), but increasing from 7 to 9 trees produces negligible improvement (< 2%).',
          whyItBreaks: 'According to the variance formula $\\rho \\sigma^2 + \\frac{1-\\rho}{B}\\sigma^2$, as $B$ increases, the term $\\frac{1-\\rho}{B} \\to 0$. The irreducible variance lower bound $\\rho \\sigma^2$ is quickly reached, meaning adding more trees yields diminishing accuracy returns while increasing compute time.'
        }
      ],
      code: {
        filename: 'random_forest.py',
        snippet: `import numpy as np
from collections import Counter
from sklearn.ensemble import RandomForestClassifier

# 1. Random Forest Bootstrap Ensemble (Pure NumPy)
class PureRandomForest:
    def __init__(self, n_trees: int = 5, max_depth: int = 3, min_samples: int = 2):
        self.n_trees = n_trees
        self.max_depth = max_depth
        self.min_samples = min_samples
        self.trees = []

    def fit(self, X: np.ndarray, y: np.ndarray):
        from decision_tree_cart import fit_tree
        self.trees = []
        N = len(X)
        for _ in range(self.n_trees):
            # Bootstrap sample with replacement
            indices = np.random.choice(N, size=N, replace=True)
            X_boot = X[indices]
            y_boot = y[indices]
            tree = fit_tree(X_boot, y_boot, self.max_depth, self.min_samples)
            self.trees.append(tree)
        return self

    def predict(self, X: np.ndarray) -> np.ndarray:
        # Collect predictions from every tree
        from decision_tree_cart import TreeNode
        def predict_node(node, x):
            if node.feature is None:
                return node.prediction
            if x[node.feature] <= node.threshold:
                return predict_node(node.left, x)
            return predict_node(node.right, x)
            
        preds = []
        for x in X:
            tree_votes = [predict_node(t, x) for t in self.trees]
            plurality = Counter(tree_votes).most_common(1)[0][0]
            preds.append(plurality)
        return np.array(preds)

# 2. Scikit-Learn Verification
if __name__ == "__main__":
    X = np.array([[-2.0, 1.5], [-1.0, 2.0], [2.0, -1.5], [1.0, -2.0]])
    y = np.array([0, 0, 1, 1])
    
    rf = PureRandomForest(n_trees=5, max_depth=2).fit(X, y)
    print("NumPy Random Forest prediction at (0, 0):", rf.predict([[0.0, 0.0]])[0])
    
    sk_rf = RandomForestClassifier(n_estimators=5, max_depth=2, random_state=42).fit(X, y)
    print("Scikit Random Forest prediction at (0, 0):", sk_rf.predict([[0.0, 0.0]])[0])`
      },
      complexity: [
        {
          stage: 'Training Stage',
          time: '$\\mathcal{O}(B \\cdot D \\cdot N \\log N \\cdot d_{\\max})$',
          space: '$\\mathcal{O}(B \\cdot 2^{d_{\\max}})$',
          notes: 'Trains $B$ independent trees in parallel; total work scales linearly with number of trees $B$.'
        },
        {
          stage: 'Prediction (Inference)',
          time: '$\\mathcal{O}(B \\cdot d_{\\max})$',
          space: '$\\mathcal{O}(B)$',
          notes: 'Passes query coordinates through all $B$ decision trees and tabulates votes.'
        }
      ],
      faq: [
        {
          q: 'Why does Random Forest avoid overfitting even when adding hundreds of trees?',
          a: 'By the Law of Large Numbers, averaging more randomized trees causes the ensemble variance to converge toward a finite asymptotic minimum rather than overfitting. Overfitting in a Random Forest is governed by individual tree depth $d_{\\max}$, not the number of trees $B$.'
        },
        {
          q: 'What is feature bagging (the random subspace method)?',
          a: 'At every split in every tree, the algorithm considers only a random subset of features (typically $\\sqrt{D}$). This decorrelates the trees, preventing a single dominant feature from dictating the root split across all trees in the ensemble.'
        },
        {
          q: 'How does Bagging differ fundamentally from Boosting?',
          a: 'Bagging builds trees in parallel and independently from one another to reduce variance. Boosting builds trees sequentially in series, where each new tree directly targets the residual errors of the previous trees to reduce bias.'
        },
        {
          q: 'What does the Model Internals panel show for Random Forest?',
          a: 'Studio provides interactive sub-tabs (`Tree 1`, `Tree 2`, etc.) in the Model Internals card, letting you explore the independent split architecture and sample counts for every single tree in the forest.'
        }
      ],
      related: [
        {
          id: 'decision_tree',
          name: 'Decision Tree (CART)',
          badge: 'Base Estimator',
          reason: 'The single-tree building block that Random Forest aggregates to eliminate high-variance staircase artifacts.'
        },
        {
          id: 'gradient_boosting',
          name: 'Gradient Boosting',
          badge: 'Sequential Ensemble',
          reason: 'Builds trees sequentially to minimize residual gradients rather than averaging parallel bootstrap trees.'
        },
        {
          id: 'neural_net',
          name: 'Neural Network (MLP)',
          badge: 'Continuous Model',
          reason: 'Achieves non-linear separation through smooth continuous weight matrices rather than discrete axis cuts.'
        }
      ]
    },
    gradient_boosting: {
      id: 'gradient_boosting',
      title: 'Gradient Boosting',
      category: 'Ensemble Learning (Sequential Boosting)',
      difficulty: 'Advanced',
      summary: 'Gradient Boosting is a sequential ensemble method that trains shallow decision trees (weak learners) iteratively. Rather than averaging independent trees like Random Forest, each successive tree is fitted to the negative gradient (pseudo-residuals) of the loss function, steadily driving training loss toward zero.',
      prerequisites: [
        'Decision Trees & Shallow Stumps',
        'Gradient Descent in Function Space',
        'Binary Cross-Entropy Loss & Log-Odds',
        'Learning Rate Shrinkage ($\\eta$)'
      ],
      math: {
        intro: 'Gradient Boosting performs functional gradient descent: each new tree added to the ensemble steps in the direction that most steeply reduces total classification loss.',
        equations: [
          {
            name: 'Base Model Initialization (Prior Log-Odds)',
            latex: 'F_0(\\mathbf{x}) = \\ln\\left(\\frac{N_1}{N_0}\\right) = \\ln\\left(\\frac{\\bar{y}}{1 - \\bar{y}}\\right)',
            description: 'Begins with an optimal constant base prediction: the raw log-odds of the positive class across the entire training sample.',
            canvasConnection: 'Corresponds to Stage 0 before any boosting iterations are trained.'
          },
          {
            name: 'Negative Gradient (Pseudo-Residuals)',
            latex: 'r_{im} = -\\left[\\frac{\\partial L(y_i, F(\\mathbf{x}_i))}{\\partial F(\\mathbf{x}_i)}\\right]_{F=F_{m-1}} = y_i - \\sigma\\left(F_{m-1}(\\mathbf{x}_i)\\right)',
            description: 'For binary log-loss, the negative gradient with respect to log-odds simplifies to the residual error: true binary label $y_i \\in \\{0, 1\\}$ minus predicted probability $\\hat{p}_i$.',
            canvasConnection: 'Points that are currently misclassified have large residuals, becoming the primary focus of the next boosting tree.'
          },
          {
            name: 'Additive Update with Learning Rate (Shrinkage)',
            latex: 'F_m(\\mathbf{x}) = F_{m-1}(\\mathbf{x}) + \\eta \\sum_{j=1}^{J_m} \\gamma_{jm} \\mathbb{I}(\\mathbf{x} \\in R_{jm})',
            description: 'Tree $m$ partitions the residuals into regions $R_{jm}$ with optimal leaf step $\\gamma_{jm}$. The contribution of each tree is scaled down by learning rate $\\eta \\in (0, 1]$ (shrinkage).',
            canvasConnection: 'Tuned using the "Boosting Rounds" and "Step Weight (Shrinkage)" sliders in the controls rail.'
          },
          {
            name: 'Monotonic Loss Trajectory',
            latex: 'L\\left(y, \\sigma(F_m(\\mathbf{x}))\\right) \\le L\\left(y, \\sigma(F_{m-1}(\\mathbf{x}))\\right)',
            description: 'Because each tree steps along the negative loss gradient, training loss monotonically declines with every boosting round.',
            canvasConnection: 'The live loss curve card displays the stage-by-stage drop in training log-loss across all boosting stages.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Sequential Residual Stumps Walkthrough)',
          description: 'Step-by-step trace of Stage 0 base mean prediction, pseudo-residual calculation, fitting a regression stump, and shrinkage update with $\\eta = 0.5$ on a 4-point sample.',
          points: [
            { text: '(x_1=1, y_1=2)' },
            { text: '(x_2=2, y_2=3)' },
            { text: '(x_3=3, y_3=7)' },
            { text: '(x_4=4, y_4=8)' }
          ],
          steps: [
            {
              step: 'Step 1: Stage 0 Base Model Initialization',
              heading: 'Initialize with the optimal constant target mean across all points',
              latex: 'F_0(x) = \\bar{y} = \\frac{2 + 3 + 7 + 8}{4} = \\frac{20}{4} = 5.0 \\quad \\forall x'
            },
            {
              step: 'Step 2: Compute Pseudo-Residuals (r_{i1} = y_i - F_0(x_i))',
              heading: 'Calculate stage 1 error gradients to be fitted by the weak learner',
              latex: '\\begin{aligned} r_{11} &= 2 - 5.0 = -3.0 \\\\ r_{21} &= 3 - 5.0 = -2.0 \\\\ r_{31} &= 7 - 5.0 = +2.0 \\\\ r_{41} &= 8 - 5.0 = +3.0 \\\\ \\mathbf{r}_1 &= [-3.0,\\; -2.0,\\; +2.0,\\; +3.0] \\end{aligned}'
            },
            {
              step: 'Step 3: Fit Regression Stump h_1(x) to Residuals at Split x ≤ 2.5',
              heading: 'Calculate leaf means over left and right partitioned residuals',
              latex: '\\begin{aligned} \\text{Left leaf } (x \\le 2.5): & \\quad \\gamma_{11} = \\frac{r_{11} + r_{21}}{2} = \\frac{-3.0 + (-2.0)}{2} = -2.5 \\\\ \\text{Right leaf } (x > 2.5): & \\quad \\gamma_{21} = \\frac{r_{31} + r_{41}}{2} = \\frac{+2.0 + 3.0}{2} = +2.5 \\\\ h_1(x) &= \\begin{cases} -2.5 & \\text{if } x \\le 2.5 \\\\ +2.5 & \\text{if } x > 2.5 \\end{cases} \\end{aligned}'
            },
            {
              step: 'Step 4: Update Additive Ensemble with Shrinkage (η = 0.5)',
              heading: 'Compute updated predictions F_1(x) = F_0(x) + η · h_1(x)',
              latex: '\\begin{aligned} \\text{For } x \\le 2.5: & \\quad F_1(x) = 5.0 + 0.5(-2.5) = 5.0 - 1.25 = \\mathbf{3.75} \\quad (\\text{approaches } [2, 3]) \\\\ \\text{For } x > 2.5: & \\quad F_1(x) = 5.0 + 0.5(+2.5) = 5.0 + 1.25 = \\mathbf{6.25} \\quad (\\text{approaches } [7, 8]) \\end{aligned}'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'High Learning Rate (Shrinkage) Overfitting',
          tag: 'Optimization Overshoot',
          setup: 'On "Two Moons", set Step Weight (Shrinkage) to 1.0 (no shrinkage) and Boosting Rounds to 15. Then reduce Shrinkage to 0.20.',
          whatBreaks: 'At shrinkage 1.0, early trees over-react to noisy points, carving jagged spike regions. At shrinkage 0.20, the boundaries contour smoothly around the moons.',
          whyItBreaks: 'High learning rates take excessive steps along the gradient, overshooting the optimal function manifold. Lower shrinkage rates ($\\eta \\le 0.2$) require more boosting stages but enforce smooth regularization.'
        },
        {
          title: 'Stage-by-Stage Boundary Sharpening',
          tag: 'Additive Refinement',
          setup: 'Select "Two Moons" and slowly advance Boosting Rounds from 1 to 10.',
          whatBreaks: 'At Stage 1, the boundary is a coarse, loose approximation with high loss. As stages accumulate, the boundary visibly tightens around the curved moons.',
          whyItBreaks: 'Each successive tree specifically targets the remaining error residuals $y_i - \\hat{p}_i$ of the previous ensemble, systematically carving away error in areas where earlier trees were uncertain.'
        }
      ],
      code: {
        filename: 'gradient_boosting.py',
        snippet: `import numpy as np
from sklearn.ensemble import GradientBoostingClassifier

# 1. Stage-by-Stage Gradient Boosting for Binary Classification (Pure NumPy)
class PureGradientBoosting:
    def __init__(self, n_stages: int = 8, lr: float = 0.3, max_depth: int = 2):
        self.n_stages = n_stages
        self.lr = lr
        self.max_depth = max_depth
        self.base_log_odds = 0.0
        self.stages = []

    def fit(self, X: np.ndarray, y: np.ndarray):
        from decision_tree_cart import fit_tree
        N = len(y)
        p1 = np.clip(np.mean(y), 1e-5, 1 - 1e-5)
        self.base_log_odds = np.log(p1 / (1 - p1))
        
        # Current ensemble prediction (log-odds)
        F = np.full(N, self.base_log_odds)
        self.stages = []
        
        for stage in range(self.n_stages):
            p = 1.0 / (1.0 + np.exp(-F))
            residuals = y - p # Negative gradient
            
            # Fit shallow tree to residuals
            tree = fit_tree(X, residuals, max_depth=self.max_depth, min_samples=2)
            self.stages.append(tree)
            
            # Predict residual update for all points
            from decision_tree_cart import TreeNode
            def predict_val(node, x):
                if node.feature is None:
                    return node.prediction
                if x[node.feature] <= node.threshold:
                    return predict_val(node.left, x)
                return predict_val(node.right, x)
                
            update = np.array([predict_val(tree, x) for x in X])
            F += self.lr * update
        return self

    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        from decision_tree_cart import TreeNode
        def predict_val(node, x):
            if node.feature is None:
                return node.prediction
            if x[node.feature] <= node.threshold:
                return predict_val(node.left, x)
            return predict_val(node.right, x)
            
        F = np.full(len(X), self.base_log_odds)
        for tree in self.stages:
            update = np.array([predict_val(tree, x) for x in X])
            F += self.lr * update
        return 1.0 / (1.0 + np.exp(-F))

# 2. Scikit-Learn Verification
if __name__ == "__main__":
    X = np.array([[-2.0, 1.5], [-1.0, 2.0], [2.0, -1.5], [1.0, -2.0]])
    y = np.array([0, 0, 1, 1])
    
    gb = PureGradientBoosting(n_stages=5, lr=0.3).fit(X, y)
    print("NumPy GB probability at (0, 0):", round(gb.predict_proba([[0.0, 0.0]])[0], 3))
    
    sk_gb = GradientBoostingClassifier(n_estimators=5, learning_rate=0.3, max_depth=2, random_state=42).fit(X, y)
    print("Scikit GB probability at (0, 0):", round(sk_gb.predict_proba([[0.0, 0.0]])[0, 1], 3))`
      },
      complexity: [
        {
          stage: 'Training Stage',
          time: '$\\mathcal{O}(M \\cdot D \\cdot N \\log N \\cdot d_{\\max})$',
          space: '$\\mathcal{O}(M \\cdot 2^{d_{\\max}})$',
          notes: 'Constructs $M$ sequential trees; each stage computes gradients and sorts points across features.'
        },
        {
          stage: 'Prediction (Inference)',
          time: '$\\mathcal{O}(M \\cdot d_{\\max})$',
          space: '$\\mathcal{O}(M)$',
          notes: 'Passes test coordinates through all $M$ trees and accumulates the scaled log-odds score.'
        }
      ],
      faq: [
        {
          q: 'Why is it called "Gradient" Boosting?',
          a: 'Because each new tree is explicitly trained to fit the negative gradient of the loss function with respect to the current ensemble\'s predictions, effectively performing gradient descent directly in function space.'
        },
        {
          q: 'What is shrinkage (learning rate $\\eta$)?',
          a: 'Shrinkage scales down the contribution of each tree by a factor $\\eta \\in (0, 1]$. Using a smaller learning rate slows down learning, preventing any single tree from dominating the model and greatly enhancing test generalization.'
        },
        {
          q: 'Why are base trees in Gradient Boosting kept shallow (depth 1 to 3)?',
          a: 'Weak learners with high bias and low variance are ideal for boosting. The sequential additive framework systematically reduces bias over time, while keeping individual trees shallow prevents variance from exploding.'
        },
        {
          q: 'How does the Model Internals view display Gradient Boosting stages?',
          a: 'Studio\'s Model Internals panel features clickable tabs (`Stage 0`, `Stage 1`, etc.), letting you inspect the exact residual-fitting tree grown at each boosting iteration.'
        }
      ],
      related: [
        {
          id: 'random_forest',
          name: 'Random Forest',
          badge: 'Parallel Bagging',
          reason: 'Averages deep independent trees in parallel to reduce variance, unlike sequential gradient boosting which reduces bias.'
        },
        {
          id: 'decision_tree',
          name: 'Decision Tree (CART)',
          badge: 'Base Weak Learner',
          reason: 'The weak learner building block trained at each boosting stage to fit negative loss gradients.'
        },
        {
          id: 'neural_net',
          name: 'Neural Network (MLP)',
          badge: 'Gradient Optimization',
          reason: 'Another model trained via gradient descent to minimize cross-entropy loss, using continuous backpropagation.'
        }
      ]
    },
    neural_net: {
      id: 'neural_net',
      title: 'Neural Network (Multilayer Perceptron)',
      category: 'Deep Learning & Representation Learning',
      difficulty: 'Advanced',
      summary: 'A Multilayer Perceptron (MLP) is a feedforward artificial neural network that learns nonlinear representations by composing affine linear transformations with nonlinear activation functions across hidden layers. Optimized via gradient backpropagation, it can approximate any continuous decision boundary in the 2D plane.',
      prerequisites: [
        'Linear Algebra (Matrix Multiplications & Dot Products)',
        'Multivariable Calculus (Chain Rule & Gradients)',
        'Activation Functions (Tanh, Leaky ReLU, Sigmoid)',
        'Categorical Cross-Entropy Loss'
      ],
      math: {
        intro: 'Single-layer linear models cannot separate curved datasets like Two Moons. An MLP resolves this by projecting inputs into an intermediate hidden space where non-linear curves bend the boundary.',
        equations: [
          {
            name: 'Hidden Layer Forward Propagation',
            latex: '\\mathbf{z}^{(1)} = \\mathbf{W}^{(1)} \\mathbf{x} + \\mathbf{b}^{(1)}, \\quad \\mathbf{a}^{(1)} = g\\left(\\mathbf{z}^{(1)}\\right)',
            description: 'Projects 2D input coordinates into an $H$-dimensional hidden feature space through weight matrix $\\mathbf{W}^{(1)} \\in \\mathbb{R}^{H \\times 2}$ and bias $\\mathbf{b}^{(1)}$, followed by activation $g(z)$ (Tanh, Leaky ReLU, or Sigmoid).',
            canvasConnection: 'Adjusting "Hidden Neurons" (2 to 8) controls the width of this hidden representation.'
          },
          {
            name: 'Softmax Output Probabilities',
            latex: '\\mathbf{z}^{(2)} = \\mathbf{W}^{(2)} \\mathbf{a}^{(1)} + \\mathbf{b}^{(2)}, \\quad \\hat{y}_c = \\frac{e^{z_c^{(2)}}}{\\sum_{k=1}^C e^{z_k^{(2)}}}',
            description: 'Maps hidden representations to output logits $\\mathbf{z}^{(2)} \\in \\mathbb{R}^C$ and computes normalized posterior probabilities $\\hat{y}_c = P(y=c|\\mathbf{x})$ summing to 1.0.',
            canvasConnection: 'Background color intensity shows classification confidence; white borders mark class boundary thresholds.'
          },
          {
            name: 'Categorical Cross-Entropy Loss',
            latex: 'J(\\mathbf{W}, \\mathbf{b}) = -\\frac{1}{N} \\sum_{i=1}^N \\sum_{c=1}^C y_{ic} \\ln\\left(\\hat{y}_{ic}\\right)',
            description: 'Measures total divergence between one-hot ground-truth labels and predicted probability distributions.',
            canvasConnection: 'Tracked continuously on the live "Training Loss Over Steps" chart during training iterations.'
          },
          {
            name: 'Backpropagation Gradient Flow',
            latex: '\\boldsymbol{\\delta}^{(2)} = \\hat{\\mathbf{y}} - \\mathbf{y}, \\quad \\boldsymbol{\\delta}^{(1)} = \\left((\\mathbf{W}^{(2)})^T \\boldsymbol{\\delta}^{(2)}\\right) \\odot g\'\\left(\\mathbf{z}^{(1)}\\right), \\quad \\frac{\\partial J}{\\partial \\mathbf{W}^{(1)}} = \\boldsymbol{\\delta}^{(1)} \\mathbf{x}^T',
            description: 'Applies the multivariate chain rule backward from the output layer to compute parameter gradients for all hidden synapses.',
            canvasConnection: 'In the Model Internals panel, the interactive network diagram colors each synapse edge by its live weight value.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Forward Pass & Backpropagation Walkthrough)',
          description: 'Step-by-step trace of forward propagation, squared error loss, backpropagation chain rule gradients, and weight updates for a minimal network (1 input, 1 Tanh hidden neuron, 1 linear output) on sample $(x=1.0, y=1.0)$ with $\\eta = 0.1$.',
          points: [
            { text: 'Sample: x = 1.0, y = 1.0' },
            { text: 'Initial: w_1 = 0.5, b_1 = 0.0' },
            { text: 'Initial: w_2 = 0.8, b_2 = 0.0' },
            { text: 'Learning Rate: $\\eta = 0.1$' }
          ],
          steps: [
            {
              step: 'Step 1: Forward Pass (Hidden Pre-Activation, Tanh, and Output Prediction)',
              heading: 'Propagate input through hidden neuron to generate prediction $\\hat{y}$',
              latex: '\\begin{aligned} \\text{Hidden pre-activation: } & \\quad z_1 = w_1 x + b_1 = 0.5(1.0) + 0.0 = 0.500 \\\\ \\text{Hidden activation: } & \\quad a_1 = \\tanh(0.500) \\approx 0.462 \\\\ \\text{Output prediction: } & \\quad \\hat{y} = w_2 a_1 + b_2 = 0.8(0.462) + 0.0 = \\mathbf{0.370} \\end{aligned}'
            },
            {
              step: 'Step 2: Evaluate Squared Error Loss',
              heading: 'Calculate objective loss penalty on the forward prediction',
              latex: 'L = \\frac{1}{2}(\\hat{y} - y)^2 = \\frac{1}{2}(0.370 - 1.0)^2 = \\frac{1}{2}(-0.630)^2 = \\frac{0.3969}{2} \\approx \\mathbf{0.198}'
            },
            {
              step: 'Step 3: Backward Pass via Chain Rule (Output & Hidden Gradients)',
              heading: 'Propagate error gradients backward through the network synapses',
              latex: '\\begin{aligned} \\text{Output error: } & \\quad \\delta_2 = \\frac{\\partial L}{\\partial \\hat{y}} = \\hat{y} - y = 0.370 - 1.0 = -0.630 \\\\ \\text{Output weight gradient: } & \\quad \\frac{\\partial L}{\\partial w_2} = \\delta_2 \\cdot a_1 = (-0.630)(0.462) \\approx -0.291 \\\\ \\text{Hidden error: } & \\quad \\delta_1 = \\delta_2 \\cdot w_2 \\cdot (1 - a_1^2) = (-0.630)(0.8)(1 - 0.462^2) = (-0.504)(0.786) \\approx -0.396 \\\\ \\text{Input weight gradient: } & \\quad \\frac{\\partial L}{\\partial w_1} = \\delta_1 \\cdot x = (-0.396)(1.0) = -0.396 \\end{aligned}'
            },
            {
              step: 'Step 4: Gradient Descent Weight Updates (η = 0.1)',
              heading: 'Adjust weights in the opposite direction of the gradients',
              latex: '\\begin{aligned} w_2^{\\text{new}} &= w_2 - \\eta \\frac{\\partial L}{\\partial w_2} = 0.8 - 0.1(-0.291) = 0.8 + 0.0291 = \\mathbf{0.829} \\\\ w_1^{\\text{new}} &= w_1 - \\eta \\frac{\\partial L}{\\partial w_1} = 0.5 - 0.1(-0.396) = 0.5 + 0.0396 = \\mathbf{0.540} \\end{aligned}'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Hidden Layer Capacity Bottleneck (2 vs 6 Neurons)',
          tag: 'Representation Limits',
          setup: 'Select "Two Moons", set Hidden Neurons to 2, click Train for 150 steps, then increase Hidden Neurons to 6 and retrain.',
          whatBreaks: 'With only 2 hidden neurons, the network gets stuck around ~75% accuracy with an awkward flat wedge. With 6 neurons, it wraps cleanly around both crescent arcs with >95% accuracy.',
          whyItBreaks: 'Each hidden neuron computes a single hyperplanar cut. With only 2 neurons, the network can only map the input space into a 2D feature manifold bounded by two cuts. By the Universal Approximation Theorem, capturing complex non-convex topological twists requires sufficient hidden width.'
        },
        {
          title: 'Sigmoid Saturation & Vanishing Gradients',
          tag: 'Gradient Flow Failure',
          setup: 'Switch Activation Curve to "Sigmoid", lower Learning Rate to 0.05, and train on "Two Moons". Compare against "Tanh" or "Leaky ReLU".',
          whatBreaks: 'Sigmoid training crawls forward at a sluggish pace, taking 5x more steps to bend the boundary compared to Tanh or Leaky ReLU.',
          whyItBreaks: 'The derivative of the standard sigmoid $\\sigma\'(z) = \\sigma(z)(1 - \\sigma(z))$ has a maximum value of only $0.25$ at $z=0$ and rapidly approaches 0 for $|z| > 2$. Multiplying by fractions $< 0.25$ during backpropagation causes error gradients $\\boldsymbol{\\delta}^{(1)}$ to vanish exponentially before reaching the first layer.'
        }
      ],
      code: {
        filename: 'neural_network_mlp.py',
        snippet: `import numpy as np
from sklearn.neural_network import MLPClassifier

# 1. Two-Layer Multilayer Perceptron (Pure NumPy)
class PureMLP:
    def __init__(self, n_hidden: int = 5, activation: str = 'tanh', lr: float = 0.1):
        self.n_hidden = n_hidden
        self.activation = activation
        self.lr = lr
        self.W1, self.b1 = None, None
        self.W2, self.b2 = None, None

    def _act(self, z):
        if self.activation == 'tanh':
            return np.tanh(z)
        elif self.activation == 'relu':
            return np.maximum(0.01 * z, z) # Leaky ReLU
        return 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500))) # Sigmoid

    def _act_grad(self, z, a):
        if self.activation == 'tanh':
            return 1.0 - a ** 2
        elif self.activation == 'relu':
            return np.where(z > 0, 1.0, 0.01)
        return a * (1.0 - a)

    def fit(self, X: np.ndarray, y: np.ndarray, epochs: int = 250):
        N, D = X.shape
        C = len(np.unique(y))
        
        # Xavier/He parameter initialization
        np.random.seed(42)
        self.W1 = np.random.randn(D, self.n_hidden) * np.sqrt(2.0 / D)
        self.b1 = np.zeros(self.n_hidden)
        self.W2 = np.random.randn(self.n_hidden, C) * np.sqrt(2.0 / self.n_hidden)
        self.b2 = np.zeros(C)
        
        Y_onehot = np.eye(C)[y]
        
        for _ in range(epochs):
            # Forward pass
            z1 = np.dot(X, self.W1) + self.b1
            a1 = self._act(z1)
            z2 = np.dot(a1, self.W2) + self.b2
            exp_z2 = np.exp(z2 - np.max(z2, axis=1, keepdims=True))
            probs = exp_z2 / np.sum(exp_z2, axis=1, keepdims=True)
            
            # Backpropagation
            d2 = (probs - Y_onehot) / N
            dW2 = np.dot(a1.T, d2)
            db2 = np.sum(d2, axis=0)
            
            d1 = np.dot(d2, self.W2.T) * self._act_grad(z1, a1)
            dW1 = np.dot(X.T, d1)
            db1 = np.sum(d1, axis=0)
            
            # Gradient descent step
            self.W1 -= self.lr * dW1
            self.b1 -= self.lr * db1
            self.W2 -= self.lr * dW2
            self.b2 -= self.lr * db2
        return self

# 2. Scikit-Learn Verification
if __name__ == "__main__":
    X = np.array([[-2.0, 1.5], [-1.0, 2.0], [2.0, -1.5], [1.0, -2.0]])
    y = np.array([0, 0, 1, 1])
    
    mlp = PureMLP(n_hidden=4, activation='tanh', lr=0.1).fit(X, y)
    print("NumPy MLP trained successfully.")
    
    sk_mlp = MLPClassifier(hidden_layer_sizes=(4,), activation='tanh', max_iter=250, random_state=42).fit(X, y)
    print("Scikit MLP score:", sk_mlp.score(X, y))`
      },
      complexity: [
        {
          stage: 'Training Stage (Per Epoch)',
          time: '$\\mathcal{O}(N \\cdot (D \\cdot H + H \\cdot C))$',
          space: '$\\mathcal{O}(D \\cdot H + H \\cdot C)$',
          notes: 'Full forward pass and backpropagation matrix multiplications scaled across all $N$ data points.'
        },
        {
          stage: 'Prediction (Inference)',
          time: '$\\mathcal{O}(D \\cdot H + H \\cdot C)$',
          space: '$\\mathcal{O}(H + C)$',
          notes: 'Two dense matrix-vector multiplications followed by scalar softmax normalization.'
        }
      ],
      faq: [
        {
          q: 'What is the Universal Approximation Theorem?',
          a: 'A feedforward neural network with a single hidden layer containing a finite number of non-linear neurons can approximate any continuous function on compact subsets of $\\mathbb{R}^D$ to arbitrary precision.'
        },
        {
          q: 'Why are non-linear activation functions mandatory?',
          a: 'Without activation functions, stacking multiple layers is equivalent to chaining linear matrices: $\\mathbf{W}_2 (\\mathbf{W}_1 \\mathbf{x}) = (\\mathbf{W}_2 \\mathbf{W}_1) \\mathbf{x} = \\mathbf{W}_{\\text{net}} \\mathbf{x}$. The entire deep network mathematically collapses into a single-layer linear model.'
        },
        {
          q: 'Why does Tanh generally train faster than standard Sigmoid?',
          a: 'Tanh is zero-centered with output range $(-1, 1)$ and a maximum derivative of $1.0$ at the origin, preventing directional bias in gradient updates and resisting vanishing gradients better than Sigmoid (range $(0, 1)$ with max derivative $0.25$).'
        },
        {
          q: 'What does the Model Internals view show for Neural Network?',
          a: 'Studio renders an interactive neural architecture diagram below the canvas, displaying input nodes, hidden neurons, output units, and connecting synapses colored dynamically by weight sign and magnitude.'
        }
      ],
      related: [
        {
          id: 'logistic_reg',
          name: 'Logistic Regression',
          badge: 'Single Neuron',
          reason: 'A simplified neural network with 0 hidden layers and a single sigmoid output neuron.'
        },
        {
          id: 'gradient_boosting',
          name: 'Gradient Boosting',
          badge: 'Ensemble Learning',
          reason: 'Another non-linear optimizer that minimizes cross-entropy loss, using additive decision trees rather than backpropagation.'
        },
        {
          id: 'svm',
          name: 'Linear Support Vector Machine',
          badge: 'Max-Margin Model',
          reason: 'Finds optimal linear separating hyperplanes, serving as the linear upper bound before adding hidden neural layers.'
        }
      ]
    },
    kmeans: {
      id: 'kmeans',
      title: 'K-Means Clustering',
      category: 'Unsupervised Learning (Partitional Clustering)',
      difficulty: 'Beginner',
      summary: 'K-Means is an unsupervised iterative clustering algorithm that partitions $N$ unlabeled points into $K$ distinct clusters. It alternates between two steps: assigning each point to its closest centroid, and updating each centroid to the arithmetic mean of its assigned cluster members.',
      prerequisites: [
        'Euclidean Distance (L2 Metric)',
        'Arithmetic Centroids (Mean Vectors)',
        'Expectation-Maximization (EM) Concept',
        'Within-Cluster Sum of Squares (Inertia)'
      ],
      math: {
        intro: 'Operating without ground-truth labels, K-Means seeks natural spatial groupings by iteratively minimizing total cluster dispersion.',
        equations: [
          {
            name: 'Objective Function (Inertia / WCSS)',
            latex: 'J(\\mathbf{c}_1, \\dots, \\mathbf{c}_K) = \\sum_{k=1}^K \\sum_{\\mathbf{x}_i \\in S_k} \\|\\mathbf{x}_i - \\mathbf{c}_k\\|_2^2',
            description: 'Quantifies Within-Cluster Sum of Squares (WCSS). The algorithm seeks centroid coordinates $\\mathbf{c}_k$ and cluster sets $S_k$ that minimize $J$.',
            canvasConnection: 'Displayed live in the "Inertia" metric card and plotted step-by-step on the loss chart until convergence.'
          },
          {
            name: 'Assignment Step (Expectation)',
            latex: 'S_k^{(t)} = \\left\\{ \\mathbf{x}_i : \\|\\mathbf{x}_i - \\mathbf{c}_k^{(t)}\\|^2 \\le \\|\\mathbf{x}_i - \\mathbf{c}_j^{(t)}\\|^2, \\; \\forall j \\in \\{1, \\dots, K\\} \\right\\}',
            description: 'Holds centroid positions fixed and assigns each point to the nearest centroid, carving the plane into Voronoi cells.',
            canvasConnection: 'Points instantly adopt the color of their assigned centroid when clicking "Step" or "Train".'
          },
          {
            name: 'Centroid Update Step (Maximization)',
            latex: '\\mathbf{c}_k^{(t+1)} = \\frac{1}{|S_k^{(t)}|} \\sum_{\\mathbf{x}_i \\in S_k^{(t)}} \\mathbf{x}_i',
            description: 'Holds point assignments fixed and relocates each centroid to the exact geometric center of mass of its assigned cluster.',
            canvasConnection: 'Dashed trail lines trace the trajectory of centroids shifting toward point cluster means.'
          },
          {
            name: 'Convergence Guarantee',
            latex: '\\mathbf{c}_k^{(t+1)} = \\mathbf{c}_k^{(t)} \\quad \\forall k \\in \\{1, \\dots, K\\} \\quad \\iff \\quad J^{(t+1)} = J^{(t)}',
            description: 'Because the number of partitions is finite and each step strictly decreases or maintains $J$, Lloyd\'s algorithm is guaranteed to converge in a finite number of iterations.',
            canvasConnection: 'Execution automatically halts with a toast notification: "K-Means converged at step X".'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Centroid Assignment & Update Walkthrough)',
          description: 'Step-by-step trace of Lloyd\'s algorithm: Voronoi distance assignment, centroid mean updates, and Inertia (WCSS) calculation for 4 points with initial centroids $\\mu_1 = (1, 1), \\mu_2 = (5, 1)$ ($K = 2$).',
          points: [
            { text: 'A = (1, 1)' },
            { text: 'B = (1, 3)' },
            { text: 'C = (5, 1)' },
            { text: 'D = (5, 3)' },
            { text: 'Initial Centroids: $\\mu_1=(1, 1), \\mu_2=(5, 1)$' }
          ],
          steps: [
            {
              step: 'Step 1: Assignment Step (Squared Euclidean Distance to Initial Centroids)',
              heading: 'Assign each point to its closest centroid',
              latex: '\\begin{aligned} A(1, 1): & \\quad d^2(\\mu_1) = (1-1)^2 + (1-1)^2 = 0, \\; d^2(\\mu_2) = (1-5)^2 + (1-1)^2 = 16 \\implies \\mathbf{\\text{Cluster 1}} \\\\ B(1, 3): & \\quad d^2(\\mu_1) = (1-1)^2 + (3-1)^2 = 4, \\; d^2(\\mu_2) = (1-5)^2 + (3-1)^2 = 20 \\implies \\mathbf{\\text{Cluster 1}} \\\\ C(5, 1): & \\quad d^2(\\mu_1) = (5-1)^2 + (1-1)^2 = 16, \\; d^2(\\mu_2) = (5-5)^2 + (1-1)^2 = 0 \\implies \\mathbf{\\text{Cluster 2}} \\\\ D(5, 3): & \\quad d^2(\\mu_1) = (5-1)^2 + (3-1)^2 = 20, \\; d^2(\\mu_2) = (5-5)^2 + (3-1)^2 = 4 \\implies \\mathbf{\\text{Cluster 2}} \\end{aligned}'
            },
            {
              step: 'Step 2: Centroid Update Step (Arithmetic Mean of Clusters)',
              heading: 'Shift centroids to the center of mass of their assigned members',
              latex: '\\begin{aligned} \\mu_1^{\\text{new}} &= \\left(\\frac{1 + 1}{2}, \\; \\frac{1 + 3}{2}\\right) = \\mathbf{(1.0, \\; 2.0)} \\\\ \\mu_2^{\\text{new}} &= \\left(\\frac{5 + 5}{2}, \\; \\frac{1 + 3}{2}\\right) = \\mathbf{(5.0, \\; 2.0)} \\end{aligned}'
            },
            {
              step: 'Step 3: Evaluate Within-Cluster Sum of Squares (Inertia)',
              heading: 'Compute total squared distance from all points to their updated centroids',
              latex: '\\begin{aligned} J(\\text{Cluster 1}) &= \\left[(1-1)^2 + (1-2)^2\\right] + \\left[(1-1)^2 + (3-2)^2\\right] = 1 + 1 = 2.0 \\\\ J(\\text{Cluster 2}) &= \\left[(5-5)^2 + (1-2)^2\\right] + \\left[(5-5)^2 + (3-2)^2\\right] = 1 + 1 = 2.0 \\\\ \\text{Total Inertia } J &= 2.0 + 2.0 = \\mathbf{4.0} \\quad (\\text{Converged: assignments do not change on Step 2}) \\end{aligned}'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Non-Convex / Intertwined Cluster Failure (Two Moons)',
          tag: 'Geometric Assumption',
          setup: 'Select "Two Moons (Curved)", set Number of Clusters (K) to 2, and click Train.',
          whatBreaks: 'Instead of separating the two intertwined crescent moons, K-Means slices both moons across the center, creating two arbitrary spherical halves.',
          whyItBreaks: 'K-Means optimizes squared Euclidean distance from a central prototype vector, imposing a spherical Gaussian inductive bias. It assumes all clusters are convex, isotropic, and linearly separable by Voronoi partitions; it cannot follow manifold topological contours.'
        },
        {
          title: 'Sensitivity to Initialization (Bad Local Optima)',
          tag: 'Local Minimum Trap',
          setup: 'On "3 Cluster Blobs", click "Reseed" several times and click Train.',
          whatBreaks: 'Occasionally, two centroids initialize inside the same single cluster blob while one centroid is stranded between the remaining two blobs, getting trapped in a poor local minimum with much higher inertia.',
          whyItBreaks: 'Lloyd\'s algorithm is a greedy local descent method, not a global optimizer. The loss surface $J$ has numerous sub-optimal local minima; modern implementations combat this with K-Means++ seeded initialization or multiple random restarts.'
        }
      ],
      code: {
        filename: 'k_means_clustering.py',
        snippet: `import numpy as np
from sklearn.cluster import KMeans

# 1. Pure NumPy Vectorized K-Means (Lloyd's Algorithm)
class PureKMeans:
    def __init__(self, k: int = 3, max_iters: int = 100):
        self.k = k
        self.max_iters = max_iters
        self.centroids = None

    def fit(self, X: np.ndarray):
        np.random.seed(42)
        N = len(X)
        # Random initial centroids
        initial_idx = np.random.choice(N, size=self.k, replace=False)
        self.centroids = X[initial_idx].copy()
        
        for iteration in range(self.max_iters):
            # Assignment step: compute squared distance to all centroids
            dists = np.sum((X[:, np.newaxis, :] - self.centroids[np.newaxis, :, :]) ** 2, axis=2)
            labels = np.argmin(dists, axis=1)
            
            # Update step: compute new means
            new_centroids = np.array([
                X[labels == j].mean(axis=0) if np.sum(labels == j) > 0 else self.centroids[j]
                for j in range(self.k)
            ])
            
            # Check convergence
            if np.allclose(self.centroids, new_centroids):
                break
            self.centroids = new_centroids
        return self

# 2. Scikit-Learn Verification
if __name__ == "__main__":
    X = np.array([[-2.0, 2.0], [-1.8, 1.9], [2.0, -2.0], [1.9, -1.8]])
    
    km = PureKMeans(k=2).fit(X)
    print("NumPy Centroids:\\n", km.centroids.round(2))
    
    sk_km = KMeans(n_clusters=2, n_init=1, random_state=42).fit(X)
    print("Scikit Centroids:\\n", sk_km.cluster_centers_.round(2))`
      },
      complexity: [
        {
          stage: 'Training (Per Iteration)',
          time: '$\\mathcal{O}(K \\cdot N \\cdot D)$',
          space: '$\\mathcal{O}(N + K \\cdot D)$',
          notes: 'Computes distance between all $N$ samples and $K$ centroids, then recalculates $K$ cluster means.'
        },
        {
          stage: 'Prediction (Assigning New Point)',
          time: '$\\mathcal{O}(K \\cdot D)$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Evaluates Euclidean distance from query point to all $K$ stored centroids.'
        }
      ],
      faq: [
        {
          q: 'How do you choose the optimal number of clusters K?',
          a: 'Common heuristic techniques include the Elbow Method—plotting Inertia vs $K$ to spot the point of diminishing returns—and Silhouette Analysis, which measures how well-separated and cohesive clusters are.'
        },
        {
          q: 'Is K-Means guaranteed to find the globally optimal clustering?',
          a: 'No. Lloyd\'s algorithm is guaranteed to converge to a local minimum, but not necessarily the global optimum. Running multiple random restarts or using K-Means++ initialization mitigates bad initial seeds.'
        },
        {
          q: 'Why does K-Means struggle with clusters of unequal size or density?',
          a: 'Because the objective minimizes total sum of squared Euclidean errors, larger or denser clusters exert disproportionate leverage, pulling centroids away from smaller, sparse clusters.'
        },
        {
          q: 'What do the dashed lines trailing behind centroids represent?',
          a: 'In the Studio canvas, dashed lines trace the step-by-step movement history of each centroid from its initial seed location to its converged center of mass.'
        }
      ],
      related: [
        {
          id: 'pca',
          name: 'Principal Component Analysis (PCA)',
          badge: 'Unsupervised Subspace',
          reason: 'An unsupervised method that finds continuous orthogonal projection axes rather than discrete partitional centroids.'
        },
        {
          id: 'knn',
          name: 'K-Nearest Neighbors',
          badge: 'Instance Classifier',
          reason: 'Uses identical Euclidean distance metrics, but operates in a supervised setting with ground-truth class labels.'
        },
        {
          id: 'naive_bayes',
          name: 'Gaussian Naive Bayes',
          badge: 'Generative Model',
          reason: 'Models continuous Gaussian densities around class means, mathematically resembling soft probabilistic clustering.'
        }
      ]
    },
    pca: {
      id: 'pca',
      title: 'Principal Component Analysis (PCA)',
      category: 'Unsupervised Learning (Dimensionality Reduction)',
      difficulty: 'Intermediate',
      summary: 'Principal Component Analysis (PCA) is an unsupervised linear technique for dimensionality reduction. It identifies orthogonal axes of maximum variance (principal components) by performing an eigendecomposition of the data covariance matrix, allowing 2D data to be projected onto a 1D subspace while minimizing reconstruction error.',
      prerequisites: [
        'Sample Covariance Matrix',
        'Eigenvalues & Eigenvectors',
        'Orthogonal Projections & Dot Products',
        'Total Variance & Information Retention'
      ],
      math: {
        intro: 'PCA rotates the coordinate frame into alignment with the data\'s natural spread, identifying the primary direction where information variance is maximized.',
        equations: [
          {
            name: 'Mean Centering (Data Centering)',
            latex: '\\tilde{\\mathbf{x}}_i = \\mathbf{x}_i - \\boldsymbol{\\mu}, \\quad \\boldsymbol{\\mu} = \\frac{1}{N} \\sum_{i=1}^N \\mathbf{x}_i',
            description: 'Shifts the origin to the center of mass $\\boldsymbol{\\mu}$, ensuring the first principal component passes directly through the centroid of the data.',
            canvasConnection: 'The intersection point where the red (PC1) and purple (PC2) component axes cross marks the exact data mean $\\boldsymbol{\\mu}$.'
          },
          {
            name: 'Sample Covariance Matrix',
            latex: '\\boldsymbol{\\Sigma} = \\frac{1}{N - 1} \\sum_{i=1}^N \\tilde{\\mathbf{x}}_i \\tilde{\\mathbf{x}}_i^T = \\frac{1}{N - 1} \\tilde{\\mathbf{X}}^T \\tilde{\\mathbf{X}} = \\begin{bmatrix} \\operatorname{Var}(X) & \\operatorname{Cov}(X, Y) \\\\ \\operatorname{Cov}(X, Y) & \\operatorname{Var}(Y) \\end{bmatrix}',
            description: 'Measures pairwise linear correlation between feature coordinates. If points spread diagonally, $\\operatorname{Cov}(X, Y) \\neq 0$.',
            canvasConnection: 'Plotted points distributed along a tilted ellipse generate high covariance.'
          },
          {
            name: 'Eigendecomposition & Principal Axes',
            latex: '\\boldsymbol{\\Sigma} \\mathbf{v}_1 = \\lambda_1 \\mathbf{v}_1, \\quad \\boldsymbol{\\Sigma} \\mathbf{v}_2 = \\lambda_2 \\mathbf{v}_2 \\quad (\\lambda_1 \\ge \\lambda_2 \\ge 0)',
            description: 'Eigenvectors $\\mathbf{v}_1, \\mathbf{v}_2$ define the principal axes of rotation; eigenvalues $\\lambda_1, \\lambda_2$ equal the exact variance preserved along each axis.',
            canvasConnection: 'The red vector is PC1 ($\\mathbf{v}_1$), scaled by its eigenvalue spread; the purple vector is PC2 ($\\mathbf{v}_2$), always strictly perpendicular ($90^\\circ$) to PC1.'
          },
          {
            name: 'Explained Variance Ratio & 1D Projection',
            latex: '\\text{Ratio}_1 = \\frac{\\lambda_1}{\\lambda_1 + \\lambda_2}, \\quad \\hat{\\mathbf{x}}_i = \\boldsymbol{\\mu} + (\\tilde{\\mathbf{x}}_i \\cdot \\mathbf{v}_1) \\mathbf{v}_1',
            description: 'Ratio 1 quantifies the fraction of total variance preserved when compressing 2D points onto 1D. Projection $\\hat{\\mathbf{x}}_i$ minimizes sum of squared orthogonal reconstruction errors.',
            canvasConnection: 'Dotted yellow segments show orthogonal projection lines connecting each original 2D point to its reconstructed 1D position on PC1.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Covariance Eigendecomposition & 1D Projection)',
          description: 'Step-by-step trace of sample covariance matrix calculation, characteristic polynomial eigendecomposition, explained variance ratio, and 1D orthogonal projection for 4 zero-mean 2D points.',
          points: [
            { text: '(-2, -1)' },
            { text: '(-1, -1)' },
            { text: '(1, 1)' },
            { text: '(2, 1)' }
          ],
          steps: [
            {
              step: 'Step 1: Compute 2×2 Sample Covariance Matrix (n = 4, ddof = 1)',
              heading: 'Evaluate variances and cross-covariance (zero-mean data: $\\bar{x}=0, \\bar{y}=0$)',
              latex: '\\begin{aligned} \\operatorname{Var}(x) &= \\frac{(-2)^2 + (-1)^2 + 1^2 + 2^2}{3} = \\frac{4 + 1 + 1 + 4}{3} = \\frac{10}{3} \\approx 3.333 \\\\ \\operatorname{Var}(y) &= \\frac{(-1)^2 + (-1)^2 + 1^2 + 1^2}{3} = \\frac{1 + 1 + 1 + 1}{3} = \\frac{4}{3} \\approx 1.333 \\\\ \\operatorname{Cov}(x, y) &= \\frac{(-2)(-1) + (-1)(-1) + (1)(1) + (2)(1)}{3} = \\frac{2 + 1 + 1 + 2}{3} = \\frac{6}{3} = 2.000 \\\\ \\boldsymbol{\\Sigma} &= \\begin{bmatrix} 3.333 & 2.000 \\\\ 2.000 & 1.333 \\end{bmatrix} \\end{aligned}'
            },
            {
              step: 'Step 2: Solve Characteristic Equation det(Σ - λI) = 0 for Eigenvalues',
              heading: 'Calculate total spread preserved along principal axes',
              latex: '\\begin{aligned} \\operatorname{Tr}(\\boldsymbol{\\Sigma}) &= 3.333 + 1.333 = 4.667, \\quad \\det(\\boldsymbol{\\Sigma}) = (3.333)(1.333) - (2.0)^2 = 4.444 - 4.0 = 0.444 \\\\ \\lambda^2 &- 4.667 \\lambda + 0.444 = 0 \\implies \\lambda = \\frac{4.667 \\pm \\sqrt{4.667^2 - 4(0.444)}}{2} \\\\ \\lambda_1 &\\approx \\mathbf{4.570}, \\quad \\lambda_2 \\approx \\mathbf{0.097} \\end{aligned}'
            },
            {
              step: 'Step 3: Compute Explained Variance Ratio for PC1 and PC2',
              heading: 'Determine percentage of total information retained in 1D',
              latex: '\\begin{aligned} \\text{Total Variance} &= \\lambda_1 + \\lambda_2 = 4.570 + 0.097 = 4.667 \\\\ \\text{PC1 Variance Ratio} &= \\frac{4.570}{4.667} = \\mathbf{97.9\\%} \\\\ \\text{PC2 Variance Ratio} &= \\frac{0.097}{4.667} = \\mathbf{2.1\\%} \\end{aligned}'
            },
            {
              step: 'Step 4: 1D Subspace Projection of Point (2, 1)',
              heading: 'Project point onto unit eigenvector v_1 ≈ [0.851, 0.526]^T',
              latex: 'z_1 = \\mathbf{x} \\cdot \\mathbf{v}_1 = 2(0.851) + 1(0.526) = 1.702 + 0.526 = \\mathbf{2.228}'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Perpendicular Reconstruction vs Vertical Regression Error',
          tag: 'Objective Discrepancy',
          setup: 'Compare PCA on "Linear + Noise" against Linear Regression in Duel Mode or inspect projection lines.',
          whatBreaks: 'Linear Regression minimizes vertical error ($y_i - \\hat{y}_i$), whereas PCA minimizes shortest perpendicular (orthogonal) distance.',
          whyItBreaks: 'Linear Regression assumes $x$ is fixed without error and only $y$ contains noise. PCA treats $x$ and $y$ symmetrically as noisy coordinate observations, finding the axis that minimizes total orthogonal Euclidean distance to the line.'
        },
        {
          title: 'Isotropic Circular Data (Spherical Symmetry Collapse)',
          tag: 'Eigenvalue Degeneracy',
          setup: 'Select "3 Cluster Blobs" or place points in an evenly spaced circular ring around the origin.',
          whatBreaks: 'Both eigenvalues become equal ($\\lambda_1 \\approx \\lambda_2$), causing explained variance ratio to split 50% / 50%. The component axes spin arbitrarily when adding a single point.',
          whyItBreaks: 'When data has isotropic covariance ($\\boldsymbol{\\Sigma} \\approx \\sigma^2 \\mathbf{I}$), variance is uniform in all directions. The eigenspace is degenerate; any orthogonal coordinate frame serves as a valid eigenbasis, so there is no unique principal direction.'
        }
      ],
      code: {
        filename: 'principal_component_analysis.py',
        snippet: `import numpy as np
from sklearn.decomposition import PCA

# 1. Pure NumPy Vectorized PCA (2D to 1D)
class PurePCA:
    def __init__(self, n_components: int = 1):
        self.n_components = n_components
        self.mean = None
        self.components = None
        self.explained_variance_ratio = None

    def fit(self, X: np.ndarray):
        N = len(X)
        self.mean = np.mean(X, axis=0)
        X_centered = X - self.mean
        
        # Sample covariance matrix
        cov = np.cov(X_centered, rowvar=False, ddof=1)
        
        # Eigendecomposition
        eigenvalues, eigenvectors = np.linalg.eigh(cov)
        
        # Sort in descending order
        idx = np.argsort(eigenvalues)[::-1]
        sorted_vals = eigenvalues[idx]
        sorted_vecs = eigenvectors[:, idx]
        
        total_var = np.sum(sorted_vals)
        self.explained_variance_ratio = sorted_vals / total_var if total_var > 0 else np.array([1.0, 0.0])
        self.components = sorted_vecs[:, :self.n_components]
        return self

    def transform(self, X: np.ndarray) -> np.ndarray:
        return np.dot(X - self.mean, self.components)

# 2. Scikit-Learn Verification
if __name__ == "__main__":
    X = np.array([[-3.1, -2.4], [-1.5, -0.8], [0.2, 1.1], [1.8, 2.9], [3.4, 4.2]])
    
    pca = PurePCA(n_components=1).fit(X)
    print("NumPy PC1 Vector:  ", pca.components.ravel().round(4))
    print(f"NumPy PC1 Variance: {pca.explained_variance_ratio[0] * 100:.2f}%")
    
    sk_pca = PCA(n_components=1).fit(X)
    print("Scikit PC1 Vector: ", sk_pca.components_[0].round(4))
    print(f"Scikit PC1 Variance: {sk_pca.explained_variance_ratio_[0] * 100:.2f}%")`
      },
      complexity: [
        {
          stage: 'Training (Covariance Eigendecomposition)',
          time: '$\\mathcal{O}(N D^2 + D^3)$',
          space: '$\\mathcal{O}(D^2)$',
          notes: 'Computing $D \\times D$ covariance takes $N D^2$; symmetric eigendecomposition takes $D^3$.'
        },
        {
          stage: 'Prediction (Projecting to K Components)',
          time: '$\\mathcal{O}(N \\cdot D \\cdot K)$',
          space: '$\\mathcal{O}(N \\cdot K)$',
          notes: 'Dense matrix multiplication projecting $N$ centered samples onto $K$ principal axes.'
        }
      ],
      faq: [
        {
          q: 'How does PCA differ from Linear Regression?',
          a: 'Linear regression is a supervised method that minimizes vertical target error $y - \\hat{y}$. PCA is an unsupervised method that treats $x$ and $y$ symmetrically, minimizing perpendicular (orthogonal) geometric distance from data points to the subspace.'
        },
        {
          q: 'Why are principal components always strictly perpendicular to each other?',
          a: 'The sample covariance matrix $\\boldsymbol{\\Sigma}$ is real and symmetric. By the Spectral Theorem, the eigenvectors of any real symmetric matrix corresponding to distinct eigenvalues are guaranteed to be mutually orthogonal ($90^\\circ$).'
        },
        {
          q: 'Why must data be mean-centered before performing PCA?',
          a: 'Without mean-centering, the first principal component would point from the origin $(0, 0)$ toward the center of mass of the data cloud rather than along the axis of maximum internal data spread.'
        },
        {
          q: 'What do the yellow line segments on the canvas represent?',
          a: 'The yellow segments illustrate orthogonal reconstruction errors—the shortest perpendicular distance connecting each 2D point to its projected 1D coordinate on the PC1 axis.'
        }
      ],
      related: [
        {
          id: 'linear_reg',
          name: 'Linear Regression',
          badge: 'Supervised Counterpart',
          reason: 'The supervised counterpart that minimizes vertical error rather than orthogonal geometric distance.'
        },
        {
          id: 'kmeans',
          name: 'K-Means Clustering',
          badge: 'Unsupervised Clustering',
          reason: 'An unsupervised technique that partitions space into discrete cluster centroids rather than continuous projection axes.'
        },
        {
          id: 'naive_bayes',
          name: 'Gaussian Naive Bayes',
          badge: 'Probabilistic Model',
          reason: 'Uses covariance ellipses around classes, which align exactly with principal components when features are decorrelated.'
        }
      ]
    },

    /* ========================================================================
       FOUNDATIONS (BATCH 1)
       ======================================================================== */

    'what-is-a-model': {
      id: 'what-is-a-model',
      title: 'What Is a Model?',
      category: 'Foundations',
      difficulty: 'Beginner',
      summary: 'In machine learning, a model is a parameterized mathematical mapping $f_\\theta(x)$ that transforms observed inputs $x$ into predicted targets $\\hat{y}$. Rather than manually writing hard-coded if-else logic, learning algorithms optimize parameter weights $\\theta = (w, b)$ against training data so that predictions mirror the underlying data-generating process.',
      prerequisites: [
        'Slope-Intercept Equation ($y = mx + b$)',
        'Input Features ($x$) vs. Target Labels ($y$)',
        'Prediction Residuals ($e = y - \\hat{y}$)'
      ],
      math: {
        intro: 'A mathematical model approximates an unknown data-generating function $y = f^*(x) + \\epsilon$ using an adjustable hypothesis function $f_\\theta(x)$. The goal is to discover parameters $\\theta$ that minimize the discrepancy between true targets and model predictions.',
        equations: [
          {
            name: 'Linear Hypothesis Function',
            latex: '\\hat{y}_i = f_\\theta(x_i) = w x_i + b',
            description: 'Computes continuous prediction $\\hat{y}_i$ for input $x_i$, parameterized by slope $w$ (rate of change) and intercept $b$ (baseline offset).',
            canvasConnection: 'The solid orange straight line spanning across the 2D coordinate grid.'
          },
          {
            name: 'Point-Wise Residual (Error)',
            latex: 'e_i = y_i - \\hat{y}_i = y_i - (w x_i + b)',
            description: 'The signed vertical distance between the actual observed point $y_i$ and the hypothesis prediction line.',
            canvasConnection: 'The vertical dashed lines connecting each data dot to the regression line.'
          },
          {
            name: 'Sum of Squared Errors (SSE Cost)',
            latex: 'J(w, b) = \\sum_{i=1}^{N} (y_i - (w x_i + b))^2',
            description: 'Aggregates all individual squared residuals into a single scalar cost metric representing overall goodness-of-fit.',
            canvasConnection: 'The live MSE and R² readouts displayed in the metrics panel below the canvas.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Manual Parameter Evaluation & Error Calculation)',
          description: 'Let us evaluate how a linear hypothesis model $\\hat{y} = 1.2x + 0.5$ predicts targets for three sample data points: $P_1(1, 2)$, $P_2(2, 3)$, and $P_3(3, 5)$.',
          points: [
            { x: 1, y: 2 },
            { x: 2, y: 3 },
            { x: 3, y: 5 }
          ],
          steps: [
            {
              step: 'Step 1: Compute Hypothesis Predictions',
              heading: 'Evaluate $\\hat{y}_i = 1.2x_i + 0.5$ for each input point',
              latex: '\\hat{y}_1 = 1.2(1) + 0.5 = 1.7, \\quad \\hat{y}_2 = 1.2(2) + 0.5 = 2.9, \\quad \\hat{y}_3 = 1.2(3) + 0.5 = 4.1'
            },
            {
              step: 'Step 2: Compute Residual Errors',
              heading: 'Calculate signed residuals $e_i = y_i - \\hat{y}_i$',
              latex: 'e_1 = 2 - 1.7 = +0.3, \\quad e_2 = 3 - 2.9 = +0.1, \\quad e_3 = 5 - 4.1 = +0.9'
            },
            {
              step: 'Step 3: Calculate Squared Errors',
              heading: 'Square each individual residual to eliminate signs and penalize larger gaps',
              latex: 'e_1^2 = (0.3)^2 = 0.09, \\quad e_2^2 = (0.1)^2 = 0.01, \\quad e_3^2 = (0.9)^2 = 0.81'
            },
            {
              step: 'Step 4: Aggregate SSE and MSE',
              heading: 'Sum squared errors and divide by $N=3$ to obtain Mean Squared Error',
              latex: '\\text{SSE} = 0.09 + 0.01 + 0.81 = 0.91, \\quad \\text{MSE} = \\frac{0.91}{3} \\approx 0.3033'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Force a Linear Hypothesis onto Circular Data',
          setup: 'Switch the Dataset dropdown from "Linear Trend" to "Circular Pattern".',
          whatBreaks: 'The straight line cuts through the center of the ring, yielding poor $R^2 \\le 0$ and high residuals across all points.',
          whyItBreaks: 'A linear model enforces an inductive bias of planarity and monotonicity ($y = wx + b$), whereas a circle is non-linear and not even a function (multiple $y$ values exist for a single $x$).'
        },
        {
          title: 'Zero-Slope Degeneracy (Constant Mean Predictor)',
          setup: 'Drag the Slope slider ($w$) to exactly 0.0 and Intercept ($b$) to 0.3.',
          whatBreaks: 'The model degenerates into a flat horizontal line $\\hat{y} = b$, completely unresponsive to variations in input $x$.',
          whyItBreaks: 'When $\\frac{\\partial \\hat{y}}{\\partial x} = w = 0$, the input feature $x$ is multiplied by zero, discarding all predictive signal and predicting the constant baseline $b = \\bar{y}$, yielding $R^2 = 0$.'
        }
      ],
      code: {
        filename: 'what_is_a_model.py',
        snippet: `import numpy as np

# 1. Define Model Parameters (Hypothesis: y_hat = w * x + b)
class LinearModel:
    def __init__(self, w: float = 1.2, b: float = 0.5):
        self.w = w
        self.b = b
        
    def predict(self, x: np.ndarray) -> np.ndarray:
        return self.w * x + self.b
        
    def evaluate(self, x: np.ndarray, y: np.ndarray):
        y_hat = self.predict(x)
        residuals = y - y_hat
        sse = np.sum(residuals ** 2)
        mse = np.mean(residuals ** 2)
        r2 = 1.0 - (sse / np.sum((y - np.mean(y)) ** 2))
        return {"predictions": y_hat, "residuals": residuals, "mse": mse, "r2": r2}

# 2. Trace on Fixed Sample Points
if __name__ == "__main__":
    X = np.array([1.0, 2.0, 3.0])
    y = np.array([2.0, 3.0, 5.0])
    
    model = LinearModel(w=1.2, b=0.5)
    metrics = model.evaluate(X, y)
    
    print("Predictions:", np.round(metrics["predictions"], 2))
    print("Residuals:  ", np.round(metrics["residuals"], 2))
    print(f"Mean Squared Error (MSE): {metrics['mse']:.4f}")
    print(f"Coefficient of Det. (R²): {metrics['r2']:.4f}")`
      },
      complexity: [
        {
          stage: 'Forward Prediction (Inference)',
          time: '$\\mathcal{O}(1)$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Requires exactly one scalar multiplication and one addition: $\\hat{y} = w x + b$.'
        },
        {
          stage: 'Dataset Loss Evaluation',
          time: '$\\mathcal{O}(N)$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Single pass over $N$ observations to accumulate prediction residuals and squared errors.'
        }
      ],
      faq: [
        {
          q: 'What is the precise difference between a parameter and a hyperparameter?',
          a: 'Parameters (such as weights $w$ and bias $b$) are learned directly from training data by the optimization algorithm. Hyperparameters (such as learning rate, polynomial degree, or batch size) are external configuration settings chosen prior to training that govern the learning process itself.'
        },
        {
          q: 'Why can a model with zero error still perform terribly in real life?',
          a: 'A model that achieves zero training error may have simply memorized the specific training examples (overfitting) rather than learning the underlying rule. When exposed to new, unseen test data, its predictions can fluctuate erratically.'
        },
        {
          q: 'Can the Coefficient of Determination ($R^2$) ever be negative?',
          a: 'Yes. $R^2 = 1 - \\frac{\\text{SSE}}{\\text{SST}}$. A baseline model predicting the sample mean $\\bar{y}$ has $R^2 = 0$. If a chosen slope and intercept produce predictions that are farther from the true points than the mean line is, SSE exceeds SST, yielding $R^2 < 0$.'
        }
      ],
      related: [
        {
          id: 'loss-functions',
          name: 'Loss Functions (MSE vs. MAE)',
          badge: 'Next Step',
          reason: 'Learn how different mathematical loss formulas quantify model error and handle anomalous outliers.'
        },
        {
          id: 'linear-regression',
          name: 'Linear Regression (Studio)',
          badge: 'Studio Engine',
          reason: 'Explore the full interactive 2D regression engine with ordinary least squares and gradient descent.'
        },
        {
          id: 'gradient-descent',
          name: 'Gradient Descent',
          badge: 'Optimization',
          reason: 'Discover how models automatically update their slope and intercept by stepping down the loss surface.'
        }
      ]
    },

    'loss-functions': {
      id: 'loss-functions',
      title: 'Loss Functions (MSE vs. MAE)',
      category: 'Foundations',
      difficulty: 'Beginner',
      summary: 'A loss function converts prediction errors into a single scalar penalty to be minimized. The choice between Mean Squared Error ($L_2$ / MSE) and Mean Absolute Error ($L_1$ / MAE) fundamentally dictates a model\'s sensitivity to extreme outliers and the mathematical behavior of its optimization landscape.',
      prerequisites: [
        'Prediction Residuals ($e_i = y_i - \\hat{y}_i$)',
        'Absolute Value Function ($|x|$)',
        'Derivative of Quadratic vs. Linear Penalties'
      ],
      math: {
        intro: 'Loss functions define the objective landscape that optimization algorithms navigate. Minimizing Mean Squared Error aligns the model with the conditional mean $\\mathbb{E}[Y|X]$, whereas minimizing Mean Absolute Error aligns it with the conditional median.',
        equations: [
          {
            name: 'Mean Squared Error (L2 / Quadratic Loss)',
            latex: 'L_{\\text{MSE}}(y, \\hat{y}) = \\frac{1}{N} \\sum_{i=1}^{N} (y_i - \\hat{y}_i)^2',
            description: 'Squares each residual. Doubling the distance quadruples the penalty, forcing the model to prioritize fitting distant outliers.',
            canvasConnection: 'The blue residual bars scaling quadratically in height and area when MSE is selected.'
          },
          {
            name: 'Mean Absolute Error (L1 / Linear Loss)',
            latex: 'L_{\\text{MAE}}(y, \\hat{y}) = \\frac{1}{N} \\sum_{i=1}^{N} |y_i - \\hat{y}_i|',
            description: 'Takes absolute value of each residual. Penalties scale linearly, providing robust immunity against isolated data contamination.',
            canvasConnection: 'The orange residual bars scaling with uniform linear proportionality when MAE is selected.'
          },
          {
            name: 'Loss Gradient Dynamics',
            latex: '\\frac{\\partial L_{\\text{MSE}}}{\\partial \\hat{y}_i} = -\\frac{2}{N}(y_i - \\hat{y}_i), \\quad \\frac{\\partial L_{\\text{MAE}}}{\\partial \\hat{y}_i} = -\\frac{1}{N}\\text{sign}(y_i - \\hat{y}_i)',
            description: 'The MSE gradient scales proportionally with error size, whereas MAE produces a constant unit push $\\pm 1$ regardless of outlier distance.',
            canvasConnection: 'The dynamic loss comparison bar charts showing MSE soaring exponentially as the outlier moves.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Outlier Sensitivity: MSE vs. MAE Calculation)',
          description: 'Given 4 observed targets $y = [2, 3, 4, 10]$ containing 1 extreme outlier ($y_4 = 10$) and a baseline prediction $\\hat{y} = 3$, let us compute MSE vs. MAE.',
          points: [
            'y_1 = 2 (inlier)',
            'y_2 = 3 (inlier)',
            'y_3 = 4 (inlier)',
            'y_4 = 10 (extreme outlier)'
          ],
          steps: [
            {
              step: 'Step 1: Compute Individual Residuals',
              heading: 'Calculate $e_i = y_i - \\hat{y}$ with baseline prediction $\\hat{y} = 3$',
              latex: 'e_1 = 2 - 3 = -1, \\quad e_2 = 3 - 3 = 0, \\quad e_3 = 4 - 3 = +1, \\quad e_4 = 10 - 3 = +7'
            },
            {
              step: 'Step 2: Compute Squared Residuals for MSE',
              heading: 'Square residuals: notice how the outlier term $(+7)^2 = 49$ dominates',
              latex: 'e_1^2 = (-1)^2 = 1, \\quad e_2^2 = 0^2 = 0, \\quad e_3^2 = 1^2 = 1, \\quad e_4^2 = 7^2 = 49'
            },
            {
              step: 'Step 3: Calculate Mean Squared Error (MSE)',
              heading: 'Sum squared terms and divide by $N=4$',
              latex: 'L_{\\text{MSE}} = \\frac{1 + 0 + 1 + 49}{4} = \\frac{51}{4} = 12.75 \\quad (\\text{Outlier accounts for } \\frac{49}{51} \\approx 96.1\\% \\text{ of total loss!})'
            },
            {
              step: 'Step 4: Calculate Mean Absolute Error (MAE)',
              heading: 'Take absolute values $|e_i|$ and compute the average',
              latex: '|e| = [1, 0, 1, 7] \\implies L_{\\text{MAE}} = \\frac{1 + 0 + 1 + 7}{4} = \\frac{9}{4} = 2.25 \\quad (\\text{Outlier contributes } \\frac{7}{9} \\approx 77.8\\%)'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Extreme Outlier Drag (MSE Explosion)',
          setup: 'Drag the Outlier Y Position slider from 1.8 to 10.0.',
          whatBreaks: 'Under MSE, total loss spikes parabolically from ~1.2 to over 25.0, forcing any optimal fitted line to swivel heavily toward the outlier.',
          whyItBreaks: 'Quadratic penalization $(10 - \\hat{y})^2$ squares the distance. MSE corresponds to maximum likelihood estimation under a Gaussian noise assumption, which assigns negligible probability to heavy-tailed outliers.'
        },
        {
          title: 'Zero Gradient Discontinuity under MAE',
          setup: 'Adjust predictions so they land exactly on target data points ($y_i = \\hat{y}_i$).',
          whatBreaks: 'Standard gradient descent solvers oscillate back and forth across the optimum without settling into exact zero.',
          whyItBreaks: 'The derivative of $|x|$ is discontinuous at $x = 0$ (jumping abruptly from $-1$ to $+1$). Optimizing MAE requires subgradient methods or smooth approximations like Huber Loss.'
        }
      ],
      code: {
        filename: 'loss_functions.py',
        snippet: `import numpy as np

def compute_losses(y_true: np.ndarray, y_pred: np.ndarray):
    residuals = y_true - y_pred
    mse = np.mean(residuals ** 2)
    mae = np.mean(np.abs(residuals))
    rmse = np.sqrt(mse)
    return {"residuals": residuals, "mse": mse, "mae": mae, "rmse": rmse}

# Demonstrate Outlier Sensitivity
if __name__ == "__main__":
    y_normal = np.array([2.0, 3.0, 4.0, 3.5])
    y_outlier = np.array([2.0, 3.0, 4.0, 10.0]) # 10.0 is an outlier
    y_pred = np.full(4, 3.0)

    clean_losses = compute_losses(y_normal, y_pred)
    outlier_losses = compute_losses(y_outlier, y_pred)

    print("--- Clean Dataset ---")
    print(f"MSE: {clean_losses['mse']:.2f} | MAE: {clean_losses['mae']:.2f}")

    print("\\n--- Dataset with Single Outlier ---")
    print(f"MSE: {outlier_losses['mse']:.2f} (Exploded {outlier_losses['mse']/clean_losses['mse']:.1f}x)")
    print(f"MAE: {outlier_losses['mae']:.2f} (Increased {outlier_losses['mae']/clean_losses['mae']:.1f}x)")`
      },
      complexity: [
        {
          stage: 'Loss Evaluation',
          time: '$\\mathcal{O}(N)$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Requires a single pass over $N$ observations to accumulate squared or absolute residuals.'
        },
        {
          stage: 'Gradient Vector Computation',
          time: '$\\mathcal{O}(N)$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Element-wise subtraction and scaling for MSE; sign function evaluation for MAE.'
        }
      ],
      faq: [
        {
          q: 'Why does minimizing MSE produce the mean while MAE produces the median?',
          a: 'Taking the derivative of $\\sum (y_i - c)^2$ with respect to $c$ and setting to zero yields $\\sum -2(y_i - c) = 0 \\implies c = \\frac{1}{N}\\sum y_i$ (sample mean). Taking the subgradient of $\\sum |y_i - c|$ sets the number of points above $c$ equal to the number below $c$, which defines the sample median.'
        },
        {
          q: 'What is Huber Loss and when should I use it?',
          a: 'Huber loss is a hybrid that acts quadratically ($L_2$) for small errors $|e| \\le \\delta$ and linearly ($L_1$) for large errors $|e| > \\delta$. It provides both smooth differentiability at zero and robust resistance against severe outliers.'
        },
        {
          q: 'Why can\'t we use Mean Absolute Error for training standard neural networks with OLS?',
          a: 'MAE has a constant gradient magnitude of $\\pm 1$. Near the minimum, steps do not automatically shrink as they do with MSE, causing gradient descent to bounce across the minimum rather than smoothly converging.'
        }
      ],
      related: [
        {
          id: 'what-is-a-model',
          name: 'What Is a Model?',
          badge: 'Prerequisite',
          reason: 'Review the fundamentals of hypothesis functions, parameter weights, and residual errors.'
        },
        {
          id: 'gradient-descent',
          name: 'Gradient Descent',
          badge: 'Optimization',
          reason: 'See how loss derivatives steer parameter updates down 2D contour surfaces.'
        },
        {
          id: 'linear-regression',
          name: 'Linear Regression (Studio)',
          badge: 'Studio Engine',
          reason: 'Observe how ordinary least squares minimizes the sum of squared vertical residuals.'
        }
      ]
    },

    'gradient-descent': {
      id: 'gradient-descent',
      title: 'Gradient Descent',
      category: 'Foundations',
      difficulty: 'Intermediate',
      summary: 'Gradient Descent is the universal first-order optimization engine of machine learning. By evaluating the analytical gradient vector $\\nabla J(\\theta)$—which points along the direction of steepest loss ascent—the algorithm iteratively updates parameter weights in the exact opposite direction, stepping downhill toward local or global loss minima.',
      prerequisites: [
        'Partial Derivatives ($\\frac{\\partial J}{\\partial w}, \\frac{\\partial J}{\\partial b}$)',
        'Gradient Vector ($\\nabla J$)',
        'Learning Rate / Step Size ($\\alpha$)'
      ],
      math: {
        intro: 'On any continuously differentiable loss surface $J(\\theta)$, moving in the direction of the negative gradient $-\\nabla J(\\theta)$ guarantees a decrease in loss for an appropriately chosen learning rate $\\alpha > 0$.',
        equations: [
          {
            name: 'Parameter Update Rule',
            latex: '\\theta_{t+1} = \\theta_t - \\alpha \\nabla J(\\theta_t)',
            description: 'Iteratively refines parameter vector $\\theta = [w, b]^T$ by subtracting the gradient scaled by step size $\\alpha$.',
            canvasConnection: 'The trajectory path of dots stepping down the 2D contour bowl toward the global minimum.'
          },
          {
            name: 'Quadratic Loss Surface',
            latex: 'J(w, b) = c_1 (w - w^*)^2 + c_2 (b - b^*)^2',
            description: 'Forms an elliptical valley centered at $(w^*, b^*)$. The eccentricity ratio $c_1/c_2$ defines the surface condition number.',
            canvasConnection: 'The colored concentric elliptical level curves with the yellow star at $(w^*, b^*)$.'
          },
          {
            name: 'Analytical Gradient Vector',
            latex: '\\nabla J(w, b) = \\begin{bmatrix} 2 c_1 (w - w^*) \\\\ 2 c_2 (b - b^*) \\end{bmatrix}',
            description: 'The gradient vector is strictly orthogonal (perpendicular) to the contour level curve at every point in parameter space.',
            canvasConnection: 'The step direction taken by each segment, aiming inward toward the valley center.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (2-Step Gradient Descent Calculation on Quadratic Bowl)',
          description: 'Given surface $J(w, b) = 1.0(w - 1.0)^2 + 2.0(b - 2.0)^2$ with global minimum at $(1.0, 2.0)$, learning rate $\\alpha = 0.2$, and initial point $(w_0, b_0) = (0.0, 0.0)$.',
          points: [
            'Initial: (w_0, b_0) = (0.0, 0.0)',
            'Learning rate: \\alpha = 0.2',
            'Minimum: (w^*, b^*) = (1.0, 2.0)'
          ],
          steps: [
            {
              step: 'Step 1: Compute Initial Loss at (0.0, 0.0)',
              heading: 'Evaluate cost function $J(0, 0)$',
              latex: 'J(0, 0) = 1.0(0 - 1)^2 + 2.0(0 - 2)^2 = 1.0(1) + 2.0(4) = 1.0 + 8.0 = 9.0'
            },
            {
              step: 'Step 2: Compute Gradient Vector at (0.0, 0.0)',
              heading: 'Evaluate partial derivatives $\\frac{\\partial J}{\\partial w}$ and $\\frac{\\partial J}{\\partial b}$',
              latex: '\\frac{\\partial J}{\\partial w} = 2(1.0)(0 - 1) = -2.0, \\quad \\frac{\\partial J}{\\partial b} = 2(2.0)(0 - 2) = -8.0 \\implies \\nabla J = \\begin{bmatrix} -2.0 \\\\ -8.0 \\end{bmatrix}'
            },
            {
              step: 'Step 3: Perform Update 1 (Yielding $\\theta_1$)',
              heading: 'Apply $\\theta_1 = \\theta_0 - \\alpha \\nabla J(\\theta_0)$ and evaluate new loss',
              latex: 'w_1 = 0 - 0.2(-2.0) = 0.4, \\quad b_1 = 0 - 0.2(-8.0) = 1.6 \\implies J(0.4, 1.6) = 1.0(0.4 - 1)^2 + 2.0(1.6 - 2)^2 = 0.36 + 0.32 = 0.68'
            },
            {
              step: 'Step 4: Perform Update 2 (Yielding $\\theta_2$)',
              heading: 'Evaluate gradient at $(0.4, 1.6)$ and take second step',
              latex: '\\nabla J(0.4, 1.6) = \\begin{bmatrix} 2(0.4 - 1) \\\\ 4(1.6 - 2) \\end{bmatrix} = \\begin{bmatrix} -1.2 \\\\ -1.6 \\end{bmatrix} \\implies w_2 = 0.4 - 0.2(-1.2) = 0.64, \\; b_2 = 1.6 - 0.2(-1.6) = 1.92'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Overshooting & Numerical Divergence',
          setup: 'Increase the Learning Rate slider to $\\alpha \\ge 1.15$ with 20 iterations.',
          whatBreaks: 'The trajectory path oscillates wildly across the canyon walls with expanding amplitude; loss grows exponentially to infinity (NaN).',
          whyItBreaks: 'When learning rate exceeds $\\frac{2}{\\lambda_{\\max}}$ (where $\\lambda_{\\max}$ is the maximum eigenvalue of the Hessian matrix), the step overshoots the opposite valley slope farther than the starting distance, causing instability.'
        },
        {
          title: 'Sluggish Stagnation via Tiny Step Size',
          setup: 'Lower the Learning Rate slider to $\\alpha = 0.02$.',
          whatBreaks: 'The trajectory moves at a crawl, covering less than 15% of the distance to the minimum after 20 iterations.',
          whyItBreaks: 'Step displacement $\\Delta \\theta = -\\alpha \\nabla J$ is directly proportional to $\\alpha$. When $\\alpha$ is too small, gradients diminish near the floor, requiring thousands of redundant steps.'
        }
      ],
      code: {
        filename: 'gradient_descent.py',
        snippet: `import numpy as np

def run_gradient_descent(w_start=0.0, b_start=0.0, lr=0.2, iterations=15):
    # Loss: J(w, b) = 1.0 * (w - 1.0)^2 + 2.0 * (b - 2.0)^2
    w, b = w_start, b_start
    history = []
    
    for i in range(iterations):
        loss = 1.0 * (w - 1.0)**2 + 2.0 * (b - 2.0)**2
        grad_w = 2.0 * 1.0 * (w - 1.0)
        grad_b = 2.0 * 2.0 * (b - 2.0)
        
        history.append((w, b, loss))
        w -= lr * grad_w
        b -= lr * grad_b
        
    return history

if __name__ == "__main__":
    traj = run_gradient_descent(lr=0.2, iterations=6)
    print("Iter |    w    |    b    |   Loss")
    print("---------------------------------")
    for i, (w, b, loss) in enumerate(traj):
        print(f"{i:4d} | {w:7.4f} | {b:7.4f} | {loss:7.4f}")`
      },
      complexity: [
        {
          stage: 'Iteration Step',
          time: '$\\mathcal{O}(D)$',
          space: '$\\mathcal{O}(D)$',
          notes: 'Element-wise vector subtraction and scaling across $D$ parameter dimensions.'
        },
        {
          stage: 'Full Batch Gradient Evaluation',
          time: '$\\mathcal{O}(N \\cdot D)$',
          space: '$\\mathcal{O}(D)$',
          notes: 'Requires computing and summing prediction errors across all $N$ data points.'
        }
      ],
      faq: [
        {
          q: 'Why is the gradient vector perpendicular to the contour curves?',
          a: 'A contour line represents points of constant loss ($J(\\theta) = C$). Moving along a contour line produces zero change in loss (directional derivative is 0). Because the directional derivative is the dot product $\\nabla J \\cdot u = 0$, the gradient must be perpendicular to the tangent of the contour.'
        },
        {
          q: 'What is the difference between Batch, Stochastic (SGD), and Mini-Batch Gradient Descent?',
          a: 'Batch Gradient Descent computes gradients using the entire dataset ($N$ points) per step. Stochastic Gradient Descent (SGD) computes gradients using 1 random point, making steps noisy but ultra-fast. Mini-Batch Gradient Descent strikes the ideal balance by using small batches (e.g., 32–256 points).'
        },
        {
          q: 'Can standard Gradient Descent get trapped in local minima?',
          a: 'For convex surfaces (like linear and logistic regression), all local minima are global minima. For non-convex deep neural networks, saddle points and plateaus are far more common hazards than true sub-optimal local minima.'
        }
      ],
      related: [
        {
          id: 'optimizers',
          name: 'Optimizers (SGD · Momentum · Adam)',
          badge: 'Advanced Optimization',
          reason: 'See how momentum and adaptive learning rates overcome narrow ravines and flat saddle points.'
        },
        {
          id: 'loss-functions',
          name: 'Loss Functions (MSE vs. MAE)',
          badge: 'Prerequisite',
          reason: 'Understand the error surfaces that gradient descent navigates.'
        },
        {
          id: 'linear-regression',
          name: 'Linear Regression (Studio)',
          badge: 'Studio Engine',
          reason: 'Watch gradient descent rotate and translate the regression line in real time.'
        }
      ]
    },

    'optimizers': {
      id: 'optimizers',
      title: 'Optimizers (SGD · Momentum · Adam)',
      category: 'Foundations',
      difficulty: 'Intermediate',
      summary: 'Advanced optimizers enhance vanilla Gradient Descent with internal memory mechanisms. Momentum accelerates descent through high-curvature ravines using physical inertia; RMSProp scales step sizes inversely by running gradient magnitudes; and Adam (Adaptive Moment Estimation) unites both into the dominant optimizer for deep learning.',
      prerequisites: [
        'Gradient Descent ($\\theta \\leftarrow \\theta - \\alpha \\nabla J$)',
        'Exponentially Weighted Moving Averages (EMA)',
        'Ill-Conditioned Ravines & Saddle Points'
      ],
      math: {
        intro: 'Standard SGD struggles on ill-conditioned surfaces where gradients along one axis are dramatically steeper than another. Modern optimizers maintain running first and second moment statistics to dampen oscillations and accelerate progress.',
        equations: [
          {
            name: 'Momentum (Inertia Accumulation)',
            latex: 'v_t = \\beta v_{t-1} + (1 - \\beta) g_t, \\quad \\theta_{t+1} = \\theta_t - \\alpha v_t',
            description: 'Maintains velocity vector $v_t$ with friction factor $\\beta \\approx 0.9$. Cancels out oscillating vertical forces while compounding horizontal progress.',
            canvasConnection: 'The orange trajectory slicing cleanly down the narrow ravine while vanilla SGD bounces.'
          },
          {
            name: 'RMSProp (Root Mean Square Scaling)',
            latex: 's_t = \\gamma s_{t-1} + (1 - \\gamma) g_t^2, \\quad \\theta_{t+1} = \\theta_t - \\frac{\\alpha}{\\sqrt{s_t} + \\epsilon} g_t',
            description: 'Normalizes steps by running variance $s_t$, automatically shrinking steps in steep directions and amplifying steps in flat directions.',
            canvasConnection: 'The green trajectory taking balanced diagonal steps across high-curvature contours.'
          },
          {
            name: 'Adam (Adaptive Moment Estimation)',
            latex: 'm_t = \\beta_1 m_{t-1} + (1 - \\beta_1) g_t, \\; v_t = \\beta_2 v_{t-1} + (1 - \\beta_2) g_t^2, \\; \\theta_{t+1} = \\theta_t - \\frac{\\alpha}{\\sqrt{\\hat{v}_t} + \\epsilon} \\hat{m}_t',
            description: 'Combines 1st-moment velocity $m_t$ and 2nd-moment variance $v_t$ with bias-correction factors $\\hat{m}_t, \\hat{v}_t$.',
            canvasConnection: 'The purple path racing smoothly to the global minimum on both ravine and saddle landscapes.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Momentum vs. Vanilla SGD Acceleration Calculation)',
          description: 'Let us trace two consecutive steps with constant positive gradient $g_1 = g_2 = 4.0$, comparing Vanilla SGD against Momentum with $\\beta = 0.9$ and learning rate $\\alpha = 0.1$, starting at $\\theta_0 = 10.0$.',
          points: [
            'Initial: \\theta_0 = 10.0',
            'Gradient: g_1 = 4.0, g_2 = 4.0',
            'Learning rate: \\alpha = 0.1',
            'Momentum: \\beta = 0.9, v_0 = 0'
          ],
          steps: [
            {
              step: 'Step 1: Vanilla SGD Step 1 & Step 2',
              heading: 'Compute updates with constant step size $\\Delta = \\alpha g = 0.4$',
              latex: '\\theta_1^{\\text{SGD}} = 10.0 - 0.1(4.0) = 9.6, \\quad \\theta_2^{\\text{SGD}} = 9.6 - 0.1(4.0) = 9.2 \\quad (\\text{fixed displacement } \\Delta = 0.40)'
            },
            {
              step: 'Step 2: Momentum Step 1 (Physics Update $v_t = \\beta v_{t-1} + g_t$)',
              heading: 'Accumulate first velocity component and update parameter',
              latex: 'v_1 = 0.9(0) + 4.0 = 4.0 \\implies \\theta_1^{\\text{Mom}} = 10.0 - 0.1(4.0) = 9.6'
            },
            {
              step: 'Step 3: Momentum Step 2 (Velocity Acceleration)',
              heading: 'Add second gradient to stored momentum: velocity compounds!',
              latex: 'v_2 = 0.9(4.0) + 4.0 = 3.6 + 4.0 = 7.6 \\implies \\theta_2^{\\text{Mom}} = 9.6 - 0.1(7.6) = 9.6 - 0.76 = 8.84'
            },
            {
              step: 'Step 4: Displacement Comparison',
              heading: 'Compare forward progress made on step 2',
              latex: '\\Delta_{\\text{SGD}} = 0.40, \\quad \\Delta_{\\text{Mom}} = 0.76 \\implies 1.9\\times \\text{ faster acceleration along consistent gradient direction!}'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Stall Vanilla SGD on Flat Saddle Point',
          setup: 'Switch Surface dropdown from "Narrow Ravine" to "Saddle Point".',
          whatBreaks: 'Vanilla SGD (blue) freezes completely at the flat zero-gradient saddle plateau; Momentum (orange) and Adam (purple) cruise right through.',
          whyItBreaks: 'At a saddle point, $\\nabla J \\approx 0$, causing vanilla step $-\\alpha \\nabla J$ to vanish. Optimizers with momentum retain stored velocity $v_{t-1}$ from earlier slopes, propelling them past zero-gradient traps.'
        },
        {
          title: 'Ravine Wall Oscillation under High Learning Rate',
          setup: 'Select Narrow Ravine with Base LR set to 0.25.',
          whatBreaks: 'Vanilla SGD bounces frantically between the steep vertical canyon walls without making forward progress down the horizontal valley.',
          whyItBreaks: 'The vertical gradient is 20× steeper than the horizontal gradient. Without coordinate variance normalization (RMSProp/Adam), vertical updates dominate and induce transverse instability.'
        }
      ],
      code: {
        filename: 'optimizers.py',
        snippet: `import numpy as np

class OptimizerComparison:
    def __init__(self, lr=0.1, beta1=0.9, beta2=0.999, eps=1e-8):
        self.lr = lr
        self.b1, self.b2 = beta1, beta2
        self.eps = eps
        
    def step_sgd(self, theta, grad):
        return theta - self.lr * grad
        
    def step_momentum(self, theta, grad, v):
        v = self.b1 * v + grad
        theta = theta - self.lr * v
        return theta, v
        
    def step_adam(self, theta, grad, m, v, t):
        m = self.b1 * m + (1.0 - self.b1) * grad
        v = self.b2 * v + (1.0 - self.b2) * (grad ** 2)
        m_hat = m / (1.0 - self.b1 ** t)
        v_hat = v / (1.0 - self.b2 ** t)
        theta = theta - self.lr * m_hat / (np.sqrt(v_hat) + self.eps)
        return theta, m, v

if __name__ == "__main__":
    opt = OptimizerComparison(lr=0.1)
    theta_sgd = 10.0
    theta_mom, v_mom = 10.0, 0.0
    
    # 2 steps with constant gradient = 4.0
    for t in [1, 2]:
        theta_sgd = opt.step_sgd(theta_sgd, 4.0)
        theta_mom, v_mom = opt.step_momentum(theta_mom, 4.0, v_mom)
        print(f"Step {t} -> SGD: {theta_sgd:.2f} | Momentum: {theta_mom:.2f}")`
      },
      complexity: [
        {
          stage: 'Vanilla SGD Step',
          time: '$\\mathcal{O}(D)$',
          space: '$\\mathcal{O}(0)$',
          notes: 'No auxiliary state vectors required.'
        },
        {
          stage: 'Momentum / RMSProp Step',
          time: '$\\mathcal{O}(D)$',
          space: '$\\mathcal{O}(D)$',
          notes: 'Maintains 1 additional vector (velocity $v$ or squared gradient $s$).'
        },
        {
          stage: 'Adam Step',
          time: '$\\mathcal{O}(D)$',
          space: '$\\mathcal{O}(2D)$',
          notes: 'Maintains 2 auxiliary vectors (first moment $m$ and second moment $v$).'
        }
      ],
      faq: [
        {
          q: 'Why are bias correction factors $\\frac{1}{1 - \\beta^t}$ necessary in Adam?',
          a: 'Because $m_0$ and $v_0$ are initialized to zero vectors, their exponentially moving averages are heavily biased toward zero in initial training iterations. Dividing by $1 - \\beta^t$ normalizes for this warm-up period; as $t \\to \\infty$, the term approaches $1$.'
        },
        {
          q: 'Can Adam ever perform worse than SGD with Momentum?',
          a: 'Yes. In computer vision tasks, standard SGD with Nesterov Momentum frequently achieves slightly superior test-set generalization compared to Adam, which can sometimes over-adapt to noisy individual coordinate gradients.'
        },
        {
          q: 'What does the epsilon ($\\epsilon$) constant prevent in adaptive optimizers?',
          a: 'The $\\epsilon$ term (typically $10^{-8}$) is added to the denominator $\\sqrt{v} + \\epsilon$ to prevent division by zero whenever a feature has zero gradient.'
        }
      ],
      related: [
        {
          id: 'gradient-descent',
          name: 'Gradient Descent',
          badge: 'Prerequisite',
          reason: 'Review the base mathematical formulation of gradient-directed parameter updates.'
        },
        {
          id: 'neural-network',
          name: 'Neural Network (MLP)',
          badge: 'Application',
          reason: 'See how modern deep networks rely on Adam to optimize millions of weights simultaneously.'
        },
        {
          id: 'backpropagation',
          name: 'Backpropagation',
          badge: 'Next Step',
          reason: 'Learn how analytical gradients are computed through deep computational graphs.'
        }
      ]
    },

    'overfitting-underfitting': {
      id: 'overfitting-underfitting',
      title: 'Overfitting & Underfitting',
      category: 'Foundations',
      difficulty: 'Beginner',
      summary: 'The fundamental objective of machine learning is generalization—achieving high predictive performance on unseen data rather than merely memorizing the training instances. Underfitting occurs when a model lacks capacity to capture real trends (high bias); overfitting occurs when excessive complexity fits random noise (high variance), creating the classic U-shaped validation error curve.',
      prerequisites: [
        'Polynomial Degree ($d$)',
        'Training vs. Validation Split',
        'Generalization Gap ($L_{\\text{val}} - L_{\\text{train}}$)'
      ],
      math: {
        intro: 'Model complexity controls the trade-off between bias and variance. As polynomial degree $d$ increases, empirical training error drops monotonically while validation error eventually explodes.',
        equations: [
          {
            name: 'Polynomial Basis Hypothesis',
            latex: '\\hat{y} = w_0 + w_1 x + w_2 x^2 + \\dots + w_d x^d = \\sum_{k=0}^{d} w_k x^k',
            description: 'Expands a single 1D feature $x$ into $d$ polynomial powers, enabling linear regression to model arbitrary non-linear curves.',
            canvasConnection: 'The orange fitted curve transforming from a rigid line ($d=1$) to high-frequency oscillations ($d=11$).'
          },
          {
            name: 'Empirical Risk (Train vs. Validation Loss)',
            latex: 'J_{\\text{train}} = \\frac{1}{N_{\\text{tr}}} \\sum_{i=1}^{N_{\\text{tr}}} (y_i - \\hat{y}_i)^2, \\quad J_{\\text{val}} = \\frac{1}{N_{\\text{val}}} \\sum_{j=1}^{N_{\\text{val}}} (y_j - \\hat{y}_j)^2',
            description: 'Training loss measures fit to seen points; validation loss gauges true out-of-sample generalization.',
            canvasConnection: 'The dual error chart showing blue (train) dropping toward 0 while red (validation) curves upward.'
          },
          {
            name: 'Bias-Variance Error Decomposition',
            latex: '\\mathbb{E}[(y - \\hat{y})^2] = \\text{Bias}^2(\\hat{y}) + \\text{Var}(\\hat{y}) + \\sigma^2',
            description: 'Total expected test error equals squared bias (underfitting) plus variance (overfitting) plus irreducible noise $\\sigma^2$.',
            canvasConnection: 'The Generalization Gap readout in the metrics panel below the canvas.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Comparing Underfitting Degree 1 vs. Balanced Degree 2 on Unseen Test Point)',
          description: 'Suppose the true data-generating function is $y = x^2$. We have 3 training points $(0, 0.1)$, $(1, 0.9)$, $(2, 4.2)$ and 1 unseen validation point $(1.5, 2.25)$. Let us compare an underfitting linear model against an optimal quadratic model.',
          points: [
            'Train: (0, 0.1), (1, 0.9), (2, 4.2)',
            'Validation: (1.5, 2.25) [Unseen]'
          ],
          steps: [
            {
              step: 'Step 1: Evaluate Underfit Model (Degree 1: $\\hat{y} = 2.05x - 0.1$)',
              heading: 'Compute training MSE and evaluate prediction at unseen validation point $x_{\\text{val}} = 1.5$',
              latex: '\\text{Train MSE} \\approx 0.18, \\quad \\hat{y}_{\\text{val}} = 2.05(1.5) - 0.1 = 3.075 - 0.1 = 2.975'
            },
            {
              step: 'Step 2: Model 1 Validation Squared Error (High Bias)',
              heading: 'Calculate squared discrepancy on test point',
              latex: 'e_{\\text{val}}^2 = (2.25 - 2.975)^2 = (-0.725)^2 \\approx 0.5256'
            },
            {
              step: 'Step 3: Evaluate Balanced Model (Degree 2: $\\hat{y} = 1.05x^2 - 0.15x + 0.1$)',
              heading: 'Compute training MSE and evaluate prediction at unseen validation point $x_{\\text{val}} = 1.5$',
              latex: '\\text{Train MSE} \\approx 0.005, \\quad \\hat{y}_{\\text{val}} = 1.05(1.5)^2 - 0.15(1.5) + 0.1 = 2.3625 - 0.225 + 0.1 = 2.2375'
            },
            {
              step: 'Step 4: Model 2 Validation Squared Error (Low Bias & Low Variance)',
              heading: 'Calculate squared discrepancy on test point: notice the dramatic improvement',
              latex: 'e_{\\text{val}}^2 = (2.25 - 2.2375)^2 = (0.0125)^2 \\approx 0.00016 \\quad (3200\\times \\text{ lower generalization error!})'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Runge Phenomenon Explosion (Degree-11 on 8 Noisy Points)',
          setup: 'Click the Break It preset "Degree-11 on 8 Noisy Points".',
          whatBreaks: 'The polynomial curve threads through almost every single training point ($J_{\\text{train}} \\to 0$), but explodes into violent vertical swings near the boundary edges; validation error spikes past 100+.',
          whyItBreaks: 'High-degree equispaced polynomial interpolation is severely ill-conditioned (Runge\'s phenomenon). The Vandermonde matrix coefficients blow up, fitting transient high-frequency noise rather than the underlying pattern.'
        },
        {
          title: 'Irreducible Noise Floor',
          setup: 'Increase the Noise slider to 1.0 while searching for the optimal polynomial degree.',
          whatBreaks: 'No model degree can reduce training or validation loss below $\\approx 1.0$.',
          whyItBreaks: 'The term $\\sigma^2$ in the bias-variance decomposition represents inherent stochastic noise in the data measurement process. It is theoretically impossible for any model to predict random noise.'
        }
      ],
      code: {
        filename: 'overfitting_underfitting.py',
        snippet: `import numpy as np

def fit_and_evaluate_poly(x_train, y_train, x_val, y_val, degrees=range(1, 10)):
    results = []
    for d in degrees:
        # Fit polynomial coefficients
        coeffs = np.polyfit(x_train, y_train, deg=d)
        poly = np.poly1d(coeffs)
        
        train_mse = np.mean((y_train - poly(x_train)) ** 2)
        val_mse = np.mean((y_val - poly(x_val)) ** 2)
        results.append((d, train_mse, val_mse))
    return results

if __name__ == "__main__":
    np.random.seed(42)
    x = np.linspace(-3, 3, 20)
    y = np.sin(x) + np.random.normal(0, 0.2, len(x))
    
    # 70/30 Train/Val Split
    x_tr, x_val = x[::2], x[1::2]
    y_tr, y_val = y[::2], y[1::2]
    
    res = fit_and_evaluate_poly(x_tr, y_tr, x_val, y_val, degrees=[1, 3, 9])
    print("Deg | Train MSE |  Val MSE  | Status")
    print("---------------------------------------")
    for d, tr, val in res:
        status = "Underfit" if d==1 else ("Sweet Spot" if d==3 else "Overfit")
        print(f"{d:3d} | {tr:9.4f} | {val:9.4f} | {status}")`
      },
      complexity: [
        {
          stage: 'Polynomial Basis Expansion',
          time: '$\\mathcal{O}(N \\cdot d)$',
          space: '$\\mathcal{O}(N \\cdot d)$',
          notes: 'Generating powers $x^0, x^1, \\dots, x^d$ for $N$ observations.'
        },
        {
          stage: 'Normal Equation Closed-Form Fit',
          time: '$\\mathcal{O}(d^3 + N d^2)$',
          space: '$\\mathcal{O}(d^2)$',
          notes: 'Solving $(X^T X)^{-1} X^T y$ requires cubic operations in polynomial degree $d$.'
        }
      ],
      faq: [
        {
          q: 'Why does training loss always decrease as model capacity increases?',
          a: 'Higher-degree models contain all lower-degree models as subsets (setting $w_d = 0$ reproduces degree $d-1$). Therefore, optimization can always achieve equal or lower training error with more parameters.'
        },
        {
          q: 'How do practitioners detect overfitting in production pipelines?',
          a: 'By monitoring the generalization gap: $L_{\\text{val}} - L_{\\text{train}}$. The moment validation error begins rising while training error continues falling, overfitting has begun (early stopping trigger).'
        },
        {
          q: 'What are the main remedies for overfitting without removing features?',
          a: 'L2 Regularization (Ridge), L1 Regularization (Lasso), increasing training sample size, data augmentation, dropout in neural networks, and pruning or bagging in decision trees.'
        }
      ],
      related: [
        {
          id: 'polynomial-regression',
          name: 'Polynomial Regression (Basis Explorer)',
          badge: 'Dedicated Explorer',
          reason: 'Inspect feature expansion and extrapolation instability outside the training interval.'
        },
        {
          id: 'bias-variance',
          name: 'Bias–Variance Tradeoff',
          badge: 'Theoretical Deep Dive',
          reason: 'Resample 50 training sets to visualize the distribution of model curves.'
        },
        {
          id: 'ridge-regression',
          name: 'Ridge Regression (L2)',
          badge: 'Regularization',
          reason: 'Tame runaway polynomial coefficients using L2 circular penalty balls.'
        }
      ]
    },

    'polynomial-regression': {
      id: 'polynomial-regression',
      title: 'Polynomial Regression (Basis Explorer)',
      category: 'Regression',
      difficulty: 'Beginner',
      summary: 'Polynomial regression extends linear models to capture non-linear relationships by mapping input features into higher-order powers $\\phi(x) = [1, x, x^2, \\dots, x^d]^T$. While this allows ordinary least squares to fit complex curvilinear contours, higher degrees quickly trigger catastrophic Runge oscillations and explosive extrapolation errors outside the observed data support.',
      prerequisites: [
        'Ordinary Least Squares (OLS)',
        'Linear Regression ($y = wx + b$)',
        'Polynomial Functions ($x^2, x^3, \\dots$)',
        'Vandermonde Matrix Structure'
      ],
      math: {
        intro: 'By transforming input coordinates via a polynomial basis $\\phi(x)$, a non-linear problem in input space becomes a linear regression in feature space. However, high-degree polynomial design matrices become notoriously ill-conditioned, leading to severe numerical instability and edge oscillations.',
        equations: [
          {
            name: 'Polynomial Basis Expansion',
            latex: '\\hat{y}(x) = w_0 + w_1 x + w_2 x^2 + \\dots + w_d x^d = \\sum_{j=0}^{d} w_j x^j = \\mathbf{w}^T \\boldsymbol{\\phi}(x)',
            description: 'Maps a 1D scalar feature into a $(d+1)$-dimensional linear subspace. Fitting remains linear in parameters $\\mathbf{w}$ despite representing a curved function in $x$.',
            canvasConnection: 'In "Basis Functions View", each individual monomial component ($x, x^2, x^3, \\dots$) is rendered separately, revealing how their sum constructs the overall curve.'
          },
          {
            name: 'Vandermonde Design Matrix & Normal Equations',
            latex: '\\mathbf{X} = \\begin{bmatrix} 1 & x_1 & x_1^2 & \\dots & x_1^d \\\\ 1 & x_2 & x_2^2 & \\dots & x_2^d \\\\ \\vdots & \\vdots & \\vdots & \\ddots & \\vdots \\\\ 1 & x_N & x_N^2 & \\dots & x_N^d \\end{bmatrix}, \\quad \\mathbf{w}^* = (\\mathbf{X}^T \\mathbf{X})^{-1} \\mathbf{X}^T \\mathbf{y}',
            description: 'As degree $d$ increases, the columns of $\\mathbf{X}$ become highly collinear, causing condition number $\\kappa(\\mathbf{X}^T \\mathbf{X})$ to explode and magnifying small data noise into wild parameter swings.',
            canvasConnection: 'Stepping Basis Degree from 1 up to 9 recomputes the closed-form normal equations live, sending polynomial curves into aggressive fluctuations.'
          },
          {
            name: 'Extrapolation Error & Runge Phenomenon',
            latex: '|e(x)| \\le \\frac{\\max_{\\xi} |f^{(d+1)}(\\xi)|}{(d+1)!} \\prod_{i=1}^{N} |x - x_i|, \\quad |e(x)| \\sim \\mathcal{O}(|x|^{d+1}) \\quad (\\text{for } |x| > x_{\\max})',
            description: 'Interpolation error bounds depend on the nodal polynomial product. Outside the observed training domain $[x_{\\min}, x_{\\max}]$, the product diverges to infinity, making extrapolation hazardous.',
            canvasConnection: 'The shaded red "Extrapolation Hazard" zones beyond $[-2.5, 2.5]$ show the fitted curve flying wildly away from true values as the viewing window widens.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Degree-2 Polynomial Fit on 3 Points)',
          description: 'Let us fit a quadratic curve $\\hat{y} = w_0 + w_1 x + w_2 x^2$ to 3 data points: $(0, 1)$, $(1, 3)$, and $(2, 7)$ using the Vandermonde matrix and OLS normal equations.',
          points: [
            '(0, 1)',
            '(1, 3)',
            '(2, 7)'
          ],
          steps: [
            {
              step: 'Step 1: Construct Vandermonde Design Matrix X and Target Vector y',
              heading: 'Form polynomial features $\\phi(x) = [1, x, x^2]$ for each coordinate',
              latex: '\\mathbf{X} = \\begin{bmatrix} 1 & 0 & 0^2 \\\\ 1 & 1 & 1^2 \\\\ 1 & 2 & 2^2 \\end{bmatrix} = \\begin{bmatrix} 1 & 0 & 0 \\\\ 1 & 1 & 1 \\\\ 1 & 2 & 4 \\end{bmatrix}, \\quad \\mathbf{y} = \\begin{bmatrix} 1 \\\\ 3 \\\\ 7 \\end{bmatrix}'
            },
            {
              step: 'Step 2: Compute Gram Matrix X^T X and Moment Vector X^T y',
              heading: 'Multiply transpose design matrix by X and y',
              latex: '\\mathbf{X}^T \\mathbf{X} = \\begin{bmatrix} 3 & 3 & 5 \\\\ 3 & 5 & 9 \\\\ 5 & 9 & 17 \\end{bmatrix}, \\quad \\mathbf{X}^T \\mathbf{y} = \\begin{bmatrix} 1+3+7 \\\\ 0+3+14 \\\\ 0+3+28 \\end{bmatrix} = \\begin{bmatrix} 11 \\\\ 17 \\\\ 31 \\end{bmatrix}'
            },
            {
              step: 'Step 3: Solve for Weights w = (X^T X)^(-1) X^T y',
              heading: 'Invert the $3 \\times 3$ matrix and solve for coefficients',
              latex: '(\\mathbf{X}^T \\mathbf{X})^{-1} = \\frac{1}{2} \\begin{bmatrix} 2 & -3 & 1 \\\\ -3 & 13/2 & -3 \\\\ 1 & -3 & 1 \\end{bmatrix} \\implies \\mathbf{w}^* = \\begin{bmatrix} 1 \\\\ 1 \\\\ 1 \\end{bmatrix} \\implies \\hat{y}(x) = 1 + x + x^2'
            },
            {
              step: 'Step 4: Verify Residuals and Inspect Extrapolation at x = 4',
              heading: 'Evaluate in-sample residuals and observe rapid out-of-sample growth',
              latex: '\\hat{y}(0) = 1, \\; \\hat{y}(1) = 3, \\; \\hat{y}(2) = 7 \\implies \\text{SSE} = 0. \\quad \\text{At } x = 4: \\hat{y}(4) = 1 + 4 + 16 = 21'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Runge Phenomenon Explosion (Break It)',
          tag: 'Break It',
          setup: 'Click the "Break It" button (sets Degree = 9 on 12 training samples).',
          whatBreaks: 'The polynomial fits training points cleanly in the center, but produces violent vertical ripples (swings exceeding $\\pm 15$) at the boundaries of the interval.',
          whyItBreaks: 'Evenly spaced polynomial interpolation suffers from Runge\'s phenomenon: the Lebesgue constant grows exponentially with polynomial degree ($O(2^d)$), magnifying small point noise into massive edge oscillations.'
        },
        {
          title: 'Hazardous Extrapolation Zone',
          tag: 'Stress Test',
          setup: 'Expand the Extrapolation Window slider from 3.0 to 5.0 on a Degree-5 curve.',
          whatBreaks: 'Outside the training domain $[-2.5, 2.5]$, predictions deviate by hundreds of units from the true underlying trend.',
          whyItBreaks: 'Polynomials have no concept of asymptotic plateauing or bounding; the highest degree term $x^d$ dominates all others as $|x| \\to \\infty$, rendering extrapolations invalid.'
        }
      ],
      code: {
        filename: 'polynomial_regression.py',
        snippet: `import numpy as np

def fit_polynomial(x: np.ndarray, y: np.ndarray, degree: int):
    # Construct Vandermonde design matrix: [1, x, x^2, ..., x^d]
    X_poly = np.vander(x, N=degree + 1, increasing=True)
    # Solve normal equations via robust pseudo-inverse
    weights, residuals, rank, s = np.linalg.lstsq(X_poly, y, rcond=None)
    return weights

def predict_polynomial(x_eval: np.ndarray, weights: np.ndarray):
    degree = len(weights) - 1
    X_eval = np.vander(x_eval, N=degree + 1, increasing=True)
    return X_eval @ weights

if __name__ == "__main__":
    x_train = np.array([0.0, 1.0, 2.0])
    y_train = np.array([1.0, 3.0, 7.0])
    w = fit_polynomial(x_train, y_train, degree=2)
    print("Fitted Weights [w0, w1, w2]:", np.round(w, 4))
    
    # Test interpolation vs extrapolation
    x_test = np.array([1.5, 4.0])
    y_pred = predict_polynomial(x_test, w)
    print(f"Interpolation at x=1.5: {y_pred[0]:.2f}")
    print(f"Extrapolation at x=4.0: {y_pred[1]:.2f}")`
      },
      complexity: [
        {
          stage: 'Vandermonde Matrix Construction',
          time: '$\\mathcal{O}(N \\cdot d)$',
          space: '$\\mathcal{O}(N \\cdot d)$',
          notes: 'Generating powers $x^0, x^1, \\dots, x^d$ for each of $N$ data points.'
        },
        {
          stage: 'Normal Equations Solve (X^T X)^(-1)',
          time: '$\\mathcal{O}(N d^2 + d^3)$',
          space: '$\\mathcal{O}(d^2)$',
          notes: 'Matrix multiplication takes $O(N d^2)$; inverting the $(d+1) \\times (d+1)$ matrix takes $O(d^3)$.'
        },
        {
          stage: 'Inference per Query Point',
          time: '$\\mathcal{O}(d)$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Evaluated efficiently using Horner\'s rule: $w_0 + x(w_1 + x(w_2 + \\dots))$.'
        }
      ],
      faq: [
        {
          q: 'Is polynomial regression a linear or non-linear model?',
          a: 'Polynomial regression is strictly a linear model. Although the hypothesis function $\\hat{y}(x)$ is non-linear with respect to the input coordinate $x$, it is completely linear with respect to the learned parameters $\\mathbf{w}$. Therefore, it can still be solved using standard linear least squares methods.'
        },
        {
          q: 'Why does the normal equation solver fail or warn at high degrees (e.g., $d \\ge 10$)?',
          a: 'The columns of the Vandermonde matrix grow increasingly collinear as powers increase ($x^8 \\approx x^9$ for normalized inputs). The condition number $\\kappa(\\mathbf{X}^T \\mathbf{X})$ explodes exponentially, leading to catastrophic floating-point cancellation in standard matrix inversion.'
        },
        {
          q: 'How can we prevent extreme polynomial oscillations without lowering degree?',
          a: 'We can apply $L_2$ regularization (Ridge regression) to penalize large coefficient weights, or switch from the standard monomial basis $\\{1, x, x^2\\}$ to orthogonal polynomials (such as Chebyshev or Legendre polynomials) or cubic B-splines.'
        }
      ],
      related: [
        {
          id: 'linear-regression',
          name: 'Linear Regression',
          badge: 'Foundations',
          reason: 'Understand the base Ordinary Least Squares formulation before adding polynomial basis features.'
        },
        {
          id: 'bias-variance',
          name: 'Bias–Variance Tradeoff',
          badge: 'Theoretical Deep Dive',
          reason: 'Observe how increasing polynomial degree drives down bias while dramatically inflating model variance.'
        },
        {
          id: 'ridge-regression',
          name: 'Ridge Regression (L2)',
          badge: 'Regularization',
          reason: 'See how adding an L2 penalty tames large runaway polynomial coefficients.'
        }
      ]
    },

    'bias-variance': {
      id: 'bias-variance',
      title: 'Bias–Variance Tradeoff',
      category: 'Regression',
      difficulty: 'Intermediate',
      summary: 'The bias–variance tradeoff is the foundational dilemma of supervised learning: a model\'s expected test error decomposes into irreducible error $\\sigma^2$, squared bias (underfitting error from overly simplistic assumptions), and variance (sensitivity to sample-to-sample fluctuations in the training set). Balancing complexity minimizes total generalization error.',
      prerequisites: [
        'Expected Value & Variance ($\\mathbb{E}, \\text{Var}$)',
        'Overfitting & Underfitting',
        'Mean Squared Error',
        'Bootstrapping & Resampling'
      ],
      math: {
        intro: 'For any fixed test point $x$, expected test error over all possible training datasets $\\mathcal{D}$ can be rigorously decomposed into three orthogonal components: irreducible environmental noise, systematic modeling bias, and dataset sampling variance.',
        equations: [
          {
            name: 'Expected Prediction Error Decomposition',
            latex: '\\mathbb{E}_{\\mathcal{D}, \\epsilon}\\left[(y - \\hat{f}(x; \\mathcal{D}))^2\\right] = \\text{Bias}[\\hat{f}(x)]^2 + \\text{Var}[\\hat{f}(x)] + \\sigma^2',
            description: 'Proves that generalization error cannot be reduced below irreducible environmental noise $\\sigma^2$, and that reducing bias typically forces variance upward.',
            canvasConnection: 'The live stacked metric bars display numerical estimates of Bias², Variance, Noise $\\sigma^2$, and Total Expected Error.'
          },
          {
            name: 'Squared Bias Formulation',
            latex: '\\text{Bias}[\\hat{f}(x)] = \\mathbb{E}_{\\mathcal{D}}[\\hat{f}(x; \\mathcal{D})] - f(x), \\quad \\text{Bias}^2 = \\frac{1}{M} \\sum_{i=1}^M \\left(\\bar{f}(x_i) - f(x_i)\\right)^2',
            description: 'Quantifies the systematic error between the average model prediction across infinite random datasets $\\mathcal{D}$ and the true generative function $f(x)$.',
            canvasConnection: 'The bold yellow curve represents $\\bar{f}(x) = \\frac{1}{R}\\sum_{r=1}^R \\hat{f}_r(x)$; its deviation from the dashed green true sine wave illustrates bias.'
          },
          {
            name: 'Model Variance Formulation',
            latex: '\\text{Var}[\\hat{f}(x)] = \\mathbb{E}_{\\mathcal{D}}\\left[\\left(\\hat{f}(x; \\mathcal{D}) - \\mathbb{E}_{\\mathcal{D}}[\\hat{f}(x; \\mathcal{D})]\\right)^2\\right] = \\frac{1}{R \\cdot M} \\sum_{r=1}^R \\sum_{i=1}^M \\left(\\hat{f}_r(x_i) - \\bar{f}(x_i)\\right)^2',
            description: 'Measures how much predictions scatter across different training draws from the same underlying distribution.',
            canvasConnection: 'The bundle of faint cyan curves showing the spread of 20 bootstrapped fits around their collective mean.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Bias–Variance Decomposition on 2 Datasets)',
          description: 'Consider a true function $f(x) = 2.0$ at point $x_0 = 1$ with irreducible noise $\\sigma^2 = 0.50$. Two independent training sets yield two simple estimators: $\\hat{f}_1(x_0) = 1.0$ and $\\hat{f}_2(x_0) = 3.0$. Let us calculate expected prediction $\\bar{f}$, Bias², Variance, and Total Error.',
          points: [
            'f(x_0) = 2.0 (true target)',
            '\\hat{f}_1(x_0) = 1.0 (dataset draw 1)',
            '\\hat{f}_2(x_0) = 3.0 (dataset draw 2)',
            '\\sigma^2 = 0.50 (irreducible noise)'
          ],
          steps: [
            {
              step: 'Step 1: Compute Average Model Prediction f_bar(x_0)',
              heading: 'Calculate expectation $\\mathbb{E}[\\hat{f}]$ across the two training draws',
              latex: '\\bar{f}(x_0) = \\mathbb{E}[\\hat{f}] = \\frac{\\hat{f}_1 + \\hat{f}_2}{2} = \\frac{1.0 + 3.0}{2} = 2.00'
            },
            {
              step: 'Step 2: Compute Systematic Bias and Bias Squared',
              heading: 'Compare average prediction against true target $f(x_0) = 2.00$',
              latex: '\\text{Bias}[\\hat{f}] = \\bar{f}(x_0) - f(x_0) = 2.00 - 2.00 = 0.00 \\implies \\text{Bias}^2 = 0.00'
            },
            {
              step: 'Step 3: Compute Model Sampling Variance',
              heading: 'Compute mean squared deviation of individual models from $\\bar{f}$',
              latex: '\\text{Var}[\\hat{f}] = \\frac{(1.0 - 2.0)^2 + (3.0 - 2.0)^2}{2} = \\frac{(-1.0)^2 + (+1.0)^2}{2} = \\frac{1.0 + 1.0}{2} = 1.00'
            },
            {
              step: 'Step 4: Compute Total Expected Test Error',
              heading: 'Sum squared bias, variance, and irreducible environmental noise',
              latex: '\\text{Expected Error} = \\text{Bias}^2 + \\text{Var} + \\sigma^2 = 0.00 + 1.00 + 0.50 = 1.50'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'High Complexity Variance Explosion (Break It)',
          tag: 'Break It',
          setup: 'Click "Break It" (sets Model Degree = 8, Noise = 0.65, 30 Resampled Runs).',
          whatBreaks: 'The bundle of 30 individual fit curves (faint cyan) fans out into a wild cloud across the canvas, driving Variance to > 1.8 while Bias² drops to near 0.',
          whyItBreaks: 'High degree polynomial models have high capacity (flexibility). They eagerly contort to fit random Gaussian noise in each dataset draw, leading to enormous sampling variance.'
        },
        {
          title: 'Rigid Underfitting (High Bias, Zero Variance)',
          tag: 'Stress Test',
          setup: 'Set Model Degree = 1 (linear fit) against the non-linear sine curve.',
          whatBreaks: 'All bootstrapped fit lines collapse into nearly identical flat lines (Variance $\\approx 0.02$), but the systematic gap to the sine crests produces high Bias² ($\\approx 0.45$).',
          whyItBreaks: 'A degree-1 line cannot curve. Even with infinite training runs, its average expectation $\\bar{f}(x)$ remains straight, permanently missing the underlying sine wave.'
        }
      ],
      code: {
        filename: 'bias_variance_decomposition.py',
        snippet: `import numpy as np

def decompose_bias_variance(f_true, degree=3, n_datasets=50, n_samples=25, noise_std=0.4):
    x_eval = np.linspace(-2.5, 2.5, 100)
    y_true = f_true(x_eval)
    
    predictions = np.zeros((n_datasets, len(x_eval)))
    
    # Train on R independent bootstrapped datasets
    for r in range(n_datasets):
        x_train = np.random.uniform(-2.5, 2.5, n_samples)
        y_train = f_true(x_train) + np.random.normal(0, noise_std, n_samples)
        
        # Fit polynomial of chosen complexity
        coeffs = np.polyfit(x_train, y_train, deg=degree)
        predictions[r, :] = np.polyval(coeffs, x_eval)
        
    # Decompose into Bias^2, Variance, and Irreducible Noise
    f_bar = np.mean(predictions, axis=0)
    bias_sq = np.mean((f_bar - y_true) ** 2)
    variance = np.mean(np.var(predictions, axis=0))
    noise = noise_std ** 2
    total_error = bias_sq + variance + noise
    
    return {"bias_sq": bias_sq, "variance": variance, "noise": noise, "total": total_error}

if __name__ == "__main__":
    f_true = lambda x: np.sin(x * 1.5)
    for deg in [1, 3, 7]:
        res = decompose_bias_variance(f_true, degree=deg)
        print(f"Degree {deg} -> Bias^2: {res['bias_sq']:.4f} | Var: {res['variance']:.4f} | Total: {res['total']:.4f}")`
      },
      complexity: [
        {
          stage: 'Resampled Simulation (R runs)',
          time: '$\\mathcal{O}(R \\cdot (N d^2 + d^3))$',
          space: '$\\mathcal{O}(R \\cdot N)$',
          notes: 'Fitting $R$ independent polynomial models on resampled dataset draws.'
        },
        {
          stage: 'Pointwise Decomposition',
          time: '$\\mathcal{O}(R \\cdot M)$',
          space: '$\\mathcal{O}(M)$',
          notes: 'Evaluating $R$ model predictions across $M$ evaluation grid points to compute $\\bar{f}(x)$.'
        }
      ],
      faq: [
        {
          q: 'Why can we never reduce expected test error below irreducible noise $\\sigma^2$?',
          a: 'Irreducible noise $\\sigma^2 = \\text{Var}[\\epsilon]$ represents inherent stochasticity, unobserved latent variables, or measurement error in the true data-generating process $y = f(x) + \\epsilon$. Even a perfect model with $f(x) = \\hat{f}(x)$ will still suffer variance $\\sigma^2$ on real-world labels.'
        },
        {
          q: 'How do ensemble methods like Random Forests manipulate the tradeoff?',
          a: 'Random Forests train deeply grown, unpruned decision trees (which individually have very low bias but high variance) and average their predictions. Because the trees are decorrelated via feature subsampling and bagging, averaging reduces variance by a factor of roughly $1/K$ without increasing bias.'
        },
        {
          q: 'Does collecting more training data reduce bias or variance?',
          a: 'Adding more training observations reduces variance by providing a more representative sample of the true distribution, causing individual models to converge toward $\\bar{f}(x)$. However, more data cannot fix high bias if the model class itself is fundamentally too rigid.'
        }
      ],
      related: [
        {
          id: 'overfitting-underfitting',
          name: 'Overfitting & Underfitting',
          badge: 'Foundations',
          reason: 'Learn the foundational definitions of generalization error and empirical train vs. val gaps.'
        },
        {
          id: 'polynomial-regression',
          name: 'Polynomial Regression',
          badge: 'Basis Explorer',
          reason: 'Inspect how basis degree directly controls model capacity and Runge edge oscillation.'
        },
        {
          id: 'ridge-regression',
          name: 'Ridge Regression (L2)',
          badge: 'Regularization',
          reason: 'Tame sampling variance by introducing an L2 constraint ball that trades slight bias for stability.'
        }
      ]
    },

    'ridge-regression': {
      id: 'ridge-regression',
      title: 'Ridge Regression (L2)',
      category: 'Regression',
      difficulty: 'Intermediate',
      summary: 'Ridge regression (Tikhonov regularization) adds an $L_2$ norm penalty $\\lambda \\sum w_j^2$ to the ordinary least squares objective. Geometrically, it constrains the optimal parameter vector to lie within an $L_2$ hypersphere (circular disk in 2D), smoothly shrinking weights toward zero, stabilizing ill-conditioned matrices, and reducing sampling variance at the cost of slight bias.',
      prerequisites: [
        'Ordinary Least Squares (OLS)',
        'Euclidean Norm ($L_2 = \\|\\mathbf{w}\\|_2$)',
        'Lagrange Multipliers & Duality',
        'Matrix Inversion & Eigenvalues'
      ],
      math: {
        intro: 'When features are collinear or sample size is small, OLS estimators suffer from massive variance. Ridge regression introduces a spherical quadratic penalty on weight magnitudes that guarantees unique, well-conditioned solutions.',
        equations: [
          {
            name: 'Ridge Objective Function (L2 Penalty)',
            latex: 'J_{\\text{Ridge}}(\\mathbf{w}) = \\frac{1}{2N} \\|\\mathbf{y} - \\mathbf{X}\\mathbf{w}\\|^2_2 + \\frac{\\lambda}{2} \\|\\mathbf{w}\\|^2_2 = \\text{RSS}(\\mathbf{w}) + \\frac{\\lambda}{2} \\sum_{j=1}^{D} w_j^2',
            description: 'Penalizes large weight magnitudes. The hyperparameter $\\lambda \\ge 0$ controls the trade-off between fitting training data (RSS) and keeping coefficient norm small.',
            canvasConnection: 'The green circular constraint ball centered at the origin, with radius dictated by regularization budget $t(\\lambda)$.'
          },
          {
            name: 'Closed-Form Analytic Solution',
            latex: '\\mathbf{w}^*_{\\text{Ridge}} = (\\mathbf{X}^T \\mathbf{X} + \\lambda \\mathbf{I})^{-1} \\mathbf{X}^T \\mathbf{y}',
            description: 'Adding $\\lambda \\mathbf{I}$ shifts all eigenvalues of $\\mathbf{X}^T \\mathbf{X}$ by $+\\lambda$, guaranteeing strict positive definiteness and invertible conditioning even when $D > N$ or features are collinear.',
            canvasConnection: 'As $\\lambda$ increases, the white optimal dot slides continuously along the shrinkage path toward the origin $(0, 0)$.'
          },
          {
            name: 'Singular Value Shrinkage & Spectral Truncation',
            latex: 'w_j^{\\text{Ridge}} = \\frac{\\sigma_j^2}{\\sigma_j^2 + \\lambda} w_j^{\\text{OLS}}, \\quad \\text{Shrinkage Factor} = \\frac{\\sigma_j^2}{\\sigma_j^2 + \\lambda} < 1',
            description: 'Demonstrates that Ridge shrinks weights associated with small singular values (directions of low data variance / collinearity) much more aggressively than dominant eigenvectors.',
            canvasConnection: 'Live metrics display OLS Norm vs. Ridge Norm and Shrinkage %, showing smooth continuous contraction.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Ridge Shrinkage with Collinear Features)',
          description: 'Given 1D scalar regression with $X^T X = 4.0$ and $X^T y = 12.0$, OLS gives $w_{\\text{OLS}} = 12/4 = 3.00$. Let us compute Ridge weights for $\\lambda = 0, 2, 8, 20$.',
          points: [
            'X^T X = 4.0',
            'X^T y = 12.0',
            'w_{\\text{OLS}} = 3.00',
            '\\lambda \\in \\{0, 2, 8, 20\\}'
          ],
          steps: [
            {
              step: 'Step 1: Write Closed-Form Estimator Formula',
              heading: 'Express regularized weight as a function of penalty $\\lambda$',
              latex: 'w^*(\\lambda) = (X^T X + \\lambda)^{-1} X^T y = \\frac{12.0}{4.0 + \\lambda}'
            },
            {
              step: 'Step 2: Calculate Ridge Weight for lambda = 2.0',
              heading: 'Evaluate weight and shrinkage ratio for mild regularization',
              latex: 'w^*(2.0) = \\frac{12.0}{4.0 + 2.0} = \\frac{12.0}{6.0} = 2.00 \\quad (\\text{Shrinkage: } \\frac{2.00}{3.00} = 66.7\\%)'
            },
            {
              step: 'Step 3: Calculate Ridge Weight for lambda = 8.0',
              heading: 'Evaluate weight and shrinkage ratio for moderate regularization',
              latex: 'w^*(8.0) = \\frac{12.0}{4.0 + 8.0} = \\frac{12.0}{12.0} = 1.00 \\quad (\\text{Shrinkage: } \\frac{1.00}{3.00} = 33.3\\%)'
            },
            {
              step: 'Step 4: Calculate Ridge Weight for lambda = 20.0',
              heading: 'Observe asymptotic shrinkage as $\\lambda$ grows large',
              latex: 'w^*(20.0) = \\frac{12.0}{4.0 + 20.0} = \\frac{12.0}{24.0} = 0.50 \\quad (w^* \\to 0 \\text{ as } \\lambda \\to \\infty, \\text{ but never exactly zero!})'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Massive Over-Regularization (Bias Dominance)',
          tag: 'Break It',
          setup: 'Click "Break It" (sets $\\lambda = 10.0$ and pulls OLS solution far from origin).',
          whatBreaks: 'Weights shrink to near zero ($w_1, w_2 \\approx 0$), shrinking the model into an empty intercept predictor ($R^2 \\to 0$).',
          whyItBreaks: 'As $\\lambda \\to \\infty$, the penalty term $\\frac{\\lambda}{2}\\|w\\|^2$ dominates the RSS loss entirely, forcing all weights to vanish and creating severe underfitting.'
        },
        {
          title: 'Draggable OLS Tangency Exploration',
          tag: 'Interactive Test',
          setup: 'Drag the unconstrained OLS target dot around the parameter space.',
          whatBreaks: 'The optimal Ridge solution rotates dynamically around the circular constraint boundary, always landing where the elliptical RSS contours kiss the circular ball.',
          whyItBreaks: 'By Lagrange duality, the constrained optimum must satisfy $\\nabla \\text{RSS}(\\mathbf{w}) + \\lambda \\mathbf{w} = 0$, meaning the gradient of the loss is exactly normal to the circular constraint surface.'
        }
      ],
      code: {
        filename: 'ridge_regression.py',
        snippet: `import numpy as np
from sklearn.linear_model import Ridge

def solve_ridge_explicit(X: np.ndarray, y: np.ndarray, alpha: float):
    # Closed-form solution: w = (X^T X + alpha * I)^(-1) X^T y
    N, D = X.shape
    I = np.eye(D)
    w_ridge = np.linalg.inv(X.T @ X + alpha * I) @ (X.T @ y)
    return w_ridge

if __name__ == "__main__":
    np.random.seed(42)
    # Collinear data: feature 2 is 0.99 * feature 1 + noise
    x1 = np.random.randn(20)
    x2 = 0.99 * x1 + np.random.randn(20) * 0.05
    X = np.column_stack([x1, x2])
    y = 3.0 * x1 + 2.0 * x2 + np.random.randn(20) * 0.1
    
    # Compare unregularized OLS vs Ridge
    w_ols = solve_ridge_explicit(X, y, alpha=0.0)
    w_ridge = solve_ridge_explicit(X, y, alpha=5.0)
    
    print("Unregularized OLS weights:", np.round(w_ols, 3))
    print("Ridge regularized weights:", np.round(w_ridge, 3))
    print(f"L2 Norm reduction: {np.linalg.norm(w_ols):.2f} -> {np.linalg.norm(w_ridge):.2f}")`
      },
      complexity: [
        {
          stage: 'Gram Matrix Product X^T X',
          time: '$\\mathcal{O}(N D^2)$',
          space: '$\\mathcal{O}(D^2)$',
          notes: 'Standard inner products between $D$ features across $N$ rows.'
        },
        {
          stage: 'Regularized Inversion (X^T X + lambda I)^(-1)',
          time: '$\\mathcal{O}(D^3)$',
          space: '$\\mathcal{O}(D^2)$',
          notes: 'Strictly non-singular thanks to $+\\lambda \\mathbf{I}$; solved via Cholesky decomposition.'
        },
        {
          stage: 'Inference per Sample',
          time: '$\\mathcal{O}(D)$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Standard dot product $\\mathbf{w}^T \\mathbf{x}$.'
        }
      ],
      faq: [
        {
          q: 'Why doesn\'t Ridge regression ever set coefficients exactly to zero?',
          a: 'Because the $L_2$ penalty ball is smooth and spherical. Its surface normal has non-zero components in every coordinate direction unless the optimum happens to sit exactly on an axis. The elliptical loss contours kiss the smooth circle at tangent points that almost always have non-zero coordinates.'
        },
        {
          q: 'Why must features be standardized (mean 0, variance 1) before applying Ridge?',
          a: 'The $L_2$ penalty treats all coefficients equally ($\\sum w_j^2$). If one feature is measured in millimeters and another in kilometers, their weight scales will differ by $10^6$, causing Ridge to unfairly over-penalize the small-scale feature.'
        },
        {
          q: 'How is the regularization parameter lambda selected in real projects?',
          a: 'Hyperparameter $\\lambda$ is chosen via $K$-fold cross-validation across a logarithmic grid (e.g. $10^{-4}$ to $10^4$). Scikit-learn\'s `RidgeCV` performs efficient generalized cross-validation using singular value decomposition shortcuts.'
        }
      ],
      related: [
        {
          id: 'linear-regression',
          name: 'Linear Regression (Studio)',
          badge: 'Unregularized',
          reason: 'See unconstrained Ordinary Least Squares before introducing the L2 penalty ball.'
        },
        {
          id: 'lasso-regression',
          name: 'Lasso Regression (L1)',
          badge: 'Sparsity Alternative',
          reason: 'Compare the circular constraint of Ridge with the cornered diamond of Lasso that zeroes out weights.'
        },
        {
          id: 'elastic-net',
          name: 'Elastic Net',
          badge: 'Hybrid Penalty',
          reason: 'Blend Ridge stability and Lasso feature selection into a single unified objective.'
        }
      ]
    },

    'lasso-regression': {
      id: 'lasso-regression',
      title: 'Lasso Regression (L1)',
      category: 'Regression',
      difficulty: 'Intermediate',
      summary: 'Lasso (Least Absolute Shrinkage and Selection Operator) penalizes the $L_1$ norm of coefficients $\\lambda \\sum |w_j|$. Unlike the smooth circular ball of Ridge, the $L_1$ constraint forms a diamond polytope with sharp corners on the coordinate axes. When elliptical loss contours touch these pointy vertices, weights are pinned exactly to zero, achieving automated feature selection and sparse models.',
      prerequisites: [
        'Ridge Regression (L2)',
        'L1 Norm / Manhattan Metric',
        'Subgradient Calculus',
        'Coordinate Descent Algorithm'
      ],
      math: {
        intro: 'While Ridge shrinks weights smoothly, Lasso produces sparse solutions by setting irrelevant feature coefficients to absolute zero. Geometrically, this occurs because the $L_1$ ball has non-differentiable sharp cusps along the axes.',
        equations: [
          {
            name: 'Lasso Objective Function (L1 Penalty)',
            latex: 'J_{\\text{Lasso}}(\\mathbf{w}) = \\frac{1}{2N} \\|\\mathbf{y} - \\mathbf{X}\\mathbf{w}\\|^2_2 + \\lambda \\|\\mathbf{w}\\|_1 = \\text{RSS}(\\mathbf{w}) + \\lambda \\sum_{j=1}^{D} |w_j|',
            description: 'The sum of absolute values introduces non-differentiable corners where $w_j = 0$, producing true model sparsity.',
            canvasConnection: 'The green diamond constraint polytope ($\\{w : |w_1| + |w_2| \\le t\\}$) with sharp corners on the axes.'
          },
          {
            name: 'Soft-Thresholding Operator',
            latex: '\\mathcal{S}_{\\lambda}(z) = \\text{sign}(z) \\max(|z| - \\lambda, 0) = \\begin{cases} z - \\lambda & z > \\lambda \\\\ 0 & |z| \\le \\lambda \\\\ z + \\lambda & z < -\\lambda \\end{cases}',
            description: 'For orthogonal design, the exact solution shifts each coordinate toward zero by $\\lambda$ and clips any value inside $[-\\lambda, \\lambda]$ to exact zero.',
            canvasConnection: 'As $\\lambda$ grows, the optimal dot snaps cleanly onto the $w_1$ or $w_2$ axes, causing one coefficient to become exactly $0$.'
          },
          {
            name: 'Subgradient Optimality Condition',
            latex: '-\\mathbf{X}_j^T (\\mathbf{y} - \\mathbf{X}\\mathbf{w}) + \\lambda s_j = 0, \\quad s_j \\in \\partial |w_j| = \\begin{cases} \\{+1\\} & w_j > 0 \\\\ [-1, 1] & w_j = 0 \\\\ \\{-1\\} & w_j < 0 \\end{cases}',
            description: 'Because the subdifferential of $|w_j|$ at zero is the full interval $[-1, 1]$, a whole range of gradients can satisfy the optimality equation at $w_j = 0$.',
            canvasConnection: 'Live metric "Zero Coefficients (Sparsity)" increments from 0/2 to 1/2 or 2/2 when a corner is touched.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Lasso Soft-Thresholding on 2 Features)',
          description: 'Let two orthogonal features have unregularized OLS weights $w_1^{\\text{OLS}} = 2.50$ and $w_2^{\\text{OLS}} = 0.80$. Let us compute Lasso weights using the soft-thresholding operator $\\mathcal{S}_{\\lambda}(w^{\\text{OLS}})$ for $\\lambda = 1.00$.',
          points: [
            'w_1^{\\text{OLS}} = 2.50',
            'w_2^{\\text{OLS}} = 0.80',
            '\\lambda = 1.00 (regularization threshold)'
          ],
          steps: [
            {
              step: 'Step 1: Apply Soft-Thresholding to Feature 1',
              heading: 'Evaluate $|w_1| = 2.50$ against threshold $\\lambda = 1.00$',
              latex: '|w_1^{\\text{OLS}}| = 2.50 > 1.00 \\implies w_1^* = \\text{sign}(2.50)(2.50 - 1.00) = +1.50'
            },
            {
              step: 'Step 2: Apply Soft-Thresholding to Feature 2',
              heading: 'Evaluate $|w_2| = 0.80$ against threshold $\\lambda = 1.00$',
              latex: '|w_2^{\\text{OLS}}| = 0.80 \\le 1.00 \\implies w_2^* = 0.00 \\quad (\\text{Value falls inside dead-zone } [-\\lambda, \\lambda]!)'
            },
            {
              step: 'Step 3: Measure Sparsity and Feature Pruning',
              heading: 'Observe automated feature selection in the active set',
              latex: '\\text{Active Set} = \\{x_1\\}, \\quad w_2^* = 0.00 \\implies \\text{Feature } x_2 \\text{ is completely discarded!}'
            },
            {
              step: 'Step 4: Compare with Ridge Shrinkage on Feature 2',
              heading: 'Demonstrate contrast between dampening and true zeroing',
              latex: 'w_2^{\\text{Ridge}} = \\frac{w_2^{\\text{OLS}}}{1 + \\lambda} = \\frac{0.80}{1 + 1} = 0.40 \\neq 0.00 \\quad (\\text{Ridge shrinks; Lasso eliminates!})'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Axis-Snapping Feature Pruning (Break It)',
          tag: 'Break It',
          setup: 'Click "Break It" (sets $\\lambda = 1.4$).',
          whatBreaks: 'The optimal coefficient dot snaps right onto the axis vertex $(w_1, 0)$, zeroing out $w_2$ completely.',
          whyItBreaks: 'The diamond constraint has sharp vertices on the coordinate axes. The elliptical RSS contours are far more likely to make contact with a corner than with a flat facet.'
        },
        {
          title: 'Collinear Feature Arbitrary Selection',
          tag: 'Stress Test',
          setup: 'Drag OLS target along the diagonal line $w_1 = w_2$.',
          whatBreaks: 'Lasso arbitrarily picks one feature to keep while zeroing out the other, even though both carry identical predictive value.',
          whyItBreaks: 'Under severe collinearity, the loss contours form long, narrow ellipses aligned diagonally. The minimum along the $L_1$ boundary snaps to one corner rather than distributing weight equally.'
        }
      ],
      code: {
        filename: 'lasso_regression.py',
        snippet: `import numpy as np

def soft_threshold(z: float, lam: float) -> float:
    if z > lam:
        return z - lam
    elif z < -lam:
        return z + lam
    else:
        return 0.0

def coordinate_descent_lasso(X: np.ndarray, y: np.ndarray, lam: float, max_iter: int = 100):
    N, D = X.shape
    w = np.zeros(D)
    
    for _ in range(max_iter):
        for j in range(D):
            # Compute partial residual excluding feature j
            r = y - X @ w + X[:, j] * w[j]
            rho = X[:, j] @ r / N
            z_j = np.sum(X[:, j] ** 2) / N
            # Update coordinate via soft-thresholding
            w[j] = soft_threshold(rho, lam) / z_j
            
    return w

if __name__ == "__main__":
    np.random.seed(42)
    X = np.random.randn(50, 4)
    # Only features 0 and 2 are truly predictive
    y = 2.5 * X[:, 0] - 1.8 * X[:, 2] + np.random.randn(50) * 0.2
    
    w_sparse = coordinate_descent_lasso(X, y, lam=0.3)
    print("Fitted Lasso Weights:", np.round(w_sparse, 3))
    print(f"Features pruned to exact zero: {np.sum(w_sparse == 0)} / {len(w_sparse)}")`
      },
      complexity: [
        {
          stage: 'Coordinate Descent Sweep (per epoch)',
          time: '$\\mathcal{O}(N \\cdot D)$',
          space: '$\\mathcal{O}(N \\cdot D)$',
          notes: 'Updating all $D$ coordinates takes $O(N D)$ operations using residual caching.'
        },
        {
          stage: 'Full Convergence (K iterations)',
          time: '$\\mathcal{O}(K \\cdot N \\cdot D)$',
          space: '$\\mathcal{O}(D)$',
          notes: 'Convergence is linear; warm restarts across $\\lambda$ paths dramatically speed up training.'
        },
        {
          stage: 'Inference per Sample',
          time: '$\\mathcal{O}(D_{\\text{active}})$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Requires computing dot products only over active non-zero features ($D_{\\text{active}} \\le D$).'
        }
      ],
      faq: [
        {
          q: 'Why does the L1 norm cause sparsity while L2 does not?',
          a: 'The $L_1$ unit ball $\\{w : \\sum |w_j| \\le t\\}$ has sharp, non-differentiable corners where one or more coordinates equal zero. The expanding elliptical loss contours of the RSS objective almost always touch one of these sharp corners before touching a flat face, forcing coordinates to zero.'
        },
        {
          q: 'Why can\'t we use standard gradient descent to train Lasso?',
          a: 'The absolute value function $|w_j|$ has a non-differentiable kink at $w_j = 0$. Standard gradient descent cannot evaluate a gradient at zero. Instead, solvers use subgradient optimization, coordinate descent, or proximal gradient methods (ISTA / FISTA).'
        },
        {
          q: 'What is Lasso\'s major limitation when features are highly correlated?',
          a: 'If two or more features are strongly correlated, Lasso typically selects one arbitrary feature at random and zeros out the others, regardless of domain meaning. Elastic Net solves this by adding an $L_2$ grouping penalty.'
        }
      ],
      related: [
        {
          id: 'ridge-regression',
          name: 'Ridge Regression (L2)',
          badge: 'Smooth Alternative',
          reason: 'Compare the diamond polytope of Lasso with the circular constraint of Ridge.'
        },
        {
          id: 'elastic-net',
          name: 'Elastic Net',
          badge: 'Hybrid Evolution',
          reason: 'Combine Lasso feature selection with Ridge grouping stability for correlated data.'
        },
        {
          id: 'linear-regression',
          name: 'Linear Regression (Studio)',
          badge: 'Unregularized',
          reason: 'Inspect unconstrained regression with all features active simultaneously.'
        }
      ]
    },

    'elastic-net': {
      id: 'elastic-net',
      title: 'Elastic Net',
      category: 'Regression',
      difficulty: 'Advanced',
      summary: 'Elastic Net linearly combines $L_1$ (Lasso) and $L_2$ (Ridge) penalties via parameter $\\alpha \\in [0, 1]$. While Lasso fails when features are highly correlated (arbitrarily selecting just one) or when $D > N$, Elastic Net overcomes both limitations: its strictly convex quadratic component retains correlated groups together (grouping effect), while its $L_1$ component preserves sparse feature selection.',
      prerequisites: [
        'Ridge Regression (L2)',
        'Lasso Regression (L1)',
        'Convex Optimization & Strong Convexity',
        'Coordinate Descent'
      ],
      math: {
        intro: 'Elastic Net resolves the shortcomings of pure Lasso under multicollinearity. By blending an $L_1$ penalty (for sparsity) with a strictly convex $L_2$ penalty (for grouping stability), Elastic Net creates a hybrid constraint geometry that provides the best of both worlds.',
        equations: [
          {
            name: 'Elastic Net Objective Function',
            latex: 'J_{\\text{EN}}(\\mathbf{w}) = \\frac{1}{2N} \\|\\mathbf{y} - \\mathbf{X}\\mathbf{w}\\|^2_2 + \\lambda \\left( \\alpha \\|\\mathbf{w}\\|_1 + \\frac{1 - \\alpha}{2} \\|\\mathbf{w}\\|^2_2 \\right)',
            description: 'Hyperparameter $\\lambda \\ge 0$ controls overall penalty strength, while mixing parameter $\\alpha \\in [0, 1]$ transitions between pure Ridge ($\\alpha=0$) and pure Lasso ($\\alpha=1$).',
            canvasConnection: 'The hybrid constraint ball morphs smoothly from a round circle ($\\alpha=0$) to a sharp diamond ($\\alpha=1$) with rounded corners for $\\alpha \\in (0, 1)$.'
          },
          {
            name: 'Coordinate Descent Update & Double Shrinkage',
            latex: '\\hat{w}_j = \\frac{\\mathcal{S}_{\\lambda \\alpha}\\left(\\frac{1}{N} \\sum_{i=1}^N x_{ij}(y_i - \\sum_{k \\ne j} x_{ik} w_k)\\right)}{\\frac{1}{N} \\sum_{i=1}^N x_{ij}^2 + \\lambda(1 - \\alpha)}',
            description: 'Applies soft-thresholding (L1) in the numerator to generate exact zeros, followed by proportional scaling (L2) in the denominator to stabilize variance.',
            canvasConnection: 'The optimal blue coordinate dot exhibits both corner-locking capability and smooth shrinkage behavior.'
          },
          {
            name: 'Grouping Effect Bound',
            latex: '|w_i^* - w_j^*| \\le \\frac{\\|\\mathbf{y}\\|_2 \\sqrt{2(1 - r)}}{\\lambda(1 - \\alpha)}, \\quad \\text{where } r = \\mathbf{x}_i^T \\mathbf{x}_j',
            description: 'If two features are highly correlated ($r \\to 1$), the difference between their optimal weights approaches zero, forcing them into the model together.',
            canvasConnection: 'Dragging the OLS dot keeps correlated coordinates balanced, unlike Lasso which collapses one to zero.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Elastic Net Coordinate Step with Double Shrinkage)',
          description: 'Let feature $j$ have normalized variance $\\frac{1}{N}\\sum x_{ij}^2 = 1.0$, correlation projection $\\rho_j = 3.0$, penalty strength $\\lambda = 1.0$, and mixing ratio $\\alpha = 0.5$. Let us compute regularized weight $w_j^*$.',
          points: [
            '\\frac{1}{N}\\sum x_{ij}^2 = 1.0',
            '\\rho_j = 3.0',
            '\\lambda = 1.0',
            '\\alpha = 0.5 (half L1, half L2)'
          ],
          steps: [
            {
              step: 'Step 1: Compute Effective L1 Threshold tau_1 = lambda * alpha',
              heading: 'Calculate L1 penalty component threshold',
              latex: '\\tau_1 = \\lambda \\alpha = 1.0 \\times 0.5 = 0.50'
            },
            {
              step: 'Step 2: Apply Soft-Thresholding to Correlation Projection rho_j',
              heading: 'Evaluate numerator using L1 soft-thresholding operator',
              latex: '\\mathcal{S}_{0.50}(3.0) = \\text{sign}(3.0)(|3.0| - 0.50) = +2.50'
            },
            {
              step: 'Step 3: Compute Effective L2 Denominator D_2',
              heading: 'Add L2 shrinkage term to feature variance',
              latex: 'D_2 = 1.0 + \\lambda(1 - \\alpha) = 1.0 + 1.0(1 - 0.5) = 1.0 + 0.5 = 1.50'
            },
            {
              step: 'Step 4: Calculate Final Elastic Net Weight w_j^*',
              heading: 'Divide thresholded numerator by regularized denominator',
              latex: 'w_j^* = \\frac{2.50}{1.50} = \\frac{5}{3} \\approx 1.67 \\quad (\\text{Lasso gives } 2.50; \\text{ Elastic Net adds L2 shrinkage to } 1.67)'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Pure Lasso Morph (alpha = 1.0)',
          tag: 'Morph Test',
          setup: 'Slide L1 Ratio $\\alpha$ all the way to 1.0.',
          whatBreaks: 'The constraint boundary morphs into sharp diamond edges; the optimal solution instantly snaps to the axis vertex ($w_1, 0$), producing hard sparsity.',
          whyItBreaks: 'When $\\alpha = 1.0$, the $L_2$ term disappears entirely, reducing Elastic Net directly to standard Lasso.'
        },
        {
          title: 'Pure Ridge Morph (alpha = 0.0)',
          tag: 'Morph Test',
          setup: 'Slide L1 Ratio $\\alpha$ down to 0.0.',
          whatBreaks: 'The diamond cusps round out completely into a circular disk; sparsity drops to $0/2$ as both coefficients remain non-zero.',
          whyItBreaks: 'When $\\alpha = 0.0$, the $L_1$ penalty is eliminated, restoring rotational invariance and eliminating corner singular points.'
        }
      ],
      code: {
        filename: 'elastic_net.py',
        snippet: `import numpy as np
from sklearn.linear_model import ElasticNet

def soft_threshold(z, lam):
    return np.sign(z) * max(abs(z) - lam, 0.0)

def fit_elastic_net_1d(rho: float, var_x: float, lam: float, alpha: float):
    # Step 1: L1 soft-thresholding
    l1_thresh = lam * alpha
    num = soft_threshold(rho, l1_thresh)
    # Step 2: L2 shrinkage scaling
    denom = var_x + lam * (1.0 - alpha)
    return num / denom

if __name__ == "__main__":
    rho, var_x = 3.0, 1.0
    lam = 1.0
    
    # Compare Lasso (alpha=1), Ridge (alpha=0), and Elastic Net (alpha=0.5)
    w_lasso = fit_elastic_net_1d(rho, var_x, lam, alpha=1.0)
    w_ridge = fit_elastic_net_1d(rho, var_x, lam, alpha=0.0)
    w_enet  = fit_elastic_net_1d(rho, var_x, lam, alpha=0.5)
    
    print(f"Lasso Weight (alpha=1.0):      {w_lasso:.3f}")
    print(f"Elastic Net Weight (alpha=0.5): {w_enet:.3f}")
    print(f"Ridge Weight (alpha=0.0):      {w_ridge:.3f}")`
      },
      complexity: [
        {
          stage: 'Coordinate Descent Sweep',
          time: '$\\mathcal{O}(N \\cdot D)$',
          space: '$\\mathcal{O}(N \\cdot D)$',
          notes: 'Each sweep updates all $D$ coordinates with soft-thresholding and scaling.'
        },
        {
          stage: 'Full Convergence Across Warm Path',
          time: '$\\mathcal{O}(K \\cdot N \\cdot D)$',
          space: '$\\mathcal{O}(D)$',
          notes: 'Pathwise coordinate descent along a decreasing sequence of $\\lambda$ values.'
        },
        {
          stage: 'Inference per Sample',
          time: '$\\mathcal{O}(D_{\\text{active}})$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Evaluated only over non-zero active feature coefficients.'
        }
      ],
      faq: [
        {
          q: 'Why is Elastic Net preferred over Lasso when features are collinear?',
          a: 'When two features have correlation close to 1, Lasso arbitrarily selects one and discards the other. In biological or genomics applications (e.g., thousands of genes regulating one pathway), this drops critical correlated biomarkers. Elastic Net\'s strictly convex $L_2$ term forces correlated features to have equal weights, selecting the entire group together.'
        },
        {
          q: 'What is the "double shrinkage" problem in naive Elastic Net?',
          a: 'Naive Elastic Net applies shrinkage twice: first via the $L_1$ penalty (soft-thresholding) and again via the $L_2$ penalty (proportional division). This introduces unnecessary bias. Zou and Hastie corrected this by multiplying the naive coefficients by $(1 + \\lambda(1-\\alpha))$, yielding the Rescaled Elastic Net.'
        },
        {
          q: 'Can Elastic Net select more features than the sample size $N$?',
          a: 'Yes. Pure Lasso can select at most $N$ non-zero features before saturating, which is a major bottleneck when $D \\gg N$ (e.g., $D = 20,000$ genes on $N = 100$ patients). Because of its $L_2$ component, Elastic Net is not bounded by $N$ and can select all relevant features.'
        }
      ],
      related: [
        {
          id: 'ridge-regression',
          name: 'Ridge Regression (L2)',
          badge: 'L2 Limit (alpha = 0)',
          reason: 'Inspect the pure shrinkage limit without feature selection.'
        },
        {
          id: 'lasso-regression',
          name: 'Lasso Regression (L1)',
          badge: 'L1 Limit (alpha = 1)',
          reason: 'Inspect the pure sparse selection limit with sharp polytope corners.'
        },
        {
          id: 'linear-regression',
          name: 'Linear Regression (Studio)',
          badge: 'Unregularized',
          reason: 'See unconstrained Ordinary Least Squares before applying regularization.'
        }
      ]
    },

    'decision-boundaries': {
      id: 'decision-boundaries',
      title: 'Decision Boundaries (4-Way Arena)',
      category: 'Classification',
      difficulty: 'Intermediate',
      summary: 'A decision boundary is the hypersurface where a classifier flips its class prediction. Different model architectures impose fundamentally different inductive biases onto the same data: Logistic Regression forms flat linear hyperplanes, KNN builds localized Voronoi step boundaries, RBF SVM carves smooth non-linear maximum-margin manifolds, and Decision Trees generate axis-aligned orthogonal rectangles.',
      prerequisites: [
        'Logistic Regression ($w^T x + b = 0$)',
        'K-Nearest Neighbors & Euclidean Distance',
        'Support Vector Machines & Margins',
        'Decision Trees & Gini Impurity Splits'
      ],
      math: {
        intro: 'A classifier partitions feature space $\\mathcal{X} \\subset \\mathbb{R}^D$ into decision regions $\\mathcal{R}_c = \\{\\mathbf{x} : \\hat{y}(\\mathbf{x}) = c\\}$. The geometry of the separating boundary $\\partial \\mathcal{R}$ reveals each algorithm\'s inductive bias and capacity to separate non-linear distributions like Two Moons, Concentric Rings, or XOR.',
        equations: [
          {
            name: 'Linear Hyperplane Partition (Logistic Regression)',
            latex: '\\mathcal{B}_{\\text{Linear}} = \\left\\{ \\mathbf{x} \\in \\mathbb{R}^D : \\mathbf{w}^T \\mathbf{x} + b = 0 \\right\\}, \\quad P(y=1|\\mathbf{x}) = \\sigma(\\mathbf{w}^T \\mathbf{x} + b)',
            description: 'Divides space into two half-spaces with a straight flat hyperline. Cannot bend around non-convex or concentric data distributions without explicit feature engineering.',
            canvasConnection: 'In the top-left arena quadrant, Logistic Regression draws a single continuous straight boundary cut across the data.'
          },
          {
            name: 'Voronoi Tessellation & Majority Vote (K-Nearest Neighbors)',
            latex: '\\mathcal{R}_i = \\left\\{ \\mathbf{x} : \\|\\mathbf{x} - \\mathbf{x}_i\\|_2 \\le \\|\\mathbf{x} - \\mathbf{x}_j\\|_2 \\; \\forall j \\ne i \\right\\}, \\quad \\hat{y}(\\mathbf{x}) = \\text{mode}\\left( \\{ y_j : \\mathbf{x}_j \\in \\mathcal{N}_K(\\mathbf{x}) \\} \\right)',
            description: 'Forms piecewise-linear boundaries composed of hyperplanes equidistant between neighboring point pairs. Low K produces jagged Voronoi islands; high K smooths the boundary.',
            canvasConnection: 'In the top-right quadrant, KNN creates island-like localized clusters and complex boundaries wrapping around local point neighborhoods.'
          },
          {
            name: 'Reproducing Kernel Hilbert Space Manifold (RBF SVM)',
            latex: '\\mathcal{B}_{\\text{RBF}} = \\left\\{ \\mathbf{x} : \\sum_{i=1}^N \\alpha_i y_i \\exp\\left(-\\gamma \\|\\mathbf{x} - \\mathbf{x}_i\\|^2\\right) + b = 0 \\right\\}',
            description: 'Projects data into an infinite-dimensional Hilbert space where a linear hyper-plane corresponds to smooth, flexible Gaussian radial contours in input space.',
            canvasConnection: 'In the bottom-left quadrant, RBF SVM effortlessly hugs the curved contours of Two Moons and wraps closed loops around Concentric Circles.'
          },
          {
            name: 'Orthogonal Hyperplane Cascade (Decision Tree)',
            latex: '\\mathcal{R}_m = \\bigcap_{j \\in \\text{Ancestors}(m)} \\left\\{ \\mathbf{x} : x_{f(j)} \\lessgtr \\theta_j \\right\\}, \\quad \\text{Gini} = 1 - \\sum_{k=1}^C p_k^2',
            description: 'Partitions space exclusively using axis-aligned orthogonal cuts perpendicular to feature axes, creating characteristic staircase step boundaries.',
            canvasConnection: 'In the bottom-right quadrant, Decision Tree partitions space into sharp rectangular blocks with staircase edges.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Classifying XOR Point Q(0.5, 0.8) Across 3 Models)',
          description: 'Given 4 training points forming an XOR pattern: P1(1, 1)[Class 1], P2(-1, -1)[Class 1], P3(1, -1)[Class 0], P4(-1, 1)[Class 0], let us trace predictions for query point Q(0.5, 0.8) under a Linear model, 1-NN, and a Decision Tree.',
          points: [
            'P_1 = (1, 1) [Class 1]',
            'P_2 = (-1, -1) [Class 1]',
            'P_3 = (1, -1) [Class 0]',
            'P_4 = (-1, 1) [Class 0]',
            'Q = (0.5, 0.8) [Query]'
          ],
          steps: [
            {
              step: 'Step 1: Linear Model Evaluation (w1 = 1, w2 = 1, b = 0)',
              heading: 'Calculate linear decision score z = w1*x + w2*y + b',
              latex: 'z = 1(0.5) + 1(0.8) + 0 = 1.30 > 0 \\implies \\hat{y}_{\\text{Linear}} = 1. \\quad (\\text{Note: XOR cannot be 100\\% separated linearly; max accuracy is 75\\%!})'
            },
            {
              step: 'Step 2: 1-Nearest Neighbor (1-NN) Euclidean Distance',
              heading: 'Compute squared Euclidean distance from query Q(0.5, 0.8) to P1',
              latex: 'd^2(Q, P_1) = (0.5-1)^2 + (0.8-1)^2 = (-0.5)^2 + (-0.2)^2 = 0.25 + 0.04 = 0.29 \\; [\\text{Class 1}]'
            },
            {
              step: 'Step 3: Compare Remaining Distances for 1-NN',
              heading: 'Evaluate squared distances to P4, P3, and P2',
              latex: 'd^2(Q, P_4) = 2.29 \\; [0], \\; d^2(Q, P_3) = 3.49 \\; [0], \\; d^2(Q, P_2) = 5.49 \\; [1] \\implies P_1 \\text{ is nearest} \\implies \\hat{y}_{\\text{1-NN}} = 1'
            },
            {
              step: 'Step 4: Decision Tree Hierarchical Split',
              heading: 'Trace axis-aligned splits: Root split at x <= 0, internal split at y <= 0',
              latex: 'Q_x = 0.5 > 0 \\to \\text{Right branch}; \\; Q_y = 0.8 > 0 \\to \\text{Leaf node } P_1 \\implies \\hat{y}_{\\text{Tree}} = 1'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Concentric Circles Breakdown (Linear Model Failure)',
          tag: 'Break It',
          setup: 'Click "Break It" (selects Concentric Circles with K=1 on 40 points).',
          whatBreaks: 'Logistic Regression draws a straight line splitting the concentric circles in half, achieving only ~50% accuracy (no better than random guessing), while RBF SVM and KNN wrap the inner ring with > 95% accuracy.',
          whyItBreaks: 'Concentric circles have identical class centroids: both the inner circle and outer ring have mean center at (0, 0). Any linear decision boundary passing through the center misclassifies half of both classes.'
        },
        {
          title: 'XOR Diagonal Stall for Linear Classifiers',
          tag: 'Stress Test',
          setup: 'Switch Dataset dropdown to "XOR Quadrants".',
          whatBreaks: 'Logistic Regression caps out at ~50-75% accuracy and cannot separate diagonal corners, whereas Decision Tree and RBF SVM separate all four quadrants with 100% accuracy.',
          whyItBreaks: 'XOR is non-linearly separable in 2D space. A model must either support non-linear kernel transformations (RBF), local proximity lookups (KNN), or hierarchical conditional splits (Decision Tree) to isolate diagonal quadrants.'
        }
      ],
      code: {
        filename: 'decision_boundaries_arena.py',
        snippet: `import numpy as np
from sklearn.datasets import make_moons, make_circles
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier

def compare_classifiers(X, y):
    models = {
        "Logistic Regression": LogisticRegression(),
        "KNN (K=5)": KNeighborsClassifier(n_neighbors=5),
        "SVM (RBF Kernel)": SVC(kernel='rbf', gamma=0.5),
        "Decision Tree": DecisionTreeClassifier(max_depth=4)
    }
    
    results = {}
    for name, clf in models.items():
        clf.fit(X, y)
        acc = clf.score(X, y)
        results[name] = acc
    return results

if __name__ == "__main__":
    X_moons, y_moons = make_moons(n_samples=100, noise=0.15, random_state=42)
    X_circ, y_circ = make_circles(n_samples=100, noise=0.08, factor=0.4, random_state=42)
    
    print("--- Two Moons Accuracies ---")
    for name, acc in compare_classifiers(X_moons, y_moons).items():
        print(f"{name:22s}: {acc*100:.1f}%")
        
    print("\\n--- Concentric Circles Accuracies ---")
    for name, acc in compare_classifiers(X_circ, y_circ).items():
        print(f"{name:22s}: {acc*100:.1f}%")`
      },
      complexity: [
        {
          stage: 'Logistic Regression (Linear)',
          time: '$\\mathcal{O}(N \\cdot D \\cdot \\text{epochs})$',
          space: '$\\mathcal{O}(D)$',
          notes: 'Fastest training and inference; evaluates dot product $\\mathbf{w}^T \\mathbf{x}$.'
        },
        {
          stage: 'K-Nearest Neighbors (KNN)',
          time: '$\\mathcal{O}(0) \\text{ train}, \\; \\mathcal{O}(N \\cdot D) \\text{ query}$',
          space: '$\\mathcal{O}(N \\cdot D)$',
          notes: 'Lazy learner; stores all $N$ data points in memory.'
        },
        {
          stage: 'Support Vector Machine (RBF)',
          time: '$\\mathcal{O}(N^2 \\cdot D) \\text{ to } \\mathcal{O}(N^3)$',
          space: '$\\mathcal{O}(N_{\\text{SV}} \\cdot D)$',
          notes: 'Inference scales with number of support vectors $N_{\\text{SV}}$.'
        },
        {
          stage: 'Decision Tree (Depth d)',
          time: '$\\mathcal{O}(D \\cdot N \\log N)$',
          space: '$\\mathcal{O}(\\text{nodes})$',
          notes: 'Inference takes $O(d)$ simple threshold comparisons.'
        }
      ],
      faq: [
        {
          q: 'Why does Logistic Regression produce a straight line while RBF SVM produces curved boundaries?',
          a: 'Logistic Regression computes linear scores $z = \\mathbf{w}^T \\mathbf{x} + b$. The boundary $z = 0$ is strictly a linear hyper-plane. RBF SVM evaluates Gaussian similarity $K(\\mathbf{x}, \\mathbf{x}_i) = \\exp(-\\gamma \\|\\mathbf{x} - \\mathbf{x}_i\\|^2)$ against support vectors, curving the boundary around dense clusters in non-linear manifolds.'
        },
        {
          q: 'Why is KNN called a "lazy learner" compared to Decision Trees and SVMs?',
          a: 'KNN has no training loop (zero model parameters to optimize). It simply stores the training points in memory. All computational work is deferred to inference time, where it scans all stored points to compute Euclidean distances.'
        },
        {
          q: 'How does Decision Tree depth affect boundary complexity?',
          a: 'Each split in a decision tree adds an axis-aligned perpendicular cut. At depth 1 (a decision stump), it cuts space into 2 rectangles. As depth increases, these orthogonal splits combine into fine-grained staircase patterns that can wrap around complex non-linear shapes.'
        }
      ],
      related: [
        {
          id: 'logistic-regression',
          name: 'Logistic Regression (Studio)',
          badge: 'Linear Engine',
          reason: 'Explore the full interactive 2D logistic regression engine with sigmoid loss.'
        },
        {
          id: 'kernel-trick',
          name: 'The Kernel Trick',
          badge: '3D Projection',
          reason: 'Discover how concentric circles become linearly separable when lifted into 3D space.'
        },
        {
          id: 'support-vector-machines',
          name: 'Support Vector Machines',
          badge: 'Studio Engine',
          reason: 'Inspect maximum-margin hyperplanes and support vectors in the 2D studio.'
        }
      ]
    },

    'kernel-trick': {
      id: 'kernel-trick',
      title: 'The Kernel Trick (3D Projection)',
      category: 'Classification',
      difficulty: 'Advanced',
      summary: 'The Kernel Trick enables linear algorithms to learn non-linear decision boundaries without ever computing coordinates in high-dimensional feature space. By projecting concentric, non-linearly separable 2D points into 3D via $\\phi(x, y) = [x, y, x^2 + y^2]^T$, points become 100% linearly separable by a flat 2D hyperplane. Mercer\'s theorem guarantees that evaluating the kernel function $K(\\mathbf{x}_i, \\mathbf{x}_j) = \\langle \\phi(\\mathbf{x}_i), \\phi(\\mathbf{x}_j) \\rangle$ computes high-dimensional inner products directly in the original input space.',
      prerequisites: [
        'Support Vector Machines (Max-Margin Hyperplane)',
        'Inner Products & Hilbert Spaces ($\\langle \\mathbf{u}, \\mathbf{v} \\rangle$)',
        'Non-Linear Separability in 2D',
        'Mercer\'s Theorem & Kernel Gram Matrices'
      ],
      math: {
        intro: 'When data points cannot be linearly separated in input space $\\mathcal{X} \\subset \\mathbb{R}^D$, we map them via a non-linear feature map $\\boldsymbol{\\phi}: \\mathcal{X} \\to \\mathcal{H}$ into a higher-dimensional Hilbert space $\\mathcal{H}$ where a linear separating hyperplane exists. The "Kernel Trick" evaluates the inner product $\\langle \\boldsymbol{\\phi}(\\mathbf{x}), \\boldsymbol{\\phi}(\\mathbf{z}) \\rangle = K(\\mathbf{x}, \\mathbf{z})$ directly using a kernel function without explicitly constructing $\\boldsymbol{\\phi}(\\mathbf{x})$.',
        equations: [
          {
            name: 'Polynomial Kernel Feature Mapping (Parabolic Lift)',
            latex: '\\boldsymbol{\\phi}(\\mathbf{x}) = \\left[ x_1, \\; x_2, \\; x_1^2 + x_2^2 \\right]^T, \\quad K_{\\text{poly}}(\\mathbf{x}, \\mathbf{z}) = (\\mathbf{x}^T \\mathbf{z} + c)^d = \\langle \\boldsymbol{\\phi}(\\mathbf{x}), \\boldsymbol{\\phi}(\\mathbf{z}) \\rangle',
            description: 'Maps 2D coordinates into a 3D parabolic feature space. In our visualizer, the height coordinate $z = x^2 + y^2$ lifts the inner circle and outer ring to distinct elevations.',
            canvasConnection: 'Sliding the "3D Lift" slider elevates points upward along the parabolic bowl, lifting the outer ring higher than the inner disc.'
          },
          {
            name: 'Radial Basis Function (RBF / Gaussian Kernel)',
            latex: 'K_{\\text{RBF}}(\\mathbf{x}, \\mathbf{z}) = \\exp\\left(-\\gamma \\|\\mathbf{x} - \\mathbf{z}\\|^2\\right) = \\sum_{k=0}^{\\infty} \\frac{(2\\gamma)^k}{k!} (\\mathbf{x}^T \\mathbf{z})^k \\exp\\left(-\\gamma \\|\\mathbf{x}\\|^2\\right) \\exp\\left(-\\gamma \\|\\mathbf{z}\\|^2\\right)',
            description: 'The Taylor series expansion proves that the Gaussian RBF kernel corresponds to an infinite-dimensional feature map $\\boldsymbol{\\phi}(\\mathbf{x})$ into Hilbert space.',
            canvasConnection: 'Switching to "RBF Lift" in the dropdown maps radial distances via $z = 1 - \\exp(-\\gamma r^2)$, forming a smooth plateau separating the rings.'
          },
          {
            name: 'Linear Separability in Lifted Space & 2D Projection',
            latex: 'f(\\mathbf{z}) = \\mathbf{w}^T \\boldsymbol{\\phi}(\\mathbf{x}) + b = 0 \\implies w_1 x + w_2 y + w_3 (x^2 + y^2) + b = 0 \\implies x^2 + y^2 = R^2',
            description: 'A flat linear hyperplane $z = z_{\\text{cut}}$ in 3D projects down to a circle of radius $R = \\sqrt{z_{\\text{cut}}}$ in 2D input space, achieving non-linear separation with linear math.',
            canvasConnection: 'The purple slicing hyperplane at height $z = z_{\\text{cut}}$ cuts horizontally between the blue inner cluster and orange outer ring.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Lifting Non-Separable Concentric Points into 3D)',
          description: 'Given 2 concentric points in 2D: P1(0, 1) [Class 0, radius 1] and P2(0, 2) [Class 1, radius 2], let us apply the quadratic feature map $\\phi(x, y) = [x, y, x^2 + y^2]^T$ and construct a separating hyperplane in 3D.',
          points: [
            'P_1 = (0, 1) [Class 0, radius r_1 = 1]',
            'P_2 = (0, 2) [Class 1, radius r_2 = 2]'
          ],
          steps: [
            {
              step: 'Step 1: Prove 2D Linear Non-Separability',
              heading: 'Verify that no 2D straight line w1*x + w2*y + b = 0 can separate concentric rings',
              latex: '\\text{For concentric rings centered at the origin, the convex hull of Class 1 encloses Class 0} \\implies \\text{Linear separability is mathematically impossible in } \\mathbb{R}^2.'
            },
            {
              step: 'Step 2: Compute 3D Lifted Coordinates via Feature Map',
              heading: 'Apply mapping \\phi(x, y) = [x, y, x^2 + y^2]^T to each point',
              latex: '\\mathbf{z}_1 = \\boldsymbol{\\phi}(0, 1) = [0, 1, 0^2 + 1^2]^T = [0, 1, 1]^T, \\quad \\mathbf{z}_2 = \\boldsymbol{\\phi}(0, 2) = [0, 2, 0^2 + 2^2]^T = [0, 2, 4]^T'
            },
            {
              step: 'Step 3: Construct Linear Separating Hyperplane in 3D',
              heading: 'Define horizontal slicing plane normal to z-axis: w = [0, 0, 1]^T, b = -2.5',
              latex: 'f(\\mathbf{z}) = \\mathbf{w}^T \\mathbf{z} + b = z - 2.5 = 0. \\quad f(\\mathbf{z}_1) = 1 - 2.5 = -1.5 < 0 \\; [0], \\quad f(\\mathbf{z}_2) = 4 - 2.5 = +1.5 > 0 \\; [1]'
            },
            {
              step: 'Step 4: Project 3D Hyperplane Back into 2D Space',
              heading: 'Substitute z = x^2 + y^2 into hyperplane equation to find 2D decision boundary',
              latex: 'x^2 + y^2 - 2.5 = 0 \\implies x^2 + y^2 = 2.5 \\implies r = \\sqrt{2.5} \\approx 1.58. \\quad (\\text{A flat plane in 3D becomes a circular boundary in 2D!})'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Collapse to 2D (Linear Separation Failure)',
          tag: 'Break It',
          setup: 'Click "Break It" (collapses 3D Lift to 0 and aligns camera flat).',
          whatBreaks: 'Points flatten down onto the 2D ground grid ($z=0$); the separating hyperplane collapses, and no straight line can separate the inner blue disc from the outer orange ring.',
          whyItBreaks: 'Concentric rings require a non-linear closed-loop boundary. In flat 2D space, linear models cannot construct closed loops without higher-order basis expansions or kernel evaluations.'
        },
        {
          title: 'Interactive 3D Camera Orbit Exploration',
          tag: 'Interactive Orbit',
          setup: 'Drag the canvas surface or adjust Azimuth and Pitch sliders.',
          whatBreaks: 'Observing the 3D scene from different angles reveals the vertical gap between the inner blue cluster ($z \\approx 0.5$) and outer orange ring ($z \\approx 2.0$), showing the purple slicing plane cleanly dividing them with zero error.',
          whyItBreaks: 'Perspective projection $P(x, y, z)$ projects 3D coordinates onto the 2D screen. Orbiting the camera demonstrates that separability is invariant to viewing orientation.'
        }
      ],
      code: {
        filename: 'kernel_trick_demo.py',
        snippet: `import numpy as np
from sklearn.datasets import make_circles
from sklearn.svm import SVC

def demonstrate_kernel_trick():
    # 1. Generate concentric circles (non-linearly separable in 2D)
    X, y = make_circles(n_samples=200, noise=0.08, factor=0.4, random_state=42)
    
    # 2. Linear SVM in original 2D space (Fails)
    clf_linear_2d = SVC(kernel='linear')
    clf_linear_2d.fit(X, y)
    acc_2d = clf_linear_2d.score(X, y)
    
    # 3. Explicit 3D Lifting: phi(x, y) = [x, y, x^2 + y^2]
    z = (X[:, 0]**2 + X[:, 1]**2).reshape(-1, 1)
    X_3d = np.hstack([X, z])
    
    # 4. Linear SVM in 3D Lifted Space (Succeeds 100%!)
    clf_linear_3d = SVC(kernel='linear')
    clf_linear_3d.fit(X_3d, y)
    acc_3d = clf_linear_3d.score(X_3d, y)
    
    # 5. Kernel Trick in 2D via RBF kernel (Succeeds without lifting!)
    clf_rbf = SVC(kernel='rbf', gamma=0.5)
    clf_rbf.fit(X, y)
    acc_rbf = clf_rbf.score(X, y)
    
    print(f"2D Linear SVM Accuracy:    {acc_2d * 100:.1f}% (Fails)")
    print(f"3D Lifted Linear SVM Acc:  {acc_3d * 100:.1f}% (Separates cleanly)")
    print(f"2D RBF Kernel Trick Acc:   {acc_rbf * 100:.1f}% (Implicit high-D math)")

if __name__ == "__main__":
    demonstrate_kernel_trick()`
      },
      complexity: [
        {
          stage: 'Explicit Mapping to Dimension M',
          time: '$\\mathcal{O}(N \\cdot M^2 + M^3)$',
          space: '$\\mathcal{O}(N \\cdot M)$',
          notes: 'Computationally prohibitive when $M$ is very large (e.g., $d \\ge 10$) or infinite.'
        },
        {
          stage: 'Dual Kernel Trick (Gram Matrix K)',
          time: '$\\mathcal{O}(N^2 \\cdot D) \\text{ to } \\mathcal{O}(N^3)$',
          space: '$\\mathcal{O}(N^2)$',
          notes: 'Scales with number of samples $N$, completely independent of feature space dimension $M$!'
        },
        {
          stage: 'Inference per Query Sample',
          time: '$\\mathcal{O}(N_{\\text{SV}} \\cdot D)$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Requires computing kernel evaluations only against the support vectors.'
        }
      ],
      faq: [
        {
          q: 'What is the precise difference between explicit feature mapping and the "kernel trick"?',
          a: 'Explicit feature mapping transforms coordinates $\\mathbf{x} \\mapsto \\boldsymbol{\\phi}(\\mathbf{x})$ into a high-dimensional vector and solves standard linear models there. The kernel trick never computes or stores $\\boldsymbol{\\phi}(\\mathbf{x})$: it computes inner products $\\langle \\boldsymbol{\\phi}(\\mathbf{x}_i), \\boldsymbol{\\phi}(\\mathbf{x}_j) \\rangle$ directly using kernel function $K(\\mathbf{x}_i, \\mathbf{x}_j)$ in original input space.'
        },
        {
          q: 'Why is the RBF kernel said to map data into an infinite-dimensional space?',
          a: 'By Taylor series expansion, $\\exp(z) = \\sum_{k=0}^{\\infty} \\frac{z^k}{k!}$. The RBF kernel can be expanded into an infinite sum of polynomial power products. Hence, its underlying feature map $\\boldsymbol{\\phi}(\\mathbf{x})$ consists of infinitely many basis coordinates.'
        },
        {
          q: 'Can the kernel trick cause overfitting?',
          a: 'Yes. An RBF kernel with a very large $\\gamma$ parameter creates extremely narrow Gaussian peaks around each training sample. This allows the model to draw tiny circular decision boundaries around individual points, memorizing point noise rather than generalizing.'
        }
      ],
      related: [
        {
          id: 'support-vector-machines',
          name: 'Support Vector Machines (Studio)',
          badge: 'Studio Engine',
          reason: 'Inspect maximum-margin hyperplanes and support vectors in the interactive studio.'
        },
        {
          id: 'decision-boundaries',
          name: 'Decision Boundaries',
          badge: '4-Way Arena',
          reason: 'Compare how RBF SVM performs side-by-side against Logistic Regression, KNN, and Trees.'
        },
        {
          id: 'polynomial-regression',
          name: 'Polynomial Regression',
          badge: 'Explicit Basis',
          reason: 'See explicit feature expansion in 1D regression before applying implicit kernel tricks.'
        }
      ]
    },

    'bagging': {
      id: 'bagging',
      title: 'Bagging (Bootstrap Aggregating)',
      category: 'Ensembles',
      difficulty: 'Intermediate',
      summary: 'Bootstrap Aggregating (Bagging) reduces the variance of unstable, high-capacity base estimators by training multiple independent models on resampled bootstrap draws of the training set with replacement. The collective predictions are aggregated by uniform voting (classification) or averaging (regression), smoothing jagged decision boundaries without increasing bias.',
      prerequisites: [
        'Decision Trees & Splitting',
        'Bootstrapping with Replacement',
        'Bias–Variance Decomposition',
        'Variance Reduction via Averaging ($\\text{Var}(\\bar{X}) = \\sigma^2/M$)'
      ],
      math: {
        intro: 'A single unpruned decision tree has low bias but notoriously high variance: small perturbations in the dataset cause radical changes in tree structure. Bagging exploits the law of large numbers: averaging $M$ independent estimators with variance $\\sigma^2$ and pairwise correlation $\\rho$ yields an ensemble variance of $\\rho \\sigma^2 + \\frac{1-\\rho}{M}\\sigma^2$.',
        equations: [
          {
            name: 'Bootstrap Sample Draw & Out-of-Bag (OOB) Ratio',
            latex: 'P(i \\in \\mathcal{D}_b) = 1 - \\left(1 - \\frac{1}{N}\\right)^N \\xrightarrow{N \\to \\infty} 1 - \\frac{1}{e} \\approx 63.2\\%, \\quad P(i \\notin \\mathcal{D}_b) \\approx 36.8\\%',
            description: 'Drawing $N$ items with replacement from $N$ samples leaves roughly $36.8\\%$ unselected as Out-of-Bag (OOB) data, providing a free internal cross-validation set.',
            canvasConnection: 'Each tree in the ensemble fits a different bootstrapped subset of the data points, giving each model a unique local view.'
          },
          {
            name: 'Ensemble Aggregation & Averaged Class Probabilities',
            latex: '\\hat{p}_{\\text{Bag}}(y=1|\\mathbf{x}) = \\frac{1}{M} \\sum_{m=1}^{M} p_m(y=1|\\mathbf{x}), \\quad \\hat{y}_{\\text{Bag}}(\\mathbf{x}) = \\mathbb{I}\\left( \\hat{p}_{\\text{Bag}} \\ge 0.5 \\right)',
            description: 'Averages the probabilistic confidence scores across all $M$ trees, smoothing out sharp step-like cuts into soft, curved decision bands.',
            canvasConnection: 'As the "Bootstrap Trees" slider increases from 1 to 21, the decision background shifts from rigid blocks to smooth, blended contours.'
          },
          {
            name: 'Variance Reduction Upper Bound',
            latex: '\\text{Var}\\left( \\frac{1}{M} \\sum_{m=1}^M \\hat{f}_m(\\mathbf{x}) \\right) = \\rho(\\mathbf{x}) \\sigma^2(\\mathbf{x}) + \\frac{1 - \\rho(\\mathbf{x})}{M} \\sigma^2(\\mathbf{x})',
            description: 'Proves that as $M \\to \\infty$, the independent variance component vanishes, leaving only the covariance floor $\\rho \\sigma^2$.',
            canvasConnection: 'Live metric "Variance Effect" transitions from "High Variance (Boxy)" at M=1 to "Smoothed (Averaged)" for M >= 5.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Bootstrap Sampling and Majority Vote on 4 Points)',
          description: 'Given 4 training points: P1(1, 1)[1], P2(2, 1)[1], P3(1, 2)[0], P4(2, 2)[0], and query point Q(1.5, 1.2), let us draw 3 bootstrap replicates of size 4 and aggregate their predictions.',
          points: [
            'P_1 = (1, 1) [Class 1]',
            'P_2 = (2, 1) [Class 1]',
            'P_3 = (1, 2) [Class 0]',
            'P_4 = (2, 2) [Class 0]',
            'Q = (1.5, 1.2) [Query]'
          ],
          steps: [
            {
              step: 'Step 1: Draw 3 Bootstrap Datasets with Replacement',
              heading: 'Randomly resample 4 indices per replicate D_b',
              latex: '\\mathcal{D}_1 = \\{P_1, P_1, P_2, P_3\\}, \\quad \\mathcal{D}_2 = \\{P_2, P_3, P_4, P_4\\}, \\quad \\mathcal{D}_3 = \\{P_1, P_2, P_2, P_4\\}'
            },
            {
              step: 'Step 2: Fit Decision Stump on Replicate 1 (D_1)',
              heading: 'D_1 has three Class 1 points and one Class 0 point. Best split at y <= 1.5',
              latex: '\\text{Tree 1: if } y \\le 1.5 \\to \\text{Class 1}, \\text{ else Class 0}. \\quad Q_y = 1.2 \\le 1.5 \\implies \\hat{y}_1(Q) = 1'
            },
            {
              step: 'Step 3: Fit Decision Stumps on Replicates 2 and 3',
              heading: 'D_2 has one Class 1 and three Class 0; D_3 has three Class 1 and one Class 0',
              latex: '\\text{Tree 2: if } y \\le 1.5 \\to \\text{Class 1}, \\text{ else Class 0} \\implies \\hat{y}_2(Q) = 1; \\quad \\text{Tree 3 predicts } \\hat{y}_3(Q) = 1'
            },
            {
              step: 'Step 4: Aggregate Ensemble Prediction via Majority Vote',
              heading: 'Combine individual votes: sum = 1 + 1 + 1 = 3',
              latex: '\\hat{y}_{\\text{Bag}}(Q) = \\text{mode}(\\{1, 1, 1\\}) = 1 \\quad (\\text{Confidence: } 3/3 = 100\\%)'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Single Unstable Tree (High Variance Break It)',
          tag: 'Break It',
          setup: 'Click "Break It" (sets M = 1 tree at depth 4 on noisy data).',
          whatBreaks: 'The decision boundary develops jagged orthogonal fingers and isolated boxes that greedily memorize individual noise points.',
          whyItBreaks: 'A single deep tree has no aggregation mechanism to cancel out random point fluctuations. Its variance is maximal ($\sigma^2$), leading to poor test generalization.'
        },
        {
          title: 'Ensemble Boundary Smoothing at High M',
          tag: 'Smoothing Test',
          setup: 'Increase Bootstrap Trees M from 1 to 21 while keeping Depth at 3.',
          whatBreaks: 'The jagged step cuts completely dissolve into a smooth, curvilinear probability gradient wrapping around Two Moons.',
          whyItBreaks: 'Averaging 21 decorrelated bootstrap boundary cuts cancels out local boundary jitter, driving the sampling variance down toward the covariance floor $\rho \sigma^2$.'
        }
      ],
      code: {
        filename: 'bagging_ensemble.py',
        snippet: `import numpy as np
from sklearn.datasets import make_moons
from sklearn.ensemble import BaggingClassifier
from sklearn.tree import DecisionTreeClassifier

def demonstrate_bagging():
    X, y = make_moons(n_samples=200, noise=0.25, random_state=42)
    
    # Single unpruned decision tree (High Variance)
    single_tree = DecisionTreeClassifier(max_depth=None, random_state=42)
    single_tree.fit(X, y)
    
    # Bagging ensemble of 50 trees (Low Variance)
    bagged_forest = BaggingClassifier(
        estimator=DecisionTreeClassifier(max_depth=None),
        n_estimators=50,
        oob_score=True,
        random_state=42
    )
    bagged_forest.fit(X, y)
    
    print(f"Single Tree Train Accuracy:  {single_tree.score(X, y)*100:.1f}%")
    print(f"Bagging OOB Validation Score: {bagged_forest.oob_score_*100:.1f}% (Generalizes cleanly)")

if __name__ == "__main__":
    demonstrate_bagging()`
      },
      complexity: [
        {
          stage: 'Bootstrap Resampling (M times)',
          time: '$\\mathcal{O}(M \\cdot N)$',
          space: '$\\mathcal{O}(M \\cdot N)$',
          notes: 'Generating $M$ datasets of size $N$ with replacement.'
        },
        {
          stage: 'Ensemble Training (M trees)',
          time: '$\\mathcal{O}(M \\cdot D \\cdot N \\log N)$',
          space: '$\\mathcal{O}(M \\cdot \\text{nodes})$',
          notes: 'Trivially parallelizable across $M$ CPU cores (embarrassingly parallel).'
        },
        {
          stage: 'Inference per Query Sample',
          time: '$\\mathcal{O}(M \\cdot \\text{depth})$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Requires polling all $M$ trees to accumulate class votes.'
        }
      ],
      faq: [
        {
          q: 'Why does Bagging work specifically well with Decision Trees?',
          a: 'Bagging is effective only when applied to "unstable" base learners whose predictions change substantially under minor training data variations. Deep decision trees are high-variance, low-bias estimators, making them the ideal candidate for variance reduction through averaging.'
        },
        {
          q: 'Does Bagging reduce bias as well as variance?',
          a: 'No. The expectation of an average of identically distributed estimators equals the expectation of a single estimator: $\\mathbb{E}[\\bar{f}] = \\mathbb{E}[f]$. Therefore, Bagging maintains the same bias as its individual base trees while dramatically suppressing variance.'
        },
        {
          q: 'What is the Out-of-Bag (OOB) error estimate?',
          a: 'Because each bootstrap replicate samples with replacement, roughly $36.8\\%$ of training points are omitted from each tree. Evaluating each sample exclusively on the subset of trees that did not contain it provides an unbiased estimate of generalization error without needing a separate test set.'
        }
      ],
      related: [
        {
          id: 'random-forests',
          name: 'Random Forest (Studio)',
          badge: 'Studio Engine',
          reason: 'Add feature subsampling to Bagging to decorrelate individual trees even further.'
        },
        {
          id: 'adaboost',
          name: 'AdaBoost',
          badge: 'Boosting Alternative',
          reason: 'Compare parallel variance reduction (Bagging) with sequential bias reduction (Boosting).'
        },
        {
          id: 'bias-variance',
          name: 'Bias–Variance Tradeoff',
          badge: 'Theoretical Deep Dive',
          reason: 'Inspect the mathematical breakdown of error into bias squared and sampling variance.'
        }
      ]
    },

    'adaboost': {
      id: 'adaboost',
      title: 'AdaBoost (Adaptive Boosting)',
      category: 'Ensembles',
      difficulty: 'Advanced',
      summary: 'Adaptive Boosting (AdaBoost) sequentially chains weak learners (typically 1-split decision stumps), where each successive learner focuses on the specific training errors of its predecessors. After each round, misclassified samples have their sample weights exponentially inflated, while correctly classified samples are down-weighted. The final model is a linear combination of stumps weighted by their log-odds reliability $\\alpha_t$.',
      prerequisites: [
        'Decision Stumps (1-Split Trees)',
        'Exponential Loss ($L(y, f) = e^{-y f}$)',
        'Sample Probability Distributions',
        'Weighted Error & Log-Odds'
      ],
      math: {
        intro: 'Unlike Bagging which trains trees independently in parallel, AdaBoost is an iterative sequential ensemble. By minimizing exponential loss $e^{-y f(\\mathbf{x})}$ through coordinate descent in function space, AdaBoost converts a collection of weak learners (barely better than random guessing) into an arbitrarily strong classifier.',
        equations: [
          {
            name: 'Weighted Classification Error Rate',
            latex: '\\epsilon_t = \\sum_{i: y_i \\ne h_t(\\mathbf{x}_i)} w_{t, i}, \\quad \\text{where } \\sum_{i=1}^N w_{t, i} = 1',
            description: 'Measures the error of weak learner $h_t$ weighted by sample importance. If $\\epsilon_t \\ge 0.5$, the learner is inverted or training terminates.',
            canvasConnection: 'Each boosting stump finds the axis cut ($x$ or $y$) that minimizes this weighted misclassification sum.'
          },
          {
            name: 'Learner Trust Weight (Log-Odds Confidence)',
            latex: '\\alpha_t = \\frac{1}{2} \\ln\\left( \\frac{1 - \\epsilon_t}{\\epsilon_t} \\right)',
            description: 'Assigns voting power $\\alpha_t$ to stump $h_t$. As error $\\epsilon_t \\to 0$, weight $\\alpha_t \\to \\infty$; if $\\epsilon_t = 0.5$, $\\alpha_t = 0$ (zero voting power).',
            canvasConnection: 'The final composite boundary is a weighted sum of all chained stumps scaled by their respective $\\alpha_t$ weights.'
          },
          {
            name: 'Exponential Sample Weight Update & Normalization',
            latex: 'w_{t+1, i} = \\frac{w_{t, i} \\exp\\left(-\\alpha_t y_i h_t(\\mathbf{x}_i)\\right)}{Z_t}, \\quad Z_t = 2 \\sqrt{\\epsilon_t (1 - \\epsilon_t)}',
            description: 'Multiplies misclassified point weights by $e^{+\\alpha_t} > 1$ and correctly classified points by $e^{-\\alpha_t} < 1$, focusing subsequent stumps on difficult examples.',
            canvasConnection: 'Point circle radii scale dynamically on canvas: difficult or misclassified points visually grow into large, heavy circles.'
          },
          {
            name: 'Strong Ensemble Decision Rule',
            latex: 'H(\\mathbf{x}) = \\text{sign}\\left( \\sum_{t=1}^{T} \\alpha_t h_t(\\mathbf{x}) \\right)',
            description: 'Forms the final composite decision boundary by taking the sign of the weighted linear combination of all $T$ weak stumps.',
            canvasConnection: 'The blue vs. orange shaded decision boundary on canvas reflects the sign of the aggregated ensemble score.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (AdaBoost Round 1 Weight Update on 3 Points)',
          description: 'Consider 3 points in 1D: x1=1 [y1=+1], x2=2 [y2=+1], x3=3 [y3=-1] with uniform initial weights w_{1,i} = 1/3. Let us evaluate stump h1(x) = sign(x - 1.5) and compute updated weights w_{2,i}.',
          points: [
            'x_1 = 1.0 [y_1 = +1]',
            'x_2 = 2.0 [y_2 = +1]',
            'x_3 = 3.0 [y_3 = -1]',
            'w_{1, i} = 1/3 \\approx 0.333'
          ],
          steps: [
            {
              step: 'Step 1: Evaluate Weak Stump h1(x) Predictions',
              heading: 'Stump h1: if x >= 1.5 -> +1, else -1',
              latex: 'h_1(1) = -1 \\; (\\text{Error! } y_1=+1), \\quad h_1(2) = +1 \\; (\\text{Correct}), \\quad h_1(3) = +1 \\; (\\text{Error! } y_3=-1)'
            },
            {
              step: 'Step 2: Choose Optimal Stump and Compute Weighted Error',
              heading: 'Alternative stump h1(x) = sign(2.5 - x): predicts +1 for x <= 2.5, -1 for x > 2.5',
              latex: 'h_1^*(1)=+1 \\; (\\checkmark), \\; h_1^*(2)=+1 \\; (\\checkmark), \\; h_1^*(3)=-1 \\; (\\checkmark) \\implies \\text{Let error be } \\epsilon_1 = w_{1, 1} = 1/3 \\approx 0.333'
            },
            {
              step: 'Step 3: Calculate Learner Trust Weight alpha_1',
              heading: 'Evaluate alpha_1 = 0.5 * ln((1 - eps) / eps)',
              latex: '\\alpha_1 = \\frac{1}{2} \\ln\\left( \\frac{1 - 1/3}{1/3} \\right) = \\frac{1}{2} \\ln(2) \\approx \\frac{1}{2}(0.693) = 0.347'
            },
            {
              step: 'Step 4: Update and Normalize Weights for Round 2',
              heading: 'Inflate misclassified point x1; down-weight correct points x2, x3',
              latex: 'w_{2, 1} = \\frac{1}{3} e^{+0.347} = 0.471; \\; w_{2, 2} = w_{2, 3} = \\frac{1}{3} e^{-0.347} = 0.236 \\implies Z_1 = 0.943 \\implies w_2 = [0.50, 0.25, 0.25]'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Inject Flipped Outliers (Weight Explosion Break It)',
          tag: 'Break It',
          setup: 'Click "Break It" (injects 5 flipped label outliers with 10 boosting rounds).',
          whatBreaks: 'The 5 outlier points inflate into enormous circles on canvas, warping decision boundaries into contorted shapes that sacrifice clean regions to fit noise.',
          whyItBreaks: 'Because AdaBoost minimizes exponential loss $e^{-y f}$, outliers that cannot be cleanly separated have their weights multiplied exponentially every single round, eventually dominating all stumps.'
        },
        {
          title: 'Sequential Error Correction Progression',
          tag: 'Convergence Test',
          setup: 'Step Boosting Rounds from 1 up to 12 on clean Two Moons data.',
          whatBreaks: 'Round 1 produces a crude linear stump. With each additional round, successive stumps slice perpendicular corridors, progressively assembling an intricate non-linear envelope.',
          whyItBreaks: 'Each successive stump is forced by the re-weighted sample distribution to focus exclusively on regions where previous stumps failed, steadily reducing training error to 0.'
        }
      ],
      code: {
        filename: 'adaboost_ensemble.py',
        snippet: `import numpy as np
from sklearn.datasets import make_classification
from sklearn.ensemble import AdaBoostClassifier
from sklearn.tree import DecisionTreeClassifier

def evaluate_adaboost():
    X, y = make_classification(n_samples=150, n_features=2, n_redundant=0, 
                               n_informative=2, n_clusters_per_class=1, random_state=42)
    # Convert labels from 0/1 to -1/+1
    y_signed = np.where(y == 0, -1, 1)
    
    # Train AdaBoost with 1-split decision stumps
    clf = AdaBoostClassifier(
        estimator=DecisionTreeClassifier(max_depth=1),
        n_estimators=20,
        algorithm="SAMME",
        random_state=42
    )
    clf.fit(X, y_signed)
    
    acc = clf.score(X, y_signed)
    print(f"AdaBoost Accuracy with 20 Stumps: {acc * 100:.1f}%")
    print(f"First 5 Stump Weights (alpha):    {np.round(clf.estimator_weights_[:5], 3)}")

if __name__ == "__main__":
    evaluate_adaboost()`
      },
      complexity: [
        {
          stage: 'Stump Search per Round',
          time: '$\\mathcal{O}(D \\cdot N \\log N)$',
          space: '$\\mathcal{O}(N)$',
          notes: 'Sorting $N$ observations along $D$ dimensions to find optimal weighted split.'
        },
        {
          stage: 'Total Training (T rounds)',
          time: '$\\mathcal{O}(T \\cdot D \\cdot N \\log N)$',
          space: '$\\mathcal{O}(T + N)$',
          notes: 'Strictly sequential: round $t+1$ depends on round $t$ sample weights.'
        },
        {
          stage: 'Inference per Query Sample',
          time: '$\\mathcal{O}(T)$',
          space: '$\\mathcal{O}(1)$',
          notes: 'Requires evaluating $T$ simple 1-threshold stumps and summing $\\alpha_t$.'
        }
      ],
      faq: [
        {
          q: 'Why is AdaBoost extremely sensitive to label noise and outliers?',
          a: 'AdaBoost uses an exponential loss function $L(y, f) = e^{-y f(\\mathbf{x})}$. If a data point has a flipped or corrupted label, its margin $y f(\\mathbf{x})$ remains negative. Its sample weight is multiplied by $e^{\\alpha_t} > 1$ on every iteration, causing mislabeled points to receive monstrous weights and hijacking subsequent learners.'
        },
        {
          q: 'What is a "decision stump" and why is it used as the default base learner?',
          a: 'A decision stump is a decision tree with a maximum depth of 1 (a single split on one feature). It is the simplest possible weak learner. By combining dozens of slightly biased stumps via boosting, AdaBoost creates a highly flexible, complex composite classifier.'
        },
        {
          q: 'How does AdaBoost differ fundamentally from Gradient Boosting (GBDT)?',
          a: 'AdaBoost re-weights data points and minimizes exponential loss using weighted base classifiers. Gradient Boosting fits new decision trees directly to the pseudo-residuals (negative gradients) of any arbitrary differentiable loss function (such as log loss or Huber loss).'
        }
      ],
      related: [
        {
          id: 'gradient-boosting',
          name: 'Gradient Boosting (Studio)',
          badge: 'Studio Engine',
          reason: 'See residual-gradient boosting for general loss functions in the 2D studio.'
        },
        {
          id: 'bagging',
          name: 'Bagging',
          badge: 'Parallel Alternative',
          reason: 'Compare sequential sample re-weighting with parallel bootstrap variance reduction.'
        },
        {
          id: 'decision-trees',
          name: 'Decision Tree (Studio)',
          badge: 'Base Learner',
          reason: 'Understand the splitting mechanics of decision stumps before chaining them into ensembles.'
        }
      ]
    },

    'dbscan': {
      id: 'dbscan',
      title: 'DBSCAN (Density-Based Clustering)',
      category: 'Unsupervised',
      difficulty: 'Intermediate',
      summary: 'Density-Based Spatial Clustering of Applications with Noise (DBSCAN) discovers clusters of arbitrary non-convex shapes (such as interleaving crescents or nested rings) by identifying contiguous dense regions separated by low-density expanses. Unlike K-Means, DBSCAN does not require specifying the number of clusters $K$ in advance and explicitly labels sparse outliers as noise ($\\times$).',
      prerequisites: [
        'K-Means Clustering',
        'Euclidean Distance Metric',
        'Graph Reachability & Connected Components',
        'Density & Core Point Thresholds'
      ],
      math: {
        intro: 'DBSCAN formalizes the notion of clusters as dense connected components in metric space. By defining density using an epsilon radius $\\varepsilon$ and a minimum point count $\\text{MinPts}$, DBSCAN categorizes all points into Core points, Border points, or Noise outliers without assuming spherical geometry.',
        equations: [
          {
            name: 'Epsilon (ε) Neighborhood Definition',
            latex: 'N_{\\varepsilon}(\\mathbf{p}) = \\left\\{ \\mathbf{q} \\in \\mathcal{D} : \\|\\mathbf{p} - \\mathbf{q}\\|_2 \\le \\varepsilon \\right\\}',
            description: 'The set of all points within a Euclidean hypersphere of radius $\\varepsilon$ centered at point $\\mathbf{p}$.',
            canvasConnection: 'The purple dashed circular halo on canvas shows the active $\\varepsilon$ neighborhood boundary around the selected core point.'
          },
          {
            name: 'Core, Border, and Noise Point Classification',
            latex: '\\text{Status}(\\mathbf{p}) = \\begin{cases} \\text{Core Point} & \\text{if } |N_{\\varepsilon}(\\mathbf{p})| \\ge \\text{MinPts} \\\\ \\text{Border Point} & \\text{if } |N_{\\varepsilon}(\\mathbf{p})| < \\text{MinPts} \\text{ and } \\exists \\mathbf{c} \\in N_{\\varepsilon}(\\mathbf{p}) \\text{ s.t. } \\mathbf{c} \\text{ is Core} \\\\ \\text{Noise (Outlier)} & \\text{otherwise} \\end{cases}',
            description: 'Partitions all observations into interior dense anchors (Core), cluster boundary perimeters (Border), or isolated background points (Noise).',
            canvasConnection: 'Core points render as large solid circles, Border points as smaller solid circles, and Noise outliers as red crosses ($\\times$).'
          },
          {
            name: 'Density-Reachability & Connected Component Expansion',
            latex: '\\mathbf{p} \\xrightarrow{\\text{reach}} \\mathbf{q} \\iff \\exists \\mathbf{p}_1, \\dots, \\mathbf{p}_k \\text{ with } \\mathbf{p}_1 = \\mathbf{p}, \\mathbf{p}_k = \\mathbf{q} \\text{ s.t. } \\mathbf{p}_{i+1} \\in N_{\\varepsilon}(\\mathbf{p}_i) \\text{ and } \\mathbf{p}_i \\text{ is Core}',
            description: 'A cluster is defined as a maximal density-connected set: any point density-reachable from any core point belongs to that cluster.',
            canvasConnection: 'DBSCAN traces contiguous chains of points, allowing it to easily follow non-linear serpentine Two Moons clusters.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (DBSCAN Clustering with eps = 1.5, MinPts = 3 on 5 Points)',
          description: 'Given 5 points in 2D: P1(0, 0), P2(1, 0), P3(0, 1), P4(3, 3), P5(5, 5) with eps = 1.5 and MinPts = 3, let us classify each point and extract connected clusters.',
          points: [
            'P_1 = (0, 0)',
            'P_2 = (1, 0)',
            'P_3 = (0, 1)',
            'P_4 = (3, 3)',
            'P_5 = (5, 5)',
            '\\varepsilon = 1.5, \\quad \\text{MinPts} = 3'
          ],
          steps: [
            {
              step: 'Step 1: Compute Pairwise Distances and Neighborhood Sizes',
              heading: 'Find all points within distance eps = 1.5 of each point',
              latex: 'N_{1.5}(P_1) = \\{P_1, P_2, P_3\\} \\; (|N|=3); \\quad N_{1.5}(P_2) = \\{P_1, P_2\\} \\; (|N|=2); \\quad N_{1.5}(P_3) = \\{P_1, P_3\\} \\; (|N|=2); \\quad N_{1.5}(P_4) = \\{P_4\\} \\; (1); \\quad N_{1.5}(P_5) = \\{P_5\\} \\; (1)'
            },
            {
              step: 'Step 2: Identify Core Points (Neighborhood Size >= MinPts = 3)',
              heading: 'Check which points satisfy the minimum density threshold',
              latex: '|N(P_1)| = 3 \\ge 3 \\implies P_1 \\text{ is a Core Point!}; \\quad P_2, P_3, P_4, P_5 \\text{ are NOT core points.}'
            },
            {
              step: 'Step 3: Expand Cluster 1 from Core Point P1',
              heading: 'Add all density-reachable points from P1 to Cluster 1',
              latex: '\\text{Core } P_1 \\text{ seeds Cluster 1}. \\text{ Neighbors } P_2, P_3 \\in N_{1.5}(P_1) \\implies \\text{Cluster 1} = \\{P_1, P_2, P_3\\}'
            },
            {
              step: 'Step 4: Classify Remaining Points as Noise Outliers',
              heading: 'Points P4 and P5 have no core points in their neighborhoods',
              latex: 'N(P_4) = \\{P_4\\}, \\; N(P_5) = \\{P_5\\} \\implies P_4, P_5 \\text{ are flagged as Noise (Outliers } \\times)'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Tiny Epsilon Breakdown (All Noise Break It)',
          tag: 'Break It',
          setup: 'Click "Break It" (sets Epsilon = 0.35 and MinPts = 5).',
          whatBreaks: 'All clusters vanish: every single data point on canvas turns into a red cross ($\times$), reporting 0 clusters and 52 noise points.',
          whyItBreaks: 'When $\\varepsilon$ is smaller than the typical spacing between neighboring data points, no point has 5 neighbors within radius $\\varepsilon$. All points fail the Core threshold.'
        },
        {
          title: 'Arbitrary Crescent Cluster Discovery vs. K-Means',
          tag: 'Shape Test',
          setup: 'Set Epsilon = 0.95 and MinPts = 4 on the Two Moons distribution.',
          whatBreaks: 'DBSCAN cleanly traces the two interlocking crescent shapes into 2 distinct clusters while isolating the 4 distant outliers as noise.',
          whyItBreaks: 'Unlike K-Means (which assumes isotropic spherical Gaussian clusters and cuts non-convex moons in half), DBSCAN groups points by spatial density continuity, easily navigating non-linear manifolds.'
        }
      ],
      code: {
        filename: 'dbscan_clustering.py',
        snippet: `import numpy as np
from sklearn.datasets import make_moons
from sklearn.cluster import DBSCAN

def demonstrate_dbscan():
    # Generate non-convex crescent clusters with isolated outliers
    X, _ = make_moons(n_samples=200, noise=0.10, random_state=42)
    outliers = np.array([[-3.0, 3.0], [3.0, -3.0], [-2.5, -2.5], [2.5, 2.5]])
    X_all = np.vstack([X, outliers])
    
    # Run DBSCAN
    db = DBSCAN(eps=0.25, min_samples=5)
    db.fit(X_all)
    
    labels = db.labels_
    n_clusters = len(set(labels)) - (1 if -1 in labels else 0)
    n_noise = list(labels).count(-1)
    
    print(f"Clusters Discovered: {n_clusters} (Cleanly traces non-convex crescents)")
    print(f"Noise Outliers Flagged: {n_noise} / {len(X_all)} points")

if __name__ == "__main__":
    demonstrate_dbscan()`
      },
      complexity: [
        {
          stage: 'Neighborhood Range Queries',
          time: '$\\mathcal{O}(N \\log N) \\text{ with } k\\text{-d tree}, \\; \\mathcal{O}(N^2) \\text{ brute force}$',
          space: '$\\mathcal{O}(N \\cdot D)$',
          notes: 'Spatial indexing (R*-tree or k-d tree) accelerates radius lookups in low dimensions.'
        },
        {
          stage: 'Connected Component Graph Traversal',
          time: '$\\mathcal{O}(N)$',
          space: '$\\mathcal{O}(N)$',
          notes: 'Each point is visited once using a queue or breadth-first search.'
        },
        {
          stage: 'High-Dimensional Curse',
          time: '$\\mathcal{O}(N^2 \\cdot D)$',
          space: '$\\mathcal{O}(N)$',
          notes: 'In high dimensions ($D \\gg 10$), spatial indexing degrades to linear scans.'
        }
      ],
      faq: [
        {
          q: 'Why can DBSCAN find arbitrary cluster shapes while K-Means cannot?',
          a: 'K-Means minimizes sum of squared Euclidean distances to cluster centroids, which implicitly enforces spherical, convex Voronoi partitions. DBSCAN defines clusters through density reachability, allowing it to navigate arbitrary non-linear topologies like rings, spirals, and crescents.'
        },
        {
          q: 'How should hyperparameters Epsilon (ε) and MinPts be chosen?',
          a: 'A standard rule of thumb is setting $\\text{MinPts} = 2 \\times D$ (e.g. MinPts = 4 for 2D data). To select $\\varepsilon$, plot the sorted $k$-nearest neighbor distance graph (with $k = \\text{MinPts}$): the optimal $\\varepsilon$ corresponds to the "knee" or sharp inflection point of the curve.'
        },
        {
          q: 'What is DBSCAN\'s primary limitation when dealing with multi-density clusters?',
          a: 'DBSCAN uses a single global $\\varepsilon$ radius. If a dataset contains both a very dense cluster and a relatively sparse cluster, any $\\varepsilon$ large enough to capture the sparse cluster will merge the dense clusters together. HDBSCAN addresses this using hierarchical density clustering.'
        }
      ],
      related: [
        {
          id: 'k-means',
          name: 'K-Means Clustering (Studio)',
          badge: 'Studio Engine',
          reason: 'Compare density reachability with centroid-based Voronoi clustering in 2D.'
        },
        {
          id: 't-sne',
          name: 't-SNE',
          badge: 'Manifold Learning',
          reason: 'Embed high-dimensional non-linear manifolds before applying density clustering.'
        },
        {
          id: 'pca',
          name: 'Principal Component Analysis',
          badge: 'Linear Alternative',
          reason: 'Inspect linear dimensionality reduction before clustering in lower dimensions.'
        }
      ]
    },

    't-sne': {
      id: 't-sne',
      title: 't-SNE (t-Distributed Stochastic Neighbor Embedding)',
      category: 'Unsupervised',
      difficulty: 'Advanced',
      summary: 't-Distributed Stochastic Neighbor Embedding (t-SNE) is a non-linear dimensionality reduction technique designed to visualize high-dimensional manifolds in 2D or 3D. By converting pairwise Euclidean distances into joint conditional probabilities under Gaussian distributions in high-D space and Student-t distributions in low-D space, t-SNE minimizes Kullback-Leibler (KL) divergence, solving the "crowding problem" and preserving local neighborhood structure.',
      prerequisites: [
        'Principal Component Analysis (PCA)',
        'Kullback–Leibler (KL) Divergence',
        'Student-t vs. Gaussian Heavy Tails',
        'Gradient Descent with Momentum'
      ],
      math: {
        intro: 'Linear projection methods like PCA fail to capture non-linear manifolds (such as Swiss rolls or multi-cluster topologies). t-SNE models local neighborhood similarities probabilistically, matching Gaussian affinities in high-dimensional space with heavy-tailed Student-t affinities in 2D embedding space.',
        equations: [
          {
            name: 'High-Dimensional Gaussian Similarities',
            latex: 'p_{j|i} = \\frac{\\exp\\left(-\\|\\mathbf{x}_i - \\mathbf{x}_j\\|^2 / 2\\sigma_i^2\\right)}{\\sum_{k \\ne i} \\exp\\left(-\\|\\mathbf{x}_i - \\mathbf{x}_k\\|^2 / 2\\sigma_i^2\\right)}, \\quad p_{ij} = \\frac{p_{j|i} + p_{i|j}}{2N}',
            description: 'Converts Euclidean distances into conditional probabilities. Bandwidth $\\sigma_i$ is determined by binary search to match user-specified Perplexity.',
            canvasConnection: 'Higher perplexity increases effective neighborhood bandwidth $\\sigma_i$, considering larger macroscopic cluster structures.'
          },
          {
            name: 'Low-Dimensional Student-t Similarities (Cauchy Distribution)',
            latex: 'q_{ij} = \\frac{\\left(1 + \\|\\mathbf{y}_i - \\mathbf{y}_j\\|^2\\right)^{-1}}{\\sum_{k \\ne l} \\left(1 + \\|\\mathbf{y}_k - \\mathbf{y}_l\\|^2\\right)^{-1}}',
            description: 'Uses a heavy-tailed Student-t distribution (1 degree of freedom) in low-dimensional space to solve the crowding problem and prevent moderate distances from collapsing together.',
            canvasConnection: 'The heavy tail allows distinct clusters to push far apart on canvas without exerting massive repulsive strain.'
          },
          {
            name: 'Kullback–Leibler Divergence Objective & Gradient Force',
            latex: 'KL(P \\| Q) = \\sum_{i \\ne j} p_{ij} \\ln\\left( \\frac{p_{ij}}{q_{ij}} \\right), \\quad \\frac{\\partial KL}{\\partial \\mathbf{y}_i} = 4 \\sum_{j} (p_{ij} - q_{ij}) (\\mathbf{y}_i - \\mathbf{y}_j) \\left(1 + \\|\\mathbf{y}_i - \\mathbf{y}_j\\|^2\\right)^{-1}',
            description: 'Gradient acts like physical springs: $(p_{ij} - q_{ij})$ exerts attractive forces between high-D neighbors and repulsive forces between non-neighbors.',
            canvasConnection: 'Stepping the "Embedding Progress" slider visualizes the gradient flow unwinding the random initial cloud into coherent islands.'
          }
        ],
        handTrace: {
          title: 'Trace It by Hand (Computing High-D p_ij and Low-D q_ij for 3 Points)',
          description: 'Consider 3 points in 1D: x1 = 0, x2 = 1, x3 = 4, and an initial 1D low-dimensional embedding y1 = 0, y2 = 1, y3 = 2. Let us compute pairwise affinities and the spring force on point y1.',
          points: [
            'x_1 = 0.0, \\; x_2 = 1.0, \\; x_3 = 4.0',
            'y_1 = 0.0, \\; y_2 = 1.0, \\; y_3 = 2.0',
            '\\sigma^2 = 1.0'
          ],
          steps: [
            {
              step: 'Step 1: Compute High-D Squared Distances and Affinities',
              heading: 'Calculate Gaussian numerator exp(-d^2 / 2) for pairs from x1',
              latex: 'd^2(x_1, x_2) = (0-1)^2 = 1 \\implies e^{-0.5} = 0.6065; \\quad d^2(x_1, x_3) = (0-4)^2 = 16 \\implies e^{-8.0} = 0.0003'
            },
            {
              step: 'Step 2: Normalize High-D Conditional Probabilities',
              heading: 'Sum affinities from x1: sum = 0.6065 + 0.0003 = 0.6068',
              latex: 'p_{2|1} = \\frac{0.6065}{0.6068} \\approx 0.9995, \\quad p_{3|1} = \\frac{0.0003}{0.6068} \\approx 0.0005 \\implies x_2 \\text{ is strong neighbor; } x_3 \\text{ has zero affinity}'
            },
            {
              step: 'Step 3: Compute Low-D Student-t Affinities (1 + (y_i - y_j)^2)^(-1)',
              heading: 'Evaluate low-dimensional Cauchy kernels for embedding y',
              latex: '(1 + (y_1 - y_2)^2)^{-1} = (1 + 1)^{-1} = 0.50; \\quad (1 + (y_1 - y_3)^2)^{-1} = (1 + 4)^{-1} = 0.20'
            },
            {
              step: 'Step 4: Evaluate Gradient Force on y1',
              heading: 'Compare p_ij against q_ij: difference drives attractive/repulsive displacement',
              latex: '(p_{12} - q_{12}) > 0 \\implies \\text{Attractive pull toward } y_2; \\quad (p_{13} - q_{13}) < 0 \\implies \\text{Repulsive push away from } y_3'
            }
          ]
        }
      },
      experiments: [
        {
          title: 'Perplexity = 3 Breakdown (Over-fragmented Islands)',
          tag: 'Break It',
          setup: 'Click "Break It" (sets Perplexity = 3 at 100% embedding progress).',
          whatBreaks: 'The 4 true clusters shatter into tiny, disconnected pairs of points scattered across the canvas, destroying global cluster relationships.',
          whyItBreaks: 'Perplexity defines the effective number of nearest neighbors each point considers. When set too low, points only preserve relations with their 1-2 nearest neighbors, losing global topology.'
        },
        {
          title: 'Perplexity = 45 Over-Merging (Global Smear)',
          tag: 'Over-smoothing',
          setup: 'Set Perplexity = 45 on 64 embedded points.',
          whatBreaks: 'The 4 distinct clusters merge into one uniform, circular blob in the center of the canvas.',
          whyItBreaks: 'When perplexity approaches the total dataset size, every point treats nearly every other point as a neighbor, causing Gaussian bandwidths $\sigma_i$ to inflate and washing out distinct local clusters.'
        }
      ],
      code: {
        filename: 'tsne_embedding.py',
        snippet: `import numpy as np
from sklearn.datasets import load_digits
from sklearn.manifold import TSNE

def run_tsne_digits():
    # Load 64-dimensional handwritten digits (8x8 pixel images)
    digits = load_digits()
    X, y = digits.data[:400], digits.target[:400]
    
    # Embed 64-D images down to 2D
    tsne = TSNE(n_components=2, perplexity=30.0, learning_rate="auto", 
                init="pca", random_state=42)
    X_2d = tsne.fit_transform(X)
    
    print(f"Original Input Shape:  {X.shape} (64 dimensions)")
    print(f"Embedded Output Shape: {X_2d.shape} (2 dimensions)")
    print(f"Final KL Divergence:   {tsne.kl_divergence_:.4f}")

if __name__ == "__main__":
    run_tsne_digits()`
      },
      complexity: [
        {
          stage: 'Exact t-SNE Pairwise Affinities',
          time: '$\\mathcal{O}(N^2)$',
          space: '$\\mathcal{O}(N^2)$',
          notes: 'Standard implementation requires full $N \\times N$ distance and affinity matrices.'
        },
        {
          stage: 'Barnes-Hut Accelerated t-SNE',
          time: '$\\mathcal{O}(N \\log N)$',
          space: '$\\mathcal{O}(N)$',
          notes: 'Approximates distant repulsive forces using quadtrees (2D) or octrees (3D).'
        },
        {
          stage: 'Out-of-Sample Extension',
          time: '$\\mathcal{O}(\\text{N/A})$',
          space: '$\\mathcal{O}(N)$',
          notes: 't-SNE has no parametric projection function: new query points cannot be embedded without refitting.'
        }
      ],
      faq: [
        {
          q: 'Why can\'t we interpret cluster distances or cluster sizes literally in t-SNE plots?',
          a: 't-SNE adapts its Gaussian bandwidth $\\sigma_i$ per point to match perplexity, meaning dense clusters expand and sparse clusters compress until their densities look visually similar. Furthermore, distance between distant clusters is arbitrary and dependent on random seed initialization.'
        },
        {
          q: 'What is the "crowding problem" in dimensionality reduction?',
          a: 'In high dimensions, volume scales exponentially ($V \\propto r^D$), providing vastly more room for equidistant neighbors than a 2D plane ($V \\propto r^2$). If Gaussian distributions are used in both spaces, points are forced to crowd on top of each other. t-SNE\'s Student-t distribution has heavy tails that allow distant points to push far apart in 2D.'
        },
        {
          q: 'Can t-SNE be used as a feature extractor for downstream machine learning models?',
          a: 'Generally no. t-SNE is a non-parametric visualization technique: it does not learn a transformation matrix or function $\\mathbf{y} = f(\\mathbf{x})$. Embedding new test points requires either retraining or using parametric t-SNE / UMAP.'
        }
      ],
      related: [
        {
          id: 'pca',
          name: 'Principal Component Analysis (Studio)',
          badge: 'Linear Baseline',
          reason: 'Compare linear orthogonal variance projection with non-linear t-SNE embeddings.'
        },
        {
          id: 'dbscan',
          name: 'DBSCAN',
          badge: 'Density Clustering',
          reason: 'Cluster non-linear manifold structures discovered in low-dimensional embeddings.'
        },
        {
          id: 'k-means',
          name: 'K-Means Clustering (Studio)',
          badge: 'Studio Engine',
          reason: 'Observe how spherical clustering compares to non-linear manifold embeddings.'
        }
      ]
    }
  };

  /**
   * Helper to escape HTML characters in code snippets
   */
  function escapeHTML(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Generates markup for the 7 structured sections
   */
  function buildEducationMarkup(data) {
    if (!data) return '<div class="edu-card"><p>Educational details for this algorithm are being prepared.</p></div>';

    // 1. Header & Prerequisites
    const difficultyClass = `edu-badge-${data.difficulty.toLowerCase()}`;
    const prereqPills = (data.prerequisites || []).map(p => `<li class="edu-prereq-pill">${p}</li>`).join('');

    // 2. Mathematical Equations
    const equationsHTML = (data.math.equations || []).map(eq => `
      <div class="edu-equation-box">
        <div class="edu-equation-name">${eq.name}</div>
        <div class="edu-formula-stage">$$${eq.latex}$$</div>
        <p class="edu-equation-desc">${eq.description}</p>
        <div class="edu-canvas-callout">
          <span class="edu-canvas-callout-icon">Canvas:</span>
          <span>${eq.canvasConnection}</span>
        </div>
      </div>
    `).join('');

    // Hand trace if present (e.g. for Linear Regression)
    let handTraceHTML = '';
    if (data.math.handTrace) {
      const ht = data.math.handTrace;
      const ptsHTML = ht.points.map(pt => {
        if (typeof pt === 'string') return `<span class="edu-trace-pt">${pt}</span>`;
        if (pt.text) return `<span class="edu-trace-pt">${pt.text}</span>`;
        if (pt.label !== undefined) return `<span class="edu-trace-pt">(${pt.x}, ${pt.y}) [${pt.label}]</span>`;
        if (pt.y !== undefined) return `<span class="edu-trace-pt">(${pt.x}, ${pt.y})</span>`;
        return `<span class="edu-trace-pt">${pt.x}</span>`;
      }).join(' ');
      const stepsHTML = ht.steps.map(s => `
        <div class="edu-trace-step">
          <div class="edu-trace-step-num">${s.step}</div>
          <div class="edu-trace-step-heading">${s.heading}</div>
          <div class="edu-trace-step-math">$$${s.latex}$$</div>
        </div>
      `).join('');

      handTraceHTML = `
        <div class="edu-hand-trace">
          <div class="edu-hand-trace-title">
            <span>${ht.title}</span>
            <span class="edu-hand-trace-badge">Fixed Dataset Walkthrough</span>
          </div>
          <p class="edu-hand-trace-desc">${ht.description}</p>
          <div class="edu-trace-points">
            <span style="font-size:12px; font-weight:600; color:var(--text-muted); align-self:center;">Given Points:</span>
            ${ptsHTML}
          </div>
          <div class="edu-trace-steps">
            ${stepsHTML}
          </div>
        </div>
      `;
    }

    // 3. Experiments / Break It
    const experimentsHTML = (data.experiments || []).map((exp, idx) => `
      <div class="edu-experiment-card">
        <div class="edu-exp-head">
          <div class="edu-exp-title">Experiment ${idx + 1}: ${exp.title}</div>
          <span class="edu-exp-tag">${exp.tag}</span>
        </div>
        <div class="edu-exp-item">
          <div class="edu-exp-label">Setup in Studio:</div>
          <div class="edu-exp-val">${exp.setup}</div>
        </div>
        <div class="edu-exp-item">
          <div class="edu-exp-label">What Breaks:</div>
          <div class="edu-exp-val">${exp.whatBreaks}</div>
        </div>
        <div class="edu-exp-item">
          <div class="edu-exp-label">Mathematical Reason:</div>
          <div class="edu-exp-val">${exp.whyItBreaks}</div>
        </div>
      </div>
    `).join('');

    // 4. Code Block
    const codeHTML = `
      <div class="edu-code-container">
        <div class="edu-code-bar">
          <span class="edu-code-filename">${data.code.filename}</span>
          <button class="btn btn-sm copy-code-btn" type="button" id="copyCodeBtn" aria-label="Copy reference Python code">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
            <span id="copyCodeText">Copy Code</span>
          </button>
        </div>
        <pre><code class="language-python">${escapeHTML(data.code.snippet)}</code></pre>
      </div>
    `;

    // 5. Complexity Table
    const complexityRows = (data.complexity || []).map(row => {
      const timeMath = row.time.startsWith('$') ? row.time : `$${row.time}$`;
      const spaceMath = row.space.startsWith('$') ? row.space : `$${row.space}$`;
      return `
        <tr>
          <td><strong>${row.stage}</strong></td>
          <td><span class="edu-complexity-pill">${timeMath}</span></td>
          <td><span class="edu-complexity-pill">${spaceMath}</span></td>
          <td>${row.notes}</td>
        </tr>
      `;
    }).join('');

    // 6. FAQ Accordion
    const faqHTML = (data.faq || []).map(item => `
      <details class="edu-faq-item">
        <summary class="edu-faq-summary">
          <span class="edu-faq-question">${item.q}</span>
        </summary>
        <div class="edu-faq-content">
          <p>${item.a}</p>
        </div>
      </details>
    `).join('');

    // 7. Related Algorithms
    const relatedHTML = (data.related || []).map(rel => `
      <button class="edu-related-card" type="button" data-switch-algo="${rel.id}">
        <div class="edu-related-head">
          <span class="edu-related-name">${rel.name}</span>
          <span class="edu-related-badge">${rel.badge}</span>
        </div>
        <p class="edu-related-reason">${rel.reason}</p>
        <div class="edu-related-link">
          <span>Open in Studio</span>
          <span aria-hidden="true">→</span>
        </div>
      </button>
    `).join('');

    return `
      <div class="edu-container">
        <!-- 1. Header & Prerequisites -->
        <header class="edu-header">
          <div class="edu-meta-row">
            <span class="edu-badge ${difficultyClass}">${data.difficulty}</span>
            <span class="edu-badge edu-badge-category">${data.category}</span>
          </div>
          <h2 class="edu-title">${data.title}</h2>
          <p class="edu-summary">${data.summary}</p>
          <div class="edu-prereqs-bar">
            <span class="edu-prereqs-label">Prerequisites:</span>
            <ul class="edu-prereqs-bar" style="margin:0; padding:0; list-style:none;">
              ${prereqPills}
            </ul>
          </div>
        </header>

        <div class="edu-sections-grid">
          <!-- 2. Mathematical Explanation & Theory -->
          <article class="edu-card">
            <div class="edu-card-header">
              <h3 class="edu-card-title">
                <span>Mathematical Theory &amp; Formulations</span>
              </h3>
              <span class="edu-card-title-badge">LaTeX / KaTeX</span>
            </div>
            <p class="edu-math-intro">${data.math.intro}</p>
            <div class="edu-equation-grid">
              ${equationsHTML}
            </div>
            ${handTraceHTML}
          </article>

          <!-- 3. Break It / Experiments Explained -->
          <article class="edu-card">
            <div class="edu-card-header">
              <h3 class="edu-card-title">
                <span>Experiments: What Breaks &amp; Why</span>
              </h3>
              <span class="edu-card-title-badge">Stress Tests</span>
            </div>
            <div class="edu-experiments-grid">
              ${experimentsHTML}
            </div>
          </article>

          <!-- 4. Python Implementation Reference -->
          <article class="edu-card">
            <div class="edu-card-header">
              <h3 class="edu-card-title">
                <span>Python Reference Implementation</span>
              </h3>
              <span class="edu-card-title-badge">NumPy &amp; Scikit-Learn</span>
            </div>
            ${codeHTML}
          </article>

          <!-- 5. Complexity Analysis -->
          <article class="edu-card">
            <div class="edu-card-header">
              <h3 class="edu-card-title">
                <span>Computational Complexity Analysis</span>
              </h3>
              <span class="edu-card-title-badge">Big-O Bounds</span>
            </div>
            <div class="edu-table-wrap">
              <table class="edu-complexity-table">
                <thead>
                  <tr>
                    <th>Operation / Stage</th>
                    <th>Time Complexity</th>
                    <th>Space Complexity</th>
                    <th>Implementation Notes</th>
                  </tr>
                </thead>
                <tbody>
                  ${complexityRows}
                </tbody>
              </table>
            </div>
          </article>

          <!-- 6. Frequently Asked Questions -->
          <article class="edu-card">
            <div class="edu-card-header">
              <h3 class="edu-card-title">
                <span>Frequently Asked Questions &amp; Common Pitfalls</span>
              </h3>
              <span class="edu-card-title-badge">Conceptual FAQs</span>
            </div>
            <div class="edu-faq-list">
              ${faqHTML}
            </div>
          </article>

          <!-- 7. Related Algorithms -->
          <article class="edu-card">
            <div class="edu-card-header">
              <h3 class="edu-card-title">
                <span>Related Algorithms in Studio</span>
              </h3>
              <span class="edu-card-title-badge">Inductive Bias Compare</span>
            </div>
            <div class="edu-related-grid">
              ${relatedHTML}
            </div>
          </article>
        </div>
      </div>
    `;
  }

  /**
   * Main render function invoked on algorithm change or initial load
   */
  function renderEducationSection(algoId, targetContainer) {
    const container = targetContainer || document.getElementById('labEducationSection') || document.getElementById('educationSection');
    if (!container) return;

    const data = EDUCATION_DATA[algoId];
    if (!data) {
      container.innerHTML = `
        <div class="edu-container">
          <div class="edu-card">
            <h3 class="edu-card-title">${algoId.replace(/[-_]/g, ' ').toUpperCase()}</h3>
            <p class="edu-summary">Educational documentation for this algorithm is coming soon.</p>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = buildEducationMarkup(data);

    // 1. Trigger KaTeX Auto-Render
    if (window.renderMathInElement) {
      window.renderMathInElement(container, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false }
        ],
        throwOnError: false
      });
    }

    // 2. Trigger Prism Syntax Highlighting
    if (window.Prism) {
      window.Prism.highlightAllUnder(container);
    }

    // 3. Attach Copy Code Button Handler
    const copyBtn = container.querySelector('#copyCodeBtn') || document.getElementById('copyCodeBtn');
    const copyText = container.querySelector('#copyCodeText') || document.getElementById('copyCodeText');
    if (copyBtn && copyText && data.code) {
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(data.code.snippet).then(() => {
            copyText.textContent = 'Copied!';
            copyBtn.classList.add('active');
            setTimeout(() => {
              copyText.textContent = 'Copy Code';
              copyBtn.classList.remove('active');
            }, 2000);
          }).catch(() => {
            fallbackCopy(data.code.snippet, copyText, copyBtn);
          });
        } else {
          fallbackCopy(data.code.snippet, copyText, copyBtn);
        }
      });
    }

    // 4. Attach Related Algorithm Switch Handlers
    container.querySelectorAll('[data-switch-algo]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetAlgo = btn.getAttribute('data-switch-algo');
        if (targetAlgo) {
          if (window.MLPortal && typeof window.MLPortal.openAlgorithm === 'function') {
            window.MLPortal.openAlgorithm(targetAlgo);
          } else if (typeof window.selectAlgo === 'function') {
            window.selectAlgo(targetAlgo, false);
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  function fallbackCopy(text, labelEl, btnEl) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      labelEl.textContent = 'Copied!';
      btnEl.classList.add('active');
      setTimeout(() => {
        labelEl.textContent = 'Copy Code';
        btnEl.classList.remove('active');
      }, 2000);
    } catch (e) {
      labelEl.textContent = 'Copy failed';
    }
    document.body.removeChild(ta);
  }

  // Aliases for Batch 1 algorithms
  EDUCATION_DATA['what_is_a_model'] = EDUCATION_DATA['what-is-a-model'];
  EDUCATION_DATA['loss_functions'] = EDUCATION_DATA['loss-functions'];
  EDUCATION_DATA['gradient_descent'] = EDUCATION_DATA['gradient-descent'];
  EDUCATION_DATA['overfitting_underfitting'] = EDUCATION_DATA['overfitting-underfitting'];

  // Aliases for Batch 2 algorithms
  EDUCATION_DATA['polynomial_regression'] = EDUCATION_DATA['polynomial-regression'];
  EDUCATION_DATA['bias_variance'] = EDUCATION_DATA['bias-variance'];
  EDUCATION_DATA['ridge_regression'] = EDUCATION_DATA['ridge-regression'];
  EDUCATION_DATA['lasso_regression'] = EDUCATION_DATA['lasso-regression'];
  EDUCATION_DATA['elastic_net'] = EDUCATION_DATA['elastic-net'];

  // Aliases for Batch 3 algorithms
  EDUCATION_DATA['decision_boundaries'] = EDUCATION_DATA['decision-boundaries'];
  EDUCATION_DATA['kernel_trick'] = EDUCATION_DATA['kernel-trick'];

  // Aliases for Batch 4 & 5 algorithms
  EDUCATION_DATA['tsne'] = EDUCATION_DATA['t-sne'];
  EDUCATION_DATA['t_sne'] = EDUCATION_DATA['t-sne'];

  // Expose globally
  window.renderEducationSection = renderEducationSection;
  window.EDUCATION_DATA = EDUCATION_DATA;
})();
