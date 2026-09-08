import importlib.util
from pathlib import Path
import unittest
import urllib.request

spec = importlib.util.spec_from_file_location('provision', Path(__file__).parents[1] / 'scripts/provision-membership.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class RedirectTests(unittest.TestCase):
    def test_credentials_never_follow_redirects(self):
        request = urllib.request.Request('https://origin.example/rpc', headers={
            'Authorization': 'Bearer synthetic', 'apikey': 'synthetic'})
        for code in (301, 302, 303, 307, 308):
            for destination in ('https://other.example/rpc', 'https://origin.example/other'):
                with self.subTest(code=code, destination=destination):
                    with self.assertRaisesRegex(RuntimeError, 'redirects are not permitted'):
                        module.NoRedirect().redirect_request(request, None, code, '', {}, destination)
