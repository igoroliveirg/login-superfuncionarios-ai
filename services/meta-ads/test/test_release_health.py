import importlib.util
import pathlib
import subprocess
import unittest
from types import SimpleNamespace

spec = importlib.util.spec_from_file_location('release_health', pathlib.Path(__file__).parents[1] / 'release_health.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class ReleaseTests(unittest.TestCase):
    def test_worker_readiness_and_configuration_are_required(self):
        replaced, probes = [], []
        def run(command, **kwargs):
            if command[1] == 'exec':
                probes.append(command[-1])
            return SimpleNamespace(returncode=0)
        module.enable_worker('current', {}, 'old', 'new', replaced.append, run, lambda _: None)
        self.assertEqual(replaced, ['new'])
        self.assertIn('META_AUTOMATIONS_ENABLED', probes[0])
        self.assertIn('META_MEMBERSHIP_TOKEN', probes[0])
        self.assertIn('/healthz', probes[0])

    def test_worker_failure_restores_environment_and_checks_recovery(self):
        replaced = []
        def run(command, **kwargs):
            return SimpleNamespace(returncode=0 if command[1] == 'compose' or replaced[-1] == 'old' else 1)
        with self.assertRaisesRegex(RuntimeError, 'restored and health verified'):
            module.enable_worker('current', {}, 'old', 'new', replaced.append, run, lambda _: None)
        self.assertEqual(replaced, ['new', 'old'])

    def test_worker_recovery_failure_is_explicit(self):
        def run(command, **kwargs):
            return SimpleNamespace(returncode=0 if command[1] == 'compose' else 1)
        with self.assertRaisesRegex(RuntimeError, 'recovery is unconfirmed'):
            module.enable_worker('current', {}, 'old', 'new', lambda _: None, run, lambda _: None)

    def test_success_preserves_previous(self):
        calls = []
        def run(command, **kwargs):
            calls.append(command)
            return SimpleNamespace(returncode=0)
        module.activate('new', {}, ('old', {}), run, lambda _: None)
        self.assertEqual(len(calls), 2)

    def test_failed_health_restores_previous(self):
        starts = []
        def run(command, **kwargs):
            if command[1] == 'compose':
                starts.append(command[5])
                return SimpleNamespace(returncode=0)
            return SimpleNamespace(returncode=0 if starts[-1] == 'old' else 1)
        with self.assertRaisesRegex(RuntimeError, 'restored and health verified'):
            module.activate('new', {}, ('old', {}), run, lambda _: None)
        self.assertEqual(starts, ['new', 'old'])

    def test_timeout_and_failed_recovery_are_not_success(self):
        def run(command, **kwargs):
            raise subprocess.TimeoutExpired(command, 5)
        with self.assertRaisesRegex(RuntimeError, 'recovery is unconfirmed'):
            module.activate('new', {}, ('old', {}), run, lambda _: None)

    def test_first_install_failure_is_explicit(self):
        def run(command, **kwargs):
            return SimpleNamespace(returncode=1)
        with self.assertRaisesRegex(RuntimeError, 'no previous release'):
            module.activate('new', {}, None, run, lambda _: None)


if __name__ == '__main__':
    unittest.main()
