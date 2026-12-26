"""Exercise the editable programs, training history, and opt-in execution boundary."""
import contextlib
import io
import json
import os
import subprocess
import unittest
from unittest.mock import patch

import numpy as np
from fastapi.testclient import TestClient
from threadpoolctl import threadpool_limits

from api import app, lesson_source
from runner import command, MAX_CODE


class PlaygroundTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.cases = json.loads(subprocess.check_output(["node", "tests/lesson_inputs.js"]))
        sources = {key: lesson_source(key) for key in cls.cases}
        js = """
        global.window=global;
        require('./js/playground');
        const src=JSON.parse(require('fs').readFileSync(0,'utf8'));
        const cases=JSON.parse(require('child_process').execFileSync('node',['tests/lesson_inputs.js']));
        const programs={};
        for(const [topic, item] of Object.entries(cases)){
          programs[topic]=Playground.program(topic,src[topic],JSON.stringify(item.payload));
        }
        process.stdout.write(JSON.stringify(programs));
        """
        cls.programs = json.loads(subprocess.check_output(
            ["node","-e",js],input=json.dumps(sources).encode()))

    def test_generated_programs(self):
        self.assertEqual(len(self.programs), 28)
        with contextlib.redirect_stdout(io.StringIO()), threadpool_limits(limits=1):
            for topic, code in self.programs.items():
                with self.subTest(topic=topic):
                    # Only the repository fixtures and shipped lesson sources are run here.
                    env = {"__name__": "__main__"}
                    exec(compile(code, "playground.py", "exec"), env)
                    result = json.loads(json.dumps(env["result"], default=lambda v:v.tolist(), allow_nan=False))
                    self.assertEqual(len(result["plots"]), 2)
                    self.assertTrue(result["rows"])
                    expected = self.client.post("/lessons/"+topic, json=self.cases[topic]["payload"]).json()
                    self.assertEqual(result["columns"],expected["columns"])
                    for row, reference in zip(result["rows"],expected["rows"],strict=True):
                        for value, target in zip(row,reference,strict=True):
                            if isinstance(value, (int,float)):
                                self.assertAlmostEqual(value,target,places=6)
                            else:
                                self.assertEqual(value,target)

    def test_reference_programs(self):
        with contextlib.redirect_stdout(io.StringIO()), threadpool_limits(limits=1):
            for topic, example in self.cases.items():
                for variant in ("snippet","numpy"):
                    with self.subTest(topic=topic,variant=variant):
                        exec(compile(example["code"][variant],topic,"exec"),{"__name__":"__main__"})

    def test_trajectory_matches_step_functions(self):
        points = [[-1,0],[0,2],[1,1],[2,-1]]
        for name, start in [("linear_reg",[0,0]),("logistic_reg",[0.4,-0.4,0])]:
            data = dict(start=start,points=points,labels=[0,1,1,0],rate=.18)
            result = self.client.post("/training/"+name,json=data)
            self.assertEqual(result.status_code,200)
            js = """
            const m=require('./js/algorithms'), data=JSON.parse(process.argv[1]);
            const points=data.points.map(([x,y],i)=>({x,y,label:data.labels[i]}));
            const binary=data.start.length===3;
            let model=binary?m.evalLogisticRegression(points,...data.start):m.evalLinearRegression(points,...data.start);
            let rows=[];
            for(let i=0;i<80;i++){
              model=(binary?m.stepLogisticRegression:m.stepLinearRegressionGD)(points,model,data.rate);
              rows.push(binary?[model.w1,model.w2,model.b]:[model.w,model.b]);
            }
            console.log(JSON.stringify(rows));
            """
            expected = json.loads(subprocess.check_output(["node","-e",js,json.dumps(data)]))
            np.testing.assert_allclose([frame["weights"] for frame in result.json()],expected,atol=1e-12)
            self.assertEqual(self.client.post("/training/"+name,json={**data,"steps":81}).status_code,422)

    def test_density_matches_sklearn(self):
        from sklearn.cluster import DBSCAN
        # Includes a border point that is visited before any core point.
        points = [[i,0] for i in [0,.1,.2,.35,2,3,3.1,3.2,3.35]]
        with threadpool_limits(limits=1):
            for eps,minimum in [(.26,4),(.2,2),(.01,2),(.4,1)]:
                expected=DBSCAN(eps=eps,min_samples=minimum).fit(points)
                payload={"points":points,"params":{"eps":eps,"minPts":minimum}}
                actual=self.client.post("/lessons/dbscan",json=payload).json()["rows"]
                np.testing.assert_array_equal([row[3] for row in actual],expected.labels_)
                self.assertEqual([i for i,row in enumerate(actual) if row[-1]=="Core"],
                                 list(expected.core_sample_indices_))

    def test_runner_is_opt_in(self):
        key = "x"*40
        with patch.dict(os.environ,{"ML_STUDIO_RUN_KEY":""}), patch("runner.isolated") as execute:
            def submit(code="print(1)", token=key):
                return self.client.post("/playground/run",content=code,headers={"Authorization":"Bearer "+token})
            self.assertEqual(submit().status_code,503)
            os.environ["ML_STUDIO_RUN_KEY"] = key
            self.assertEqual(submit(token="invalid").status_code,403)
            with patch("runner.shutil.which",return_value=None):
                self.assertEqual(submit().status_code,503)
            with patch("runner.shutil.which",return_value="docker"):
                self.assertEqual(submit("x"*(MAX_CODE+1)).status_code,413)
                execute.assert_not_called()
                execute.return_value={"ok":True,"output":"1"}
                self.assertEqual(submit().json()["output"],"1")
                execute.assert_called_once()
        args = command("docker","test")
        for flag in ["--runtime=runsc","--network=none","--read-only","--cap-drop=ALL","--memory=512m"]:
            self.assertIn(flag,args)
        self.assertFalse(any(x.startswith(("--volume","--mount","--privileged")) for x in args))
