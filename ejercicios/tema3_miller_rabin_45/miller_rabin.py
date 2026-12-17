"""Tema 3 (#45): Test de Primalidad de Miller-Rabin (Monte Carlo Unilateral).

Implementa la descomposición n - 1 = 2^r * d, el contraste con el test de
Fermat sobre números de Carmichael (561) y verificación sobre enteros grandes.
"""

from __future__ import annotations

from dataclasses import dataclass
import random
import sys


@dataclass(frozen=True)
class ResultadoTestigo:
    """Traza detallada de una ronda de Miller-Rabin para la base a."""

    base: int
    inicial: int
    cuadrados: list[int]
    es_compuesto: bool
    motivo: str


def descomponer_n_menos_1(n: int) -> tuple[int, int]:
    """Descompone n - 1 = 2^r * d con d impar."""
    d = n - 1
    r = 0
    while d % 2 == 0:
        d //= 2
        r += 1
    return r, d


def test_fermat(n: int, a: int) -> bool:
    """Retorna True si pasa el Pequeño Teorema de Fermat: a^(n-1) ≡ 1 (mod n)."""
    return pow(a, n - 1, n) == 1


def probar_testigo(n: int, a: int) -> ResultadoTestigo:
    """Evalúa si la base a actúa como testigo de composición para n."""
    r, d = descomponer_n_menos_1(n)
    x = pow(a, d, n)
    inicial = x
    cuadrados: list[int] = []

    if x == 1 or x == n - 1:
        motivo = "a^d ≡ 1 (mod n)" if x == 1 else "a^d ≡ n-1 (mod n)"
        return ResultadoTestigo(a, inicial, cuadrados, False, motivo)

    for paso in range(1, r):
        prev = x
        x = (x * x) % n
        cuadrados.append(x)
        if x == n - 1:
            return ResultadoTestigo(a, inicial, cuadrados, False, f"Alcanzó n-1 en paso {paso}")
        if x == 1:
            return ResultadoTestigo(
                a,
                inicial,
                cuadrados,
                True,
                f"Raíz no trivial: {prev}^2 ≡ 1 (mod {n})",
            )

    return ResultadoTestigo(a, inicial, cuadrados, True, "No alcanzó n-1 (falló Fermat)")


def miller_rabin(
    n: int,
    k: int = 40,
    rng: random.Random | None = None,
) -> tuple[bool, list[ResultadoTestigo]]:
    """Ejecuta k rondas de Miller-Rabin.

    Retorna (es_probablemente_primo, rondas_evaluadas).
    """
    if n < 2:
        return False, []
    if n in (2, 3):
        return True, []
    if n % 2 == 0:
        return False, []

    generador = rng or random.Random()
    trazas: list[ResultadoTestigo] = []

    for _ in range(k):
        a = generador.randint(2, n - 2)
        res = probar_testigo(n, a)
        trazas.append(res)
        if res.es_compuesto:
            return False, trazas

    return True, trazas


def main() -> None:
    """Ejecuta los ejercicios demostrativos del Tema 3 (#45)."""
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    print("=" * 68)
    print("TEMA 3 · #45 TEST DE PRIMALIDAD DE MILLER-RABIN")
    print("=" * 68)

    # Ejercicio 1: Caso 561 (Carmichael) vs. Test de Fermat (Diapositiva 13)
    n_carmichael = 561
    r, d = descomponer_n_menos_1(n_carmichael)
    fermat_pasa = test_fermat(n_carmichael, 2)
    traza_mr = probar_testigo(n_carmichael, 2)
    sec_str = " -> ".join(str(x) for x in [traza_mr.inicial] + traza_mr.cuadrados)

    print(f"\n[Ejercicio 1] Número de Carmichael n = {n_carmichael} (3 × 11 × 17)")
    print(f"  Descomposición  : {n_carmichael - 1} = 2^{r} × {d}")
    print(f"  Test de Fermat (a=2): {'PASA (engañado: 2^560 ≡ 1)' if fermat_pasa else 'FALLA'}")
    print(f"  Miller-Rabin   (a=2): secuencia [{sec_str}]")
    print(f"  Veredicto MR    : {'COMPUESTO' if traza_mr.es_compuesto else 'PASA'} ({traza_mr.motivo})")

    # Ejercicio 2: Lote de enteros (compuestos, primos y primo de Mersenne 2^127 - 1)
    casos = [
        ("221 (13×17)", 221),
        ("7919 (Primo)", 7919),
        ("10^9 + 7 (Primo)", 10**9 + 7),
        ("2^31 - 1 (Mersenne)", (1 << 31) - 1),
        ("2^127 - 1 (Mersenne 127 bits)", (1 << 127) - 1),
    ]
    k_rondas = 40
    rng = random.Random(2026)

    print(f"\n[Ejercicio 2] Verificación en lote con k = {k_rondas} rondas (error <= 4^-{k_rondas} ≈ {4**-k_rondas:.2e})")
    for etiqueta, valor in casos:
        es_primo, rondas = miller_rabin(valor, k=k_rondas, rng=rng)
        estado = "PROBABLEMENTE PRIMO" if es_primo else f"COMPUESTO (ronda #{len(rondas)})"
        print(f"  {etiqueta:<32} -> {estado}")


if __name__ == "__main__":
    main()
