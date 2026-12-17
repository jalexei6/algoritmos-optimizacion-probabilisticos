# Tema 4 (#44) · Algoritmo de Karger (Min-Cut)

- **Ubicación en el sílabo:** Unidad IV (Semanas 15–16: grafos y algoritmos probabilísticos).
- **Archivo ejecutable:** [`karger_min_cut.py`](./karger_min_cut.py)

## Objetivo del ejercicio

Estimar el **corte mínimo global** de un grafo no dirigido contrayendo aristas aleatorias (eliminando auto-bucles y conservando aristas paralelas) y amplificando mediante $R$ corridas independientes:

$$\Pr[\text{1 corrida acierta}] \ge \frac{2}{n(n-1)}$$

## Ejercicios incluidos

1. **Red $K_4 + K_4$ (8 nodos, corte mínimo = 2):** muestra una traza completa de contracción hasta 2 supernodos y luego ejecuta 50 repeticiones Monte Carlo con histograma de resultados.
2. **Red con cuello de botella (6 nodos, corte mínimo = 1):** identifica un punto único de fallo entre dos clústeres triangulares.

## Ejecución

```bash
python ejercicios/tema4_karger_44/karger_min_cut.py
```
