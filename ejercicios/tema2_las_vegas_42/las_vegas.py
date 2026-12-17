"""Tema 2 (#42): Algoritmos de Las Vegas (Probabilísticos Exactos).

Demuestra dos patrones clásicos:
1. Aleatorización estructural: Quicksort Las Vegas vs. Quicksort Determinista.
2. Búsqueda con reintento seguro: Problema de las N-Reinas.
"""

from __future__ import annotations

import random
import sys


def _particionar(arr: list[int], lo: int, hi: int) -> tuple[int, int]:
    """Partición de Lomuto usando arr[hi] como pivote. Retorna (indice_pivote, comparaciones)."""
    pivote = arr[hi]
    i = lo
    comparaciones = 0
    for j in range(lo, hi):
        comparaciones += 1
        if arr[j] <= pivote:
            arr[i], arr[j] = arr[j], arr[i]
            i += 1
    arr[i], arr[hi] = arr[hi], arr[i]
    return i, comparaciones


def quicksort_determinista(datos: list[int]) -> tuple[list[int], int]:
    """Quicksort determinista (pivote = último elemento), iterativo para evitar límite de pila."""
    arr = list(datos)
    if len(arr) <= 1:
        return arr, 0

    comparaciones = 0
    pila: list[tuple[int, int]] = [(0, len(arr) - 1)]
    while pila:
        lo, hi = pila.pop()
        if lo < hi:
            q, comp = _particionar(arr, lo, hi)
            comparaciones += comp
            if q - 1 > lo:
                pila.append((lo, q - 1))
            if q + 1 < hi:
                pila.append((q + 1, hi))

    return arr, comparaciones


def quicksort_las_vegas(
    datos: list[int],
    rng: random.Random | None = None,
) -> tuple[list[int], int]:
    """Quicksort de Las Vegas con elección aleatoria uniforme del pivote."""
    generador = rng or random.Random()
    arr = list(datos)
    if len(arr) <= 1:
        return arr, 0

    comparaciones = 0
    pila: list[tuple[int, int]] = [(0, len(arr) - 1)]
    while pila:
        lo, hi = pila.pop()
        if lo < hi:
            p = generador.randint(lo, hi)
            arr[p], arr[hi] = arr[hi], arr[p]
            q, comp = _particionar(arr, lo, hi)
            comparaciones += comp
            if q - 1 > lo:
                pila.append((lo, q - 1))
            if q + 1 < hi:
                pila.append((q + 1, hi))

    return arr, comparaciones


def es_tablero_valido(reinas: list[int]) -> bool:
    """Verifica que ninguna pareja de reinas (fila, columna) comparta columna o diagonal."""
    n = len(reinas)
    if len(set(reinas)) != n:
        return False
    for f1 in range(n):
        for f2 in range(f1 + 1, n):
            if abs(reinas[f1] - reinas[f2]) == abs(f1 - f2):
                return False
    return True


def n_reinas_las_vegas(n: int = 8, rng: random.Random | None = None) -> tuple[list[int], int]:
    """Esquema Las Vegas con reintento seguro para resolver N-Reinas."""
    if n < 4 and n != 1:
        raise ValueError("No existe solución para N-Reinas cuando n es 2 o 3.")

    generador = rng or random.Random()
    intentos = 0

    while True:
        intentos += 1
        reinas: list[int] = []
        bloqueado = False

        for fila in range(n):
            disponibles = [
                col
                for col in range(n)
                if all(
                    col != c and abs(col - c) != abs(fila - f)
                    for f, c in enumerate(reinas)
                )
            ]
            if not disponibles:
                bloqueado = True
                break
            reinas.append(generador.choice(disponibles))

        if not bloqueado and es_tablero_valido(reinas):
            return reinas, intentos


def main() -> None:
    """Ejecuta los ejercicios demostrativos del Tema 2 (#42)."""
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    print("=" * 68)
    print("TEMA 2 · #42 ALGORITMO DE LAS VEGAS (PROBABILÍSTICO EXACTO)")
    print("=" * 68)

    # Ejercicio 1: Instancia exacta de la diapositiva 9 (n = 24 ya ordenado)
    ordenado_24 = list(range(1, 25))
    res_det, comp_det = quicksort_determinista(ordenado_24)
    print("\n[Ejercicio 1] Carrera con entrada adversaria (n = 24 ya ordenado)")
    print(f"  Determinista (pivote=último): {comp_det} comparaciones | Exacto={res_det == ordenado_24}")

    comps_lv: list[int] = []
    for semilla in (11, 22, 33, 44, 55):
        res_lv, comp_lv = quicksort_las_vegas(ordenado_24, random.Random(semilla))
        comps_lv.append(comp_lv)
        print(
            f"  Las Vegas (semilla={semilla})     : {comp_lv} comparaciones | Exacto={res_lv == ordenado_24}"
        )
    promedio_lv = sum(comps_lv) / len(comps_lv)
    print(f"  Promedio Las Vegas          : {promedio_lv:.1f} comp. vs. {comp_det} deterministas")

    # Ejercicio 2: Comparación en arreglo ordenado de tamaño n = 300 + N-Reinas
    ordenado_300 = list(range(1, 301))
    _, comp_det_300 = quicksort_determinista(ordenado_300)
    _, comp_lv_300 = quicksort_las_vegas(ordenado_300, random.Random(7))
    print("\n[Ejercicio 2] Blindaje frente al peor caso (n = 300 ordenado)")
    print(f"  Determinista: {comp_det_300} comparaciones (O(n^2))")
    print(f"  Las Vegas   : {comp_lv_300} comparaciones (O(n log n) esperado)")

    sol_reinas, intentos = n_reinas_las_vegas(8, random.Random(42))
    print(f"\n[Ejercicio 3] 8-Reinas con reintento seguro de Las Vegas")
    print(f"  Solución hallada en {intentos} intento(s): {sol_reinas} | Válida={es_tablero_valido(sol_reinas)}")


if __name__ == "__main__":
    main()
