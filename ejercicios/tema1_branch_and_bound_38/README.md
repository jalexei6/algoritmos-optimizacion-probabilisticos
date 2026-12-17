# Tema 1 (#38) · Ramificación y Poda (Branch & Bound)

- **Ubicación en el sílabo:** Unidad III (Semana 9: poda BB) y Unidad IV (Semana 14: ramificación y poda).
- **Archivo ejecutable:** [`branch_and_bound.py`](./branch_and_bound.py)

## Objetivo del ejercicio

Implementar la estrategia **Best-First** con cola de prioridad sobre el problema de la **Mochila 0/1** usando relajación fraccionaria como cota superior:

$$\text{UB}(v) = V_v + (W - W_v) \cdot \frac{v_{k+1}}{w_{k+1}}$$

Criterio de poda en maximización:
- **Poda por infactibilidad:** si el peso acumulado supera $W$.
- **Poda por cota:** si $\text{UB}(v) \le Z^*$, donde $Z^*$ es la mejor solución factible encontrada hasta ese instante.

## Ejercicios incluidos

1. **Instancia de clase ($W = 10$, 4 ítems):** `(40,4)`, `(42,7)`, `(25,5)`, `(12,3)` con traza paso a paso que certifica `Z* = 65` (`{Obj1, Obj3}`).
2. **Prueba de escalabilidad (12 ítems, $W = 35$):** compara nodos expandidos por Branch & Bound frente a los $2^{12} = 4096$ subconjuntos de fuerza bruta.

## Ejecución

```bash
python ejercicios/tema1_branch_and_bound_38/branch_and_bound.py
```
