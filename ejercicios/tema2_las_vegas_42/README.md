# Tema 2 (#42) · Algoritmo de Las Vegas

- **Ubicación en el sílabo:** Unidad IV (Semanas 15–16: tiempo esperado vs. promedio y algoritmos de Las Vegas).
- **Archivo ejecutable:** [`las_vegas.py`](./las_vegas.py)

## Objetivo del ejercicio

Demostrar el principio **«apuesta tiempo, nunca exactitud»**:

$$\Pr[\text{Respuesta correcta}] = 1 \quad \land \quad E[T(x)] \le f(|x|) \;\; \forall x$$

## Ejercicios incluidos

1. **Carrera Quicksort ($n = 24$ ordenado):** compara el peor caso determinista ($n(n-1)/2 = 276$ comparaciones) frente a 5 semillas de Quicksort Las Vegas.
2. **Escalado adversario ($n = 300$ ordenado):** muestra la brecha entre $O(n^2)$ determinista y $O(n \log n)$ esperado.
3. **8-Reinas con reintento seguro:** coloca reinas evitando conflictos y reinicia ante bloqueos hasta verificar una solución válida.

## Ejecución

```bash
python ejercicios/tema2_las_vegas_42/las_vegas.py
```
