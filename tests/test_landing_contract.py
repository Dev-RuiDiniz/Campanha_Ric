from pathlib import Path
import re
import unittest


ROOT = Path(__file__).parents[1]


class LandingContractTests(unittest.TestCase):
    def test_campaign_data_contains_verified_primary_offer(self):
        text = (ROOT / "landing-demo/js/campaign-data.js").read_text("utf-8")
        for value in ["$50,000", "$330", "8%", "5%", "10%", "MT5", "14 dagen"]:
            self.assertIn(value, text)

    def test_campaign_copy_has_visible_risk_language(self):
        text = (ROOT / "landing-demo/js/campaign-data.js").read_text("utf-8").lower()
        self.assertIn("verlies", text)
        self.assertIn("niet gegarandeerd", text)

    def test_landing_has_required_conversion_paths(self):
        html = (ROOT / "landing-demo/index.html").read_text("utf-8")
        self.assertEqual(len(re.findall(r"<h1\b", html, flags=re.I)), 1)
        self.assertIn("https://www.daytradedeal.com/register", html)
        self.assertIn("<dialog", html)
        self.assertIn("id=\"risk-notice\"", html)

    def test_landing_has_no_forbidden_third_party_or_personal_copy(self):
        bundle = "\n".join(
            path.read_text("utf-8", errors="ignore")
            for path in (ROOT / "landing-demo").rglob("*")
            if path.is_file() and path.suffix.lower() in {".html", ".css", ".js", ".mjs"}
        ).lower()
        for forbidden in ["ad.nl", "dpgmedia", "99133-2258", "rui diniz", "db tecnologia"]:
            self.assertNotIn(forbidden, bundle)

    def test_landing_assets_are_local(self):
        html = (ROOT / "landing-demo/index.html").read_text("utf-8")
        refs = re.findall(r"(?:src|href)=\"([^\"]+)\"", html)
        asset_refs = [ref for ref in refs if not ref.startswith(("#", "mailto:", "https://www.daytradedeal.com/"))]
        self.assertTrue(asset_refs)
        for ref in asset_refs:
            self.assertFalse(ref.startswith(("http://", "https://")), ref)

    def test_required_documentation_exists(self):
        required = [
            "README.md",
            "documentacao/ESCOPO_PROJETO_DAYTRADEDEAL_LANDING.md",
            "documentacao/ROADMAP_EXECUCAO.md",
            "documentacao/PLANO_CAMPANHA_METRICAS.md",
            "documentacao/MAPA_DE_EVENTOS.md",
            "documentacao/INVENTARIO_DO_SITE.md",
            "verification/design-qa.md",
        ]
        for relative in required:
            self.assertTrue((ROOT / relative).is_file(), relative)

    def test_media_plan_uses_approved_budget(self):
        text = (ROOT / "documentacao/PLANO_CAMPANHA_METRICAS.md").read_text("utf-8")
        self.assertIn("€ 2.000", text)
        self.assertIn("não promessas", text)


if __name__ == "__main__":
    unittest.main()
