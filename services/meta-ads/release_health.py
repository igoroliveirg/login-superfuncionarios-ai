"""Bounded readiness check and recovery for the isolated Meta Ads service."""
import subprocess
import time


def activate(compose, environment, previous=None, run=subprocess.run, pause=time.sleep):
    def ready():
        for attempt in range(10):
            check = run(['docker', 'exec', 'sf-meta-ads', 'node', '-e',
                         "fetch('http://127.0.0.1:4186/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"],
                        capture_output=True, timeout=5)
            if check.returncode == 0:
                return True
            if attempt < 9:
                pause(2)
        return False

    def start(path, env):
        run(['docker', 'compose', '-p', 'sf-meta-ads', '-f', str(path), 'up', '-d'],
            env=env, check=True, capture_output=True, timeout=60)

    try:
        start(compose, environment)
        if not ready():
            raise RuntimeError('New service did not become ready.')
    except (subprocess.SubprocessError, RuntimeError):
        if previous is None:
            raise RuntimeError('Release failed; no previous release is available.') from None
        try:
            start(*previous)
            if not ready():
                raise RuntimeError('Previous service is not ready.')
        except (subprocess.SubprocessError, RuntimeError):
            raise RuntimeError('Release failed and recovery is unconfirmed; inspect service health.') from None
        raise RuntimeError('Release failed; previous service restored and health verified.') from None
