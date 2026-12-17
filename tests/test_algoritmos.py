"""Pruebas unitarias automatizadas para los 4 algoritmos (#38, #42, #45, #44)."""

from __future__ import annotations

import random
import unittest

from ejercicios.tema1_branch_and_bound_38.branch_and_bound import (
    Item,
    branch_and_bound_mochila,
    fuerza_bruta_mochila,
)
from ejercicios.tema2_las_vegas_42.las_vegas import (
    es_tablero_valido,
    n_reinas_las_vegas,
    quicksort_determinista,
    quicksort_las_vegas,
)
from ejercicios.tema3_miller_rabin_45.miller_rabin import (
    descomponer_n_menos_1,
    miller_rabin,
    probar_testigo,
    test_fermat,
)
from ejercicios.tema4_karger_44.karger_min_cut import (
    grafo_cuello_botella,
    grafo_k4_k4,
    karger_amplificado,
)


class TestBranchAndBound(unittest.TestCase):
    """Validación de #38 Ramificación y Poda."""

    def test_instancia_diapositiva(self) -> None:
        items = [
            Item("Obj1", 40, 4),
            Item("Obj2", 42, 7),
            Item("Obj3", 25, 5),
            Item("Obj4", 12, 3),
        ]
        res = branch_and_bound_mochila(items, capacidad=10, traza=True)
        fb_val, _, _ = fuerza_bruta_mochila(items, capacidad=10)

        self.assertEqual(res["valor_optimo"], 65)
        self.assertEqual(res["valor_optimo"], fb_val)
        self.assertEqual(set(res["seleccion"]), {"Obj1", "Obj3"})
        self.assertLess(res["nodos_visitados"], res["total_teorico"])

    def test_escalabilidad_coincide_fuerza_bruta(self) -> None:
        items = [
            Item("P1", 60, 5),
            Item("P2", 100, 10),
            Item("P3", 120, 15),
            Item("P4", 90, 8),
            Item("P5", 45, 4),
            Item("P6", 75, 9),
            Item("P7", 110, 14),
            Item("P8", 55, 6),
        ]
        res = branch_and_bound_mochila(items, capacidad=25)
        fb_val, _, fb_subconjuntos = fuerza_bruta_mochila(items, capacidad=25)

        self.assertEqual(res["valor_optimo"], fb_val)
        self.assertLess(res["nodos_visitados"], fb_subconjuntos)


class TestLasVegas(unittest.TestCase):
    """Validación de #42 Algoritmo de Las Vegas."""

    def test_quicksort_peor_caso_y_exactitud(self) -> None:
        ordenado = list(range(1, 25))
        res_det, comp_det = quicksort_determinista(ordenado)
        res_lv, comp_lv = quicksort_las_vegas(ordenado, random.Random(11))

        self.assertEqual(res_det, ordenado)
        self.assertEqual(res_lv, ordenado)
        self.assertEqual(comp_det, 276)
        self.assertLess(comp_lv, comp_det)

    def test_quicksort_inverso_y_aleatorio(self) -> None:
        inverso = list(range(40, 0, -1))
        aleatorio = random.Random(99).sample(range(1, 61), 60)

        res_inv, _ = quicksort_las_vegas(inverso, random.Random(3))
        res_rnd, _ = quicksort_las_vegas(aleatorio, random.Random(5))

        self.assertEqual(res_inv, sorted(inverso))
        self.assertEqual(res_rnd, sorted(aleatorio))

    def test_n_reinas_las_vegas(self) -> None:
        sol, intentos = n_reinas_las_vegas(8, random.Random(42))
        self.assertEqual(len(sol), 8)
        self.assertGreaterEqual(intentos, 1)
        self.assertTrue(es_tablero_valido(sol))


class TestMillerRabin(unittest.TestCase):
    """Validación de #45 Test de Primalidad de Miller-Rabin."""

    def test_carmichael_561_atrapado_frente_a_fermat(self) -> None:
        r, d = descomponer_n_menos_1(561)
        self.assertEqual((r, d), (4, 35))
        self.assertTrue(test_fermat(561, 2))

        res = probar_testigo(561, 2)
        self.assertTrue(res.es_compuesto)
        self.assertEqual(res.inicial, 263)
        self.assertEqual(res.cuadrados, [166, 67, 1])

    def test_compuestos_y_primos_grandes(self) -> None:
        rng = random.Random(2026)

        es_primo_221, _ = miller_rabin(221, k=20, rng=rng)
        self.assertFalse(es_primo_221)

        for primo in (7919, 10**9 + 7, (1 << 31) - 1, (1 << 127) - 1):
            es_primo, trazas = miller_rabin(primo, k=25, rng=rng)
            self.assertTrue(es_primo)
            self.assertEqual(len(trazas), 25)


class TestKarger(unittest.TestCase):
    """Validación de #44 Algoritmo de Karger (Min-Cut)."""

    def test_k4_k4_min_cut(self) -> None:
        (nodos, aristas), opt = grafo_k4_k4()
        mejor, particion, hist = karger_amplificado(
            nodos, aristas, repeticiones=50, rng=random.Random(2026)
        )
        self.assertEqual(mejor, opt)
        self.assertGreater(hist[opt], 0)
        self.assertEqual(set((particion[0] + "," + particion[1]).split(",")), set(nodos))

    def test_cuello_botella_min_cut(self) -> None:
        (nodos, aristas), opt = grafo_cuello_botella()
        mejor, particion, hist = karger_amplificado(
            nodos, aristas, repeticiones=50, rng=random.Random(99)
        )
        self.assertEqual(mejor, opt)
        self.assertGreater(hist[opt], 0)
        self.assertEqual(set((particion[0] + "," + particion[1]).split(",")), set(nodos))


if __name__ == "__main__":
    unittest.main()
