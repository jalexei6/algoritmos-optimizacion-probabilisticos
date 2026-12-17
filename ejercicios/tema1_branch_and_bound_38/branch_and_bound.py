"""Tema 1 (#38): Ramificación y Poda (Branch & Bound) — Mochila 0/1.

Implementa la estrategia Best-First con cola de prioridad y cota superior
fraccionaria para certificar el óptimo global podando subárboles infactibles
o dominados.
"""

from __future__ import annotations

from dataclasses import dataclass
import heapq
import sys
from typing import Iterable


@dataclass(frozen=True)
class Item:
    """Elemento de la Mochila 0/1 con nombre, valor y peso."""

    nombre: str
    valor: int
    peso: int

    @property
    def densidad(self) -> float:
        """Razón valor / peso utilizada para ordenar y acotar."""
        return self.valor / self.peso


def calcular_cota_superior(
    items_ordenados: list[Item],
    capacidad: int,
    nivel: int,
    valor_actual: int,
    peso_actual: int,
) -> float:
    """Calcula la cota superior optimista (relajación fraccionaria) desde un nodo."""
    if peso_actual > capacidad:
        return -1.0

    cota = float(valor_actual)
    peso_total = peso_actual
    idx = nivel
    n = len(items_ordenados)

    while idx < n and peso_total + items_ordenados[idx].peso <= capacidad:
        peso_total += items_ordenados[idx].peso
        cota += items_ordenados[idx].valor
        idx += 1

    if idx < n and peso_total < capacidad:
        capacidad_restante = capacidad - peso_total
        cota += capacidad_restante * items_ordenados[idx].densidad

    return cota


def branch_and_bound_mochila(
    items: Iterable[Item],
    capacidad: int,
    traza: bool = False,
) -> dict:
    """Resuelve Mochila 0/1 con Ramificación y Poda (Best-First).

    Retorna un diccionario con valor_optimo, seleccion, nodos_visitados,
    nodos_podados_cota, nodos_infactibles, total_teorico y pasos (si traza=True).
    """
    ordenados = sorted(items, key=lambda it: it.densidad, reverse=True)
    n = len(ordenados)

    cota_raiz = calcular_cota_superior(ordenados, capacidad, 0, 0, 0)
    # Heap de máximos simulado negando la cota: (-cota, contador, nivel, valor, peso, elegidos)
    contador = 0
    cola: list[tuple[float, int, int, int, int, tuple[str, ...]]] = [
        (-cota_raiz, contador, 0, 0, 0, ())
    ]

    z_opt = 0
    mejor_seleccion: tuple[str, ...] = ()
    visitados = 0
    podados_cota = 0
    infactibles = 0
    pasos: list[str] = []

    while cola:
        neg_ub, _, nivel, valor, peso, elegidos = heapq.heappop(cola)
        ub = -neg_ub

        if ub <= z_opt:
            podados_cota += 1
            if traza:
                pasos.append(
                    f"PODADO POR COTA (en cola) nivel={nivel} | UB={ub:.1f} <= Z*={z_opt} | sel={list(elegidos)}"
                )
            continue

        visitados += 1
        if traza:
            pasos.append(
                f"EXPANDIR nivel={nivel} | v={valor}, w={peso}, UB={ub:.1f}, Z*={z_opt} | sel={list(elegidos)}"
            )

        if nivel >= n:
            continue

        item = ordenados[nivel]
        sig_nivel = nivel + 1

        # Rama izquierda: incluir el objeto actual
        peso_in = peso + item.peso
        valor_in = valor + item.valor
        elegidos_in = elegidos + (item.nombre,)

        if peso_in <= capacidad:
            if valor_in > z_opt:
                z_opt = valor_in
                mejor_seleccion = elegidos_in
                if traza:
                    pasos.append(f"  -> Nuevo mejor Z* = {z_opt} con {list(mejor_seleccion)}")

            ub_in = calcular_cota_superior(ordenados, capacidad, sig_nivel, valor_in, peso_in)
            if sig_nivel < n and ub_in > z_opt:
                contador += 1
                heapq.heappush(cola, (-ub_in, contador, sig_nivel, valor_in, peso_in, elegidos_in))
            elif sig_nivel < n:
                podados_cota += 1
                if traza:
                    pasos.append(f"  -> +{item.nombre} podado por cota (UB={ub_in:.1f} <= Z*={z_opt})")
        else:
            infactibles += 1
            if traza:
                pasos.append(f"  -> +{item.nombre} podado por infactibilidad (w={peso_in} > W={capacidad})")

        # Rama derecha: excluir el objeto actual
        ub_out = calcular_cota_superior(ordenados, capacidad, sig_nivel, valor, peso)
        if sig_nivel < n and ub_out > z_opt:
            contador += 1
            heapq.heappush(cola, (-ub_out, contador, sig_nivel, valor, peso, elegidos))
        elif sig_nivel < n:
            podados_cota += 1
            if traza:
                pasos.append(f"  -> -{item.nombre} podado por cota (UB={ub_out:.1f} <= Z*={z_opt})")

    return {
        "valor_optimo": z_opt,
        "seleccion": list(mejor_seleccion),
        "nodos_visitados": visitados,
        "nodos_podados_cota": podados_cota,
        "nodos_infactibles": infactibles,
        "total_teorico": (1 << (n + 1)) - 1,
        "pasos": pasos,
    }


