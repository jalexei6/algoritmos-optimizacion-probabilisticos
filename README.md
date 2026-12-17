# Algoritmos de Optimización y Probabilísticos

Repositorio de ejercicios ejecutables en **Python 3** (biblioteca estándar), pruebas unitarias automatizadas y presentación interactiva en **Reveal.js** correspondiente al curso **Análisis y Diseño de Algoritmos** (Unidades III y IV).

- **Estudiante (N.° 10):** Terrones Medina Jorvinks Alexei
- **Cobertura del sílabo:** Unidad III (Semana 9) y Unidad IV (Semanas 14, 15–16)

---

## Algoritmos implementados

| # | Algoritmo | Paradigma | Garantía | Código y ejercicios |
| :-: | :--- | :--- | :--- | :--- |
| **38** | **Ramificación y Poda (Branch & Bound)** | Determinista exacto | 100 % óptimo global ($\text{UB}(v) \le Z^*$) | [`ejercicios/tema1_branch_and_bound_38/`](./ejercicios/tema1_branch_and_bound_38/) |
| **42** | **Algoritmo de Las Vegas** | Probabilístico exacto | 100 % exacto; $E[T]$ acotado | [`ejercicios/tema2_las_vegas_42/`](./ejercicios/tema2_las_vegas_42/) |
| **45** | **Test de Primalidad de Miller-Rabin** | Monte Carlo (error unilateral) | Error $\le 4^{-k}$ en $O(k \log^3 n)$ | [`ejercicios/tema3_miller_rabin_45/`](./ejercicios/tema3_miller_rabin_45/) |
| **44** | **Algoritmo de Karger (Min-Cut)** | Monte Carlo en grafos | Éxito $\ge \frac{2}{n(n-1)}$ por corrida | [`ejercicios/tema4_karger_44/`](./ejercicios/tema4_karger_44/) |

---

## Estructura del repositorio

```text
algoritmos-optimizacion-probabilisticos/
├── ejercicios/
│   ├── tema1_branch_and_bound_38/   # Mochila 0/1 Best-First + validación fuerza bruta
│   ├── tema2_las_vegas_42/          # Quicksort Las Vegas vs. Determinista + 8-Reinas
│   ├── tema3_miller_rabin_45/       # Caso Carmichael 561 vs. Fermat + Mersenne 2^127-1
│   └── tema4_karger_44/             # Contracción de multigrafo + 50 corridas Monte Carlo
├── tests/
│   └── test_algoritmos.py           # Suite unittest para los 4 algoritmos
└── docs/
    ├── index.html                   # Presentación Reveal.js con los 4 simuladores en vivo
    ├── styles.css
    └── demos.js
```

---

## Cómo ejecutar los ejercicios y pruebas

No requiere dependencias externas (solo **Python 3.10+**):

```bash
# Tema 1 (#38): Ramificación y Poda
python ejercicios/tema1_branch_and_bound_38/branch_and_bound.py

# Tema 2 (#42): Algoritmo de Las Vegas
python ejercicios/tema2_las_vegas_42/las_vegas.py

# Tema 3 (#45): Test de Miller-Rabin
python ejercicios/tema3_miller_rabin_45/miller_rabin.py

# Tema 4 (#44): Algoritmo de Karger (Min-Cut)
python ejercicios/tema4_karger_44/karger_min_cut.py

# Ejecutar toda la suite de pruebas unitarias
python -m unittest discover -s tests -v
```

---

## Presentación interactiva (GitHub Pages)

La carpeta [`docs/`](./docs/) contiene la presentación completa en **Reveal.js** con los 4 simuladores interactivos en navegador (`#38` árbol SVG paso a paso, `#42` carrera Quicksort, `#45` laboratorio `BigInt`, `#44` contracción de multigrafos), fórmulas KaTeX y mini-quiz.

Para publicarla en línea desde GitHub:
1. Ve a **Settings → Pages** en tu repositorio de GitHub.
2. En **Source**, elige **Deploy from a branch**, selecciona la rama **`main`** y la carpeta **`/docs`**.
3. Guarda los cambios y abre la URL generada por GitHub Pages.
