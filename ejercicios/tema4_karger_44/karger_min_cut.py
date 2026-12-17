"""Tema 4 (#44): Algoritmo de Karger para Corte Mínimo Global (Monte Carlo).

Implementa la contracción aleatoria de aristas conservando aristas paralelas y
eliminando auto-bucles, junto con amplificación por repeticiones independientes.
"""

from __future__ import annotations

from collections import Counter
import random
import sys


Grafo = tuple[list[str], list[tuple[str, str]]]


def grafo_k4_k4() -> tuple[Grafo, int]:
    """Red de 8 nodos (dos K4 unidos por 2 puentes). Corte mínimo real = 2."""
    nodos = ["A", "B", "C", "D", "E", "F", "G", "H"]
    aristas = [
        ("A", "B"), ("A", "C"), ("A", "D"), ("B", "C"), ("B", "D"), ("C", "D"),
        ("E", "F"), ("E", "G"), ("E", "H"), ("F", "G"), ("F", "H"), ("G", "H"),
        ("B", "E"), ("C", "G"),
    ]
    return (nodos, aristas), 2


def grafo_cuello_botella() -> tuple[Grafo, int]:
    """Red de 6 nodos con un único puente B-D. Corte mínimo real = 1."""
    nodos = ["A", "B", "C", "D", "E", "F"]
    aristas = [
        ("A", "B"), ("B", "C"), ("A", "C"),
        ("D", "E"), ("E", "F"), ("D", "F"),
        ("B", "D"),
    ]
    return (nodos, aristas), 1


def karger_una_corrida(
    nodos: list[str],
    aristas: list[tuple[str, str]],
    rng: random.Random | None = None,
    traza: bool = False,
) -> tuple[int, tuple[str, str], list[str]]:
    """Ejecuta una contracción completa hasta dejar 2 supernodos.

    Retorna (tamano_corte, (supernodo_1, supernodo_2), pasos).
    """
    generador = rng or random.Random()
    activos = list(nodos)
    multigrafo = list(aristas)
    pasos: list[str] = []

    while len(activos) > 2 and multigrafo:
        u, v = generador.choice(multigrafo)
        supernodo = f"{u},{v}"

        activos = [n for n in activos if n not in (u, v)]
        activos.append(supernodo)

        # Reemplazar extremos y eliminar auto-bucles, conservando aristas paralelas
        nuevas: list[tuple[str, str]] = []
        for a, b in multigrafo:
            na = supernodo if a in (u, v) else a
            nb = supernodo if b in (u, v) else b
            if na != nb:
                nuevas.append((na, nb))
        multigrafo = nuevas

        if traza:
            pasos.append(
                f"Contraer ({u}, {v}) -> {{{supernodo}}} | "
                f"supernodos={len(activos)}, aristas={len(multigrafo)}"
            )

    particion = (activos[0], activos[1]) if len(activos) >= 2 else (activos[0], "")
    return len(multigrafo), particion, pasos


def karger_amplificado(
    nodos: list[str],
    aristas: list[tuple[str, str]],
    repeticiones: int = 50,
    rng: random.Random | None = None,
) -> tuple[int, tuple[str, str], Counter[int]]:
    """Ejecuta múltiples corridas independientes y retorna el corte mínimo hallado."""
    generador = rng or random.Random()
    mejor_corte: int | None = None
    mejor_particion: tuple[str, str] = ("", "")
    histograma: Counter[int] = Counter()

    for _ in range(repeticiones):
        corte, particion, _ = karger_una_corrida(nodos, aristas, generador, traza=False)
        histograma[corte] += 1
        if mejor_corte is None or corte < mejor_corte:
            mejor_corte = corte
            mejor_particion = particion

    return mejor_corte if mejor_corte is not None else 0, mejor_particion, histograma


def main() -> None:
    """Ejecuta los ejercicios demostrativos del Tema 4 (#44)."""
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    print("=" * 68)
    print("TEMA 4 · #44 ALGORITMO DE KARGER (MIN-CUT EN MULTIGRAFO)")
    print("=" * 68)

    # Ejercicio 1: Red K4 + K4 (8 nodos, corte mínimo real = 2)
    (nodos1, aristas1), opt1 = grafo_k4_k4()
    corte_demo, part_demo, pasos = karger_una_corrida(
        nodos1, aristas1, random.Random(10), traza=True
    )
    print(f"\n[Ejercicio 1A] Contracción paso a paso en red K4+K4 (óptimo real = {opt1})")
    for paso in pasos:
        print(" ", paso)
    print(f"  Corte obtenido en esta corrida: {corte_demo} | Partición: {{{part_demo[0]}}} vs {{{part_demo[1]}}}")

    mejor1, part1, hist1 = karger_amplificado(nodos1, aristas1, repeticiones=50, rng=random.Random(2026))
    aciertos1 = hist1[opt1]
    print(f"\n[Ejercicio 1B] Amplificación Monte Carlo (50 corridas en K4+K4)")
    for corte in sorted(hist1):
        barra = "#" * hist1[corte]
        print(f"  corte={corte}: {hist1[corte]:2d}x {barra}")
    print(
        f"  Mejor corte hallado: {mejor1} (óptimo={opt1}) | "
        f"Tasa de acierto individual={aciertos1}/50 ({aciertos1 * 2}%)"
    )
    print(f"  Partición mínima   : {{{part1[0]}}} | {{{part1[1]}}}")

    # Ejercicio 2: Red de 6 nodos con cuello de botella único (óptimo = 1)
    (nodos2, aristas2), opt2 = grafo_cuello_botella()
    mejor2, part2, hist2 = karger_amplificado(nodos2, aristas2, repeticiones=50, rng=random.Random(99))
    print(f"\n[Ejercicio 2] Detección de punto único de fallo (6 nodos, óptimo real = {opt2})")
    print(f"  Distribución 50 corridas: {dict(sorted(hist2.items()))}")
    print(f"  Mejor corte hallado     : {mejor2} | Partición: {{{part2[0]}}} | {{{part2[1]}}}")


if __name__ == "__main__":
    main()
