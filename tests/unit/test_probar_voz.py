import importlib.util
from pathlib import Path

spec = importlib.util.spec_from_file_location("probar_voz", Path(__file__).parents[2] / "scripts/probar_voz.py")
probar_voz = importlib.util.module_from_spec(spec)
spec.loader.exec_module(probar_voz)


def test_ignora_tildes_mayusculas_y_puntuacion():
    assert probar_voz.differences("¿Cuál conoces? Está aquí.", "cual conoces, esta aqui") == []


def test_detecta_palabras_inventadas_y_omitidas():
    assert probar_voz.differences("hacia el sur", "hacia a sur") == ["[el] -> [a]"]
    assert probar_voz.differences("mide mucho", "eh mide mucho") == ["[] -> [eh]"]
