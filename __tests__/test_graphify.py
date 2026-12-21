# Copyright 2026 Zaphiro Technologies
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.

import os
from pathlib import Path
import subprocess
import tempfile
import unittest

import yaml


WORKFLOW = Path(__file__).resolve().parents[1] / ".github/workflows/graphify.yaml"
STEPS = yaml.safe_load(WORKFLOW.read_text())["jobs"]["update-graph"]["steps"]
GUARD = next(step for step in STEPS if step.get("id") == "guard")


class GraphifyGuardTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.directory = Path(temporary.name)
        self.graphify = self.directory / ".graphify"
        self.output = self.directory / "output"
        self.git("init", "-b", "main")
        self.git("commit", "--allow-empty", "-m", "Initial commit")

    def git(self, *arguments):
        subprocess.run(
            ["git", "-c", "user.name=Graphify Test", "-c", "user.email=test@example.invalid",
             "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", *arguments],
            cwd=self.directory, check=True, capture_output=True, text=True,
        )

    def create_outputs(self, *names):
        self.graphify.mkdir(exist_ok=True)
        for name in names:
            (self.graphify / name).write_text("{}")

    def run_guard(self):
        return subprocess.run(
            ["bash", "-e", "-o", "pipefail", "-c", GUARD["run"]],
            cwd=self.directory,
            env={**os.environ, "GRAPHIFY_OUT": ".graphify", "GITHUB_OUTPUT": str(self.output)},
            capture_output=True, text=True,
        )

    def test_uninitialized_repository_skips_update(self):
        result = self.run_guard()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("::notice::", result.stdout)
        self.assertEqual(self.output.read_text(), "skip=true\n")

    def test_initialized_repository_updates_graph(self):
        self.create_outputs("graph.json", "manifest.json")
        result = self.run_guard()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(self.output.read_text(), "skip=false\n")

    def test_missing_graph_fails_for_partial_state(self):
        self.create_outputs("manifest.json")
        result = self.run_guard()
        self.assertEqual(result.returncode, 1)
        self.assertIn("::error::.graphify/graph.json", result.stdout)
        self.assertFalse(self.output.exists())

    def test_missing_manifest_fails_for_partial_state(self):
        self.create_outputs("graph.json")
        result = self.run_guard()
        self.assertEqual(result.returncode, 1)
        self.assertIn("::error::.graphify/manifest.json", result.stdout)
        self.assertFalse(self.output.exists())

    def test_generated_commit_still_skips_update(self):
        self.create_outputs("graph.json", "manifest.json")
        self.git("commit", "--allow-empty", "-m", "chore: update graph [graphify skip]")
        result = self.run_guard()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("Graphify-generated commit detected", result.stdout)
        self.assertEqual(self.output.read_text(), "skip=true\n")

    def test_skip_guard_precedes_and_gates_graphify_steps(self):
        for name in (
            "Set up Python", "Install Graphify", "Save Graphify outputs",
            "Update Graphify graph", "Check Graphify changes",
        ):
            with self.subTest(name=name):
                step = next(step for step in STEPS if step.get("name") == name)
                self.assertLess(STEPS.index(GUARD), STEPS.index(step))
                self.assertEqual(step["if"], "steps.guard.outputs.skip != 'true'")


if __name__ == "__main__":
    unittest.main()
