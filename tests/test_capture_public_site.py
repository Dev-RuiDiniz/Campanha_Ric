from pathlib import Path
import importlib.util
import sys
import unittest


MODULE = Path(__file__).parents[1] / "tools" / "capture_public_site.py"


class CapturePolicyTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        spec = importlib.util.spec_from_file_location("capture", MODULE)
        cls.capture = importlib.util.module_from_spec(spec)
        sys.modules[spec.name] = cls.capture
        spec.loader.exec_module(cls.capture)

    def test_allows_public_daytradedeal_pages(self):
        self.assertTrue(self.capture.is_allowed_url("https://www.daytradedeal.com/"))
        self.assertTrue(self.capture.is_allowed_url("https://www.daytradedeal.com/terms"))

    def test_blocks_auth_private_and_third_party_routes(self):
        self.assertFalse(self.capture.is_allowed_url("https://www.daytradedeal.com/login"))
        self.assertFalse(self.capture.is_allowed_url("https://www.daytradedeal.com/register"))
        self.assertFalse(self.capture.is_allowed_url("https://www.daytradedeal.com/api/account"))
        self.assertFalse(self.capture.is_allowed_url("https://www.daytradedeal.com/dashboard"))
        self.assertFalse(self.capture.is_allowed_url("https://www.daytradedeal.com/storten"))
        self.assertFalse(self.capture.is_allowed_url("https://images.ad.nl/example.jpg"))

    def test_produces_stable_local_names(self):
        first = self.capture.local_name("https://www.daytradedeal.com/icon.svg")
        second = self.capture.local_name("https://www.daytradedeal.com/icon.svg")
        self.assertEqual(first, second)
        self.assertTrue(first.endswith(".svg"))


if __name__ == "__main__":
    unittest.main()
