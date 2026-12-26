"""Utilidades compartilhadas dos coletores POLITES Vivo.

Regras de integridade:
- Nenhuma base boa é sobrescrita sem validação prévia do coletor.
- Antes de gravar, a versão anterior vai para data/backup/ (últimas 14).
- Gravação atômica (arquivo temporário + rename).
- data/manifest.json registra, por fonte: status real (ok/falha), data/hora
  da coleta, data de referência do dado e mensagem de erro quando houver.
- Série histórica append-only em data/historico/<fonte>.jsonl, sem duplicar
  o mesmo dia de referência.
"""
import json
import os
from datetime import datetime, timezone, timedelta

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(BASE, "data")
TZ = timezone(timedelta(hours=-3))


def agora():
    return datetime.now(TZ)


def _atomic_write(path, text):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(text)
    os.replace(tmp, path)


def gravar_base(nome, payload, js_global=None, compacto=False):
    """Grava data/<nome>.json (e fallback .js) com backup da versão anterior."""
    os.makedirs(os.path.join(DATA, "backup"), exist_ok=True)
    path = os.path.join(DATA, f"{nome}.json")
    if os.path.exists(path):
        stamp = agora().strftime("%Y%m%d-%H%M%S")
        backup = os.path.join(DATA, "backup", f"{nome}-{stamp}.json")
        with open(path, encoding="utf-8") as f:
            _atomic_write(backup, f.read())
        backups = sorted(
            x for x in os.listdir(os.path.join(DATA, "backup"))
            if x.startswith(nome + "-")
        )
        for old in backups[:-14]:
            os.remove(os.path.join(DATA, "backup", old))
    if compacto:
        texto = json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n"
    else:
        texto = json.dumps(payload, ensure_ascii=False, indent=2) + "\n"
    _atomic_write(path, texto)
    if js_global:
        js_path = os.path.join(DATA, f"{nome}_data.js")
        if js_global.startswith("window."):
            body = f"{js_global} = {json.dumps(payload, ensure_ascii=False)};\n"
        else:
            body = f"var {js_global} = {json.dumps(payload, ensure_ascii=False)};\n"
        _atomic_write(js_path, body)
    return path


def atualizar_manifest(fonte, status, referencia=None, detalhe=None, registros=None):
    path = os.path.join(DATA, "manifest.json")
    manifest = {"fontes": {}}
    if os.path.exists(path):
        try:
            with open(path, encoding="utf-8") as f:
                manifest = json.load(f)
        except Exception:
            manifest = {"fontes": {}}
    manifest.setdefault("fontes", {})[fonte] = {
        "status": status,  # "ok" | "falha" | "referencia"
        "coletado_em": agora().isoformat(timespec="seconds"),
        "referencia": referencia,
        "registros": registros,
        "detalhe": detalhe,
    }
    manifest["atualizado_em"] = agora().isoformat(timespec="seconds")
    _atomic_write(path, json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
    return manifest


def registrar_historico(fonte, dia_referencia, resumo):
    """Append-only, um registro por dia de referência (idempotente)."""
    hist_dir = os.path.join(DATA, "historico")
    os.makedirs(hist_dir, exist_ok=True)
    path = os.path.join(hist_dir, f"{fonte}.jsonl")
    existentes = set()
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            for line in f:
                try:
                    existentes.add(json.loads(line).get("dia_referencia"))
                except Exception:
                    pass
    if dia_referencia in existentes:
        return False
    registro = {
        "dia_referencia": dia_referencia,
        "registrado_em": agora().isoformat(timespec="seconds"),
        **resumo,
    }
    with open(path, "a", encoding="utf-8") as f:
        f.write(json.dumps(registro, ensure_ascii=False) + "\n")
    return True
