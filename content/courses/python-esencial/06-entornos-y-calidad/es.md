---
title: Entornos, dependencias y calidad del código
slug: entornos-dependencias-y-calidad
objective: Configurar un proyecto Python con entorno virtual, dependencias fijadas, pruebas con pytest y revisión automática del código.
minutes: 50
---

## Situación real

Un analista escribió un script que procesa las ventas diarias. En su portátil funciona; en el servidor falla con `ModuleNotFoundError` y, cuando por fin se instala la librería, da resultados distintos porque la versión es otra. Nadie sabe qué versión de Python ni de cada paquete usó, no hay pruebas y cada cambio rompe algo que antes funcionaba. Te piden convertirlo en un proyecto que cualquiera del equipo pueda instalar, probar y desplegar igual.

## El concepto

**Entorno virtual.** Instalar paquetes en el Python global del sistema mezcla las dependencias de todos los proyectos. Un **entorno virtual** es una carpeta con su propio intérprete y sus propios paquetes, uno por proyecto:

```bash
python -m venv .venv          # crea el entorno
source .venv/bin/activate     # lo activa (en Windows: .venv\Scripts\activate)
pip install requests
```

**`pyproject.toml`** es el archivo estándar del proyecto: nombre, versión de Python requerida, dependencias y configuración de las herramientas. Sustituye a los antiguos `setup.py` y a gran parte de `requirements.txt`.

**Dependencias reproducibles.** En `pyproject.toml` declaras rangos («`requests>=2.32`»). El **archivo de bloqueo** (*lockfile*) fija la versión exacta de cada paquete y de sus dependencias, para que todos instalen lo mismo. Herramientas como **uv** gestionan las dos cosas, además del entorno y la versión de Python, y son mucho más rápidas que `pip`:

```bash
uv init ventas            # crea el proyecto y pyproject.toml
uv add requests           # añade la dependencia y actualiza uv.lock
uv run python main.py     # ejecuta dentro del entorno del proyecto
```

**Calidad automática:**

| Herramienta | Para qué |
|---|---|
| **pytest** | Pruebas: funciones `test_...` con `assert` |
| **Ruff** | Linter y formateador muy rápido: estilo, imports sin usar, errores comunes |
| **mypy** o **pyright** | Comprueban las anotaciones de tipo sin ejecutar el código |

Una prueba de pytest es una función normal:

```python
from ventas import safe_average

def test_ignora_textos_invalidos():
    assert safe_average(["10", "N/D", "20"]) == 15

def test_sin_datos_devuelve_none():
    assert safe_average([]) is None
```

**Script y módulo a la vez.** El bloque `if __name__ == "__main__":` solo se ejecuta cuando lanzas el archivo directamente, no cuando otro archivo lo importa. Así las pruebas pueden importar tus funciones sin ejecutar el programa entero.

**Versión de Python.** Cada versión recibe parches de seguridad durante unos cinco años. Declárala en `requires-python` y no uses versiones sin soporte en producción.

**Versiones y seguridad de las dependencias.** Muchos paquetes siguen el **versionado semántico**: el primer número cambia cuando hay cambios incompatibles, el segundo con funciones nuevas y el tercero con correcciones. Por eso un rango como `requests>=2.32,<3` acepta mejoras sin arriesgarse a una versión que rompa tu código, y el lockfile fija la combinación exacta que probaste. Actualizar no es opcional: las librerías publican parches de seguridad, y herramientas como `pip-audit` comparan tus dependencias con bases de vulnerabilidades conocidas. Un flujo sano es actualizar de forma periódica y controlada, en una rama, dejando que las pruebas confirmen que nada se rompió. Para que nadie suba código sin revisar, los **ganchos de pre-commit** ejecutan Ruff y otras comprobaciones antes de cada commit, y la integración continua repite lo mismo como última barrera.

## Ejemplo trabajado

**Paso 1. Crear el proyecto.** `uv init ventas` genera `pyproject.toml` con `requires-python`. Se mueve el código del script a funciones en `ventas.py`.

**Paso 2. Dependencias.** `uv add requests` registra la dependencia y genera `uv.lock`, que se sube al repositorio. En el servidor, `uv sync` instala exactamente las mismas versiones.

**Paso 3. Pruebas.** Se añaden pruebas para los casos que ya fallaron en producción: textos inválidos, lista vacía, fechas sin zona. `uv run pytest` las ejecuta en segundos.

**Paso 4. Revisión automática.** `ruff check` encuentra dos imports sin usar y una variable que se reasigna por error; `ruff format` unifica el estilo.

**Paso 5. Integración continua.** El repositorio ejecuta en cada cambio `uv sync`, `ruff check` y `pytest`. Un cambio que rompe una prueba ya no llega al servidor.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Instalar en el Python global | Proyectos que se rompen entre sí | Un entorno virtual por proyecto |
| Dependencias sin fijar | «En mi máquina funciona» | Archivo de bloqueo en el repositorio |
| Subir la carpeta `.venv` al repositorio | Repositorio enorme y roto en otros sistemas | Ignorar `.venv` y regenerarlo con el lockfile |
| Sin pruebas | Cada cambio rompe algo antiguo | pytest para los casos críticos y los errores ya vistos |
| Código que se ejecuta al importar | Las pruebas lanzan el programa entero | `if __name__ == "__main__":` |
| `print` para diagnosticar en producción | Mensajes que nadie puede filtrar | Módulo `logging` con niveles |

## Criterio profesional

- **Reproducibilidad primero.** Cualquier persona debe poder clonar, instalar y obtener el mismo resultado.
- **Prueba lo que ya falló.** Cada error de producción se convierte en una prueba que impide que vuelva.
- **Automatiza el estilo.** Un formateador elimina las discusiones de estilo en las revisiones.
- **El mismo comando en local y en CI.** Si la integración continua ejecuta algo distinto, tarde o temprano divergen.

## Checklist

- [ ] El proyecto tiene `pyproject.toml` con `requires-python`.
- [ ] Uso un entorno virtual por proyecto.
- [ ] Las dependencias están fijadas en un archivo de bloqueo versionado.
- [ ] Tengo pruebas de pytest para los casos críticos.
- [ ] Ruff revisa y formatea el código.
- [ ] La integración continua ejecuta las mismas comprobaciones que yo.

:::callout[Idea clave]{type="key"}
Un script se convierte en un proyecto profesional cuando cualquiera puede reproducirlo: entorno virtual, `pyproject.toml`, dependencias fijadas en un lockfile, pruebas con pytest y revisión automática con Ruff, todo ejecutado igual en local y en CI.
:::
