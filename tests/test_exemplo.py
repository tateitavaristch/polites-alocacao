"""Verificações da versão pública: dados sintéticos, totais e ausência
de qualquer referência pessoal no pacote."""
import json
import pathlib
import re
import unittest

RAIZ = pathlib.Path(__file__).resolve().parent.parent


def carregar(nome):
    return json.loads((RAIZ / "data" / nome).read_text(encoding="utf-8"))


class TestCarteiraExemplo(unittest.TestCase):
    def setUp(self):
        self.carteira = carregar("carteira.json")

    def test_marcada_como_exemplo(self):
        self.assertTrue(self.carteira["exemplo"])
        self.assertIn("fictícia", self.carteira["aviso"])

    def test_totais_redondos_e_consistentes(self):
        gerenciavel = sum(
            p["valor_atual"]
            for p in self.carteira["posicoes"]
            if not p.get("fora_do_computo_gerenciavel")
        ) + self.carteira["caixa_disponivel"]
        separada = sum(
            p["valor_atual"]
            for p in self.carteira["posicoes"]
            if p.get("fora_do_computo_gerenciavel")
        )
        self.assertEqual(gerenciavel, 200000.0)
        self.assertEqual(separada, 80000.0)
        per = self.carteira["perimetro"]
        self.assertEqual(per["carteira_gerenciavel"]["valor_referencia"], gerenciavel)
        self.assertEqual(per["patrimonio_familia"]["valor_referencia"], gerenciavel + separada)

    def test_alvo_soma_cem(self):
        alvo = self.carteira["perimetro"]["alocacao_alvo_gerenciavel_pct"]
        self.assertAlmostEqual(sum(alvo.values()), 100.0, places=1)

    def test_acoes_marcadas_a_mercado(self):
        for p in self.carteira["posicoes"]:
            if p["categoria_polites"] == "acoes":
                self.assertGreater(p["quantidade"], 0)
                self.assertGreater(p["valor_atual"], 0)


class TestSnapshotsExemplo(unittest.TestCase):
    def test_manifesto_declara_exemplo(self):
        manifesto = carregar("manifest.json")
        for fonte in manifesto["fontes"].values():
            self.assertEqual(fonte["status"], "exemplo")

    def test_fundamentos_ficticios(self):
        fund = carregar("fundamentus.json")
        self.assertIn("fictício", fund["meta"]["fonte"])
        self.assertTrue(fund["papeis"])
        for papel in fund["papeis"]:
            self.assertIn("EXEMPLO", papel["classificacao"])


class TestSemDadosPessoais(unittest.TestCase):
    PROIBIDOS = [
        r"\bHeitor\b", r"\bRuth\b", r"Funpresp", r"BMGB4", r"pages\.dev",
        r"cloudflareaccess", r"cnemide", r"tateitavaristch",
        r"alexeypereira", r"filter-jewish", r"isJewish", r"argos",
    ]

    def test_pacote_sem_referencias_pessoais(self):
        for caminho in RAIZ.rglob("*"):
            if caminho.is_file() and caminho.suffix in {".js", ".html", ".py", ".json", ".md", ".css"}:
                if "tests" in caminho.parts:
                    continue
                texto = caminho.read_text(encoding="utf-8", errors="ignore")
                for padrao in self.PROIBIDOS:
                    self.assertIsNone(
                        re.search(padrao, texto, flags=re.IGNORECASE),
                        f"{padrao} encontrado em {caminho.relative_to(RAIZ)}",
                    )


if __name__ == "__main__":
    unittest.main()
