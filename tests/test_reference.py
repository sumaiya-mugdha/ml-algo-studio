"""Run from the repository root with python -m unittest discover -s tests."""
import json
import subprocess
import unittest

import numpy as np
from fastapi.testclient import TestClient
from sklearn.decomposition import PCA
from sklearn.linear_model import LinearRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier

from api import app


class ReferenceTests(unittest.TestCase):
    def setUp(self):
        rng = np.random.default_rng(91)
        self.x = rng.normal(size=(48, 2))
        self.y = (self.x[:, 0] > 0).astype(int)
        self.points = [dict(x=x, y=y, label=int(c)) for (x,y),c in zip(self.x,self.y)]
        self.q = rng.normal(size=(60,2))

    def test_logistic_figures(self):
        scores = [-1000, -30, -1.25, 0, 1.25, 30, 1000]
        script = """
        const ml = require('./js/algorithms');
        const z = JSON.parse(process.argv[1]);
        console.log(JSON.stringify(z.map(v => [ml.sigmoid(v), ml.binaryLogLoss(v,0), ml.binaryLogLoss(v,1)])));
        """
        result = json.loads(subprocess.check_output(['node','-e',script,json.dumps(scores)]))
        z = np.array(scores)
        expected = np.column_stack((np.exp(-np.logaddexp(0,-z)),np.logaddexp(0,z),np.logaddexp(0,-z)))
        np.testing.assert_allclose(result,expected,rtol=1e-12,atol=1e-15)

    def test_regularization(self):
        from sklearn.linear_model import Ridge, ElasticNet, Lasso
        script = """
        global.window=global;
        require('./js/labs_foundations.js');
        console.log(JSON.stringify([0,.4,1].map(t=>MLLabUtils.regularize(2,-.5,.6,.3,t))));
        """
        results = json.loads(subprocess.check_output(['node','-e',script]))
        u = np.array([-1.,-1.,1.,1.])
        v = np.array([-1.,1.,-1.,1.])
        x = np.column_stack((u,.6*u+.8*v))
        y = x @ np.array([2.,-.5])
        models = [Ridge(alpha=len(x)*.3, fit_intercept=False),
                  ElasticNet(alpha=.3,l1_ratio=.4,tol=1e-12,fit_intercept=False),
                  Lasso(alpha=.3,tol=1e-12,fit_intercept=False)]
        for got, model in zip(results,models):
            np.testing.assert_allclose(got,model.fit(x,y).coef_,atol=1e-8,rtol=0)

    def test_reference(self):
        script = """
        const ml = require('./js/algorithms');
        const [p,q] = JSON.parse(require('fs').readFileSync(0,'utf8'));
        const svm = ml.fitRBF(p);
        const tree = ml.fitDecisionTree(p,3,2);
        const line = ml.fitLinearRegressionOLS(p);
        console.log(JSON.stringify([q.map(svm),q.map(v=>ml.predictTree(tree,v)),
            q.map(v=>ml.predictKNN(p,v,3,'euclidean').label),
            [line.w,line.b],ml.fitPCA(p).ratio1]));
        """
        inp = json.dumps([self.points,[dict(x=x,y=y) for x,y in self.q]])
        result = json.loads(subprocess.check_output(['node','-e',script],input=inp,text=True))
        models = [SVC(C=2.5,gamma=.38,tol=1e-6), DecisionTreeClassifier(max_depth=3,random_state=42),
                  KNeighborsClassifier(n_neighbors=3,algorithm="kd_tree")]
        for model, values in zip(models,result):
            np.testing.assert_array_equal(model.fit(self.x,self.y).predict(self.q),values)
        line = LinearRegression().fit(self.x[:,:1],self.x[:,1])
        np.testing.assert_allclose([line.coef_[0],line.intercept_],result[3])
        self.assertAlmostEqual(PCA().fit(self.x).explained_variance_ratio_[0],result[4])

    def test_api(self):
        client = TestClient(app)
        for url in ('/', '/js/evaluation.js', '/css/portal.css'):
            self.assertEqual(client.get(url).status_code,200)
        for model in ('knn','decision_tree'):
            payload = dict(model=model,points=self.points)
            result = client.post('/evaluate',json=payload).json()
            self.assertEqual(result['n_train']+result['n_test'],48)
            self.assertEqual(result['n_test'],10)
            self.assertEqual(result,client.post('/evaluate',json=payload).json())
        for body in [dict(model='knn',points=self.points,k=49),dict(model='knn',points=[])]:
            self.assertEqual(client.post('/evaluate',json=body).status_code,422)
