# Tema 3 (#45) · Test de Primalidad de Miller-Rabin

- **Ubicación en el sílabo:** Unidad IV (Semanas 15–16: algoritmos probabilísticos y eficiencia).
- **Archivo ejecutable:** [`miller_rabin.py`](./miller_rabin.py)

## Objetivo del ejercicio

Implementar la descomposición $n - 1 = 2^r \cdot d$ y la búsqueda de raíces cuadradas no triviales de $1$ módulo $n$ en tiempo $O(k \log^3 n)$ con probabilidad de falso positivo $\le 4^{-k}$.

## Ejercicios incluidos

1. **Caso 561 (Carmichael vs. Fermat):** muestra cómo $2^{560} \equiv 1 \pmod{561}$ engaña al test de Fermat, mientras Miller-Rabin detecta $67^2 \equiv 1 \pmod{561}$ sin pasar por $560$.
2. **Lote de verificación (`k = 40`):** evalúa `221`, `7919`, `10⁹ + 7`, `2³¹ − 1` y el primo de Mersenne de 127 bits `2¹²⁷ − 1`.

## Ejecución

```bash
python ejercicios/tema3_miller_rabin_45/miller_rabin.py
```
