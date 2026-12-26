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
