import contextlib
import io
import json
import subprocess
import unittest

import numpy as np
from fastapi.testclient import TestClient

from api import app
from lessons import LESSONS


class LessonTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.cases = json.loads(subprocess.check_output(["node", "tests/lesson_inputs.js"]))

    def run_case(self, topic, payload=None):
        data = self.cases[topic]["payload"] if payload is None else payload
        response = self.client.post("/lessons/"+topic, json=data)
        self.assertEqual(response.status_code, 200, response.text[:200])
        return response.json()

    def test_live_views(self):
        self.assertEqual(len(self.cases),28)
        self.assertEqual(set(LESSONS),set(self.cases))
        for topic, case in self.cases.items():
            with self.subTest(topic=topic):
                result = self.run_case(topic)
                self.assertTrue(result["rows"])
                self.assertEqual(len(result["plots"]),2)
                for axes in result["plots"]:
                    self.assertEqual(len(axes),2)
                    self.assertTrue(set(axes)<=set(result["columns"]))
                for row in result["rows"]:
                    self.assertEqual(len(row),len(result["columns"]))
                compile(case["code"]["snippet"], topic, "exec")
                # Only the repository's own source is executed, never a request body.
                from api import lesson_source
                src = lesson_source(topic)
                env = {}
                exec(src["source"],env)
                data = case["payload"]
                x,y = np.asarray(data["points"],float).reshape(-1,2).T
                replay = env[src["function"]](x,y,data["params"],data["model"])
                self.assertEqual(json.loads(json.dumps(replay, default=lambda v:v.item())),result)

    def test_examples(self):
        for name in ["loss-functions","gradient-descent","perceptron","attention",
                     "backpropagation","activation-functions"]:
            outputs = []
            for key in ["snippet","numpy"]:
                if key in self.cases[name]["code"]:
                    env = {}
                    with contextlib.redirect_stdout(io.StringIO()):
                        exec(self.cases[name]["code"][key],env)
                    outputs.append(env)
            if name=="loss-functions":
                for example in outputs:
                    self.assertEqual((example["mae"], example["mse"]), (2,20))
                    self.assertEqual(example["rows"][-1][4:],(2,True,False))
            if name=="gradient-descent":
                np.testing.assert_allclose(np.array(outputs[0]["history"][1:]),np.array(outputs[1]["history"][1:]))
                np.testing.assert_allclose(outputs[0]["history"][1][2:4],[-2.624,.9152])

    def test_boundaries(self):
        loss = self.run_case("loss-functions")
        self.assertEqual(loss["rows"][-1][-2:],[2,"IQR only"])
        data = {"points":[[i,0] for i in range(9)]+[[9,10]],"params":{"raw":False,"w":0,"b":0}}
        self.assertEqual(self.run_case("loss-functions",data)["rows"][-1][-2:],[3,"Both"])
        data["points"].pop()
        self.assertEqual(self.run_case("loss-functions",data)["rows"][0][-2:],[None,"Neither"])
        steps=self.run_case("gradient-descent")["rows"]
        self.assertAlmostEqual(steps[0][4],17.288)
        self.assertAlmostEqual(steps[1][3],.9152)
        self.assertAlmostEqual(sum(r[-1] for r in self.run_case("attention")["rows"]),1)
        start=self.run_case("t-sne",{"params":{"perp":20,"iter":0}})
        end=self.run_case("t-sne")
        self.assertEqual(start["rows"][0][:6],end["rows"][0][:6])
        self.assertNotEqual(start["rows"][0][6:8],end["rows"][0][6:8])
        self.assertLess(sum(r[-1] for r in end["rows"]),sum(r[-1] for r in start["rows"]))

    def test_log_loss(self):
        data = {"points":[[-1,0],[0,1],[1,0]],"params":{"labels":[1,0,1]},
                "model":{"w1":1000,"w2":0,"b":0}}
        rows = self.run_case("logistic_reg",data)["rows"]
        np.testing.assert_allclose([r[-1] for r in rows],[1000,np.log(2),0])
        data["model"]["w1"] = -1000
        changed = self.run_case("logistic_reg",data)["rows"]
        np.testing.assert_allclose([r[-1] for r in changed],[0,np.log(2),1000])

    def test_validation(self):
        for name,payload in [("knn",{}),("t-sne",{"params":{"iter":10000}}),
                             ("gradient-descent",{"params":{"rates":[3],"w":0,"b":1}}),
                             ("knn",{"points":[[1,1]]*501})]:
            self.assertEqual(self.client.post("/lessons/"+name,json=payload).status_code,422)
        self.assertEqual(self.client.post("/lessons/missing",json={}).status_code,404)