def fuerza_bruta_mochila(items: Iterable[Item], capacidad: int) -> tuple[int, list[str], int]:
    """Evalúa todos los subconjuntos 2^n para validar exactitud."""
    lista = list(items)
    n = len(lista)
    mejor_val = 0
    mejor_sel: list[str] = []

    for mask in range(1 << n):
        peso = 0
        valor = 0
        sel: list[str] = []
        for i in range(n):
            if mask & (1 << i):
                peso += lista[i].peso
                valor += lista[i].valor
                sel.append(lista[i].nombre)
        if peso <= capacidad and valor > mejor_val:
            mejor_val = valor
            mejor_sel = sel

    return mejor_val, mejor_sel, (1 << n)


def main() -> None:
    """Ejecuta los ejercicios demostrativos del Tema 1 (#38)."""
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    print("=" * 68)
    print("TEMA 1 · #38 RAMIFICACIÓN Y PODA (BRANCH & BOUND) — MOCHILA 0/1")
    print("=" * 68)

    # Ejercicio 1: Instancia exacta de la diapositiva 5 (W = 10)
    items_slide = [
        Item("Obj1", 40, 4),
        Item("Obj2", 42, 7),
        Item("Obj3", 25, 5),
        Item("Obj4", 12, 3),
    ]
    res1 = branch_and_bound_mochila(items_slide, capacidad=10, traza=True)
    fb1_val, fb1_sel, fb1_comb = fuerza_bruta_mochila(items_slide, capacidad=10)

    print("\n[Ejercicio 1] Instancia de clase (W = 10, 4 ítems)")
    for linea in res1["pasos"]:
        print(" ", linea)
    print(f"  Óptimo B&B     : Z* = {res1['valor_optimo']} | Selección = {res1['seleccion']}")
    print(f"  Validación FB  : Z* = {fb1_val} | Selección = {fb1_sel} ({fb1_comb} subconjuntos)")
    print(f"  Nodos B&B      : {res1['nodos_visitados']} expandidos vs. {res1['total_teorico']} del árbol completo")

    # Ejercicio 2: Instancia de escalabilidad (12 ítems)
    items_escala = [
        Item("Proyecto-A", 60, 5),
        Item("Proyecto-B", 100, 10),
        Item("Proyecto-C", 120, 15),
        Item("Proyecto-D", 90, 8),
        Item("Proyecto-E", 45, 4),
        Item("Proyecto-F", 75, 9),
        Item("Proyecto-G", 110, 14),
        Item("Proyecto-H", 55, 6),
        Item("Proyecto-I", 85, 11),
        Item("Proyecto-J", 40, 5),
        Item("Proyecto-K", 95, 12),
        Item("Proyecto-L", 70, 8),
    ]
    cap_escala = 35
    res2 = branch_and_bound_mochila(items_escala, capacidad=cap_escala, traza=False)
    fb2_val, fb2_sel, fb2_comb = fuerza_bruta_mochila(items_escala, capacidad=cap_escala)

    print(f"\n[Ejercicio 2] Escalabilidad con 12 proyectos (Capacidad W = {cap_escala})")
    print(f"  Óptimo B&B     : Z* = {res2['valor_optimo']} | Selección = {res2['seleccion']}")
    print(f"  Validación FB  : Z* = {fb2_val} | Subconjuntos evaluados = {fb2_comb}")
    print(
        f"  Nodos B&B      : {res2['nodos_visitados']} expandidos | "
        f"Podados por cota = {res2['nodos_podados_cota']} | Infactibles = {res2['nodos_infactibles']}"
    )


if __name__ == "__main__":
    main()
