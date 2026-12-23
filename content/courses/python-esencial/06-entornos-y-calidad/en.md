---
title: Environments, dependencies, and code quality
slug: environments-dependencies-and-quality
objective: Configure a Python project with a virtual environment, pinned dependencies, pytest tests, and automatic code checks.
minutes: 50
---

## The real-world situation

An analyst wrote a script that processes daily sales. It works on their laptop; on the server it fails with `ModuleNotFoundError`, and when the library is finally installed, it produces different results because the version is different. Nobody knows which Python version or package versions were used, there are no tests, and every change breaks something that used to work. You are asked to turn it into a project that anyone on the team can install, test, and deploy the same way.

## The concept

**Virtual environment.** Installing packages into the system's global Python mixes every project's dependencies. A **virtual environment** is a folder with its own interpreter and its own packages, one per project:

```bash
python -m venv .venv          # create the environment
source .venv/bin/activate     # activate it (on Windows: .venv\Scripts\activate)
pip install requests
```

**`pyproject.toml`** is the project's standard file: name, required Python version, dependencies, and tool configuration. It replaces the old `setup.py` and much of `requirements.txt`.

**Reproducible dependencies.** In `pyproject.toml` you declare ranges ("`requests>=2.32`"). The **lockfile** pins the exact version of every package and its dependencies, so everyone installs the same thing. Tools such as **uv** manage both, plus the environment and the Python version, and are much faster than `pip`:

```bash
uv init sales             # create the project and pyproject.toml
uv add requests           # add the dependency and update uv.lock
uv run python main.py     # run inside the project's environment
```

**Automatic quality:**

| Tool | What for |
|---|---|
| **pytest** | Tests: `test_...` functions with `assert` |
| **Ruff** | A very fast linter and formatter: style, unused imports, common errors |
| **mypy** or **pyright** | Check type annotations without running the code |

A pytest test is an ordinary function:

```python
from sales import safe_average

def test_ignores_invalid_strings():
    assert safe_average(["10", "N/A", "20"]) == 15

def test_no_data_returns_none():
    assert safe_average([]) is None
```

**Script and module at once.** The `if __name__ == "__main__":` block only runs when you launch the file directly, not when another file imports it. That way tests can import your functions without running the whole program.

**Python version.** Each version receives security patches for about five years. Declare it in `requires-python`, and do not use unsupported versions in production.

**Dependency versions and security.** Many packages follow **semantic versioning**: the first number changes with incompatible changes, the second with new features, and the third with fixes. That is why a range like `requests>=2.32,<3` accepts improvements without risking a version that breaks your code, while the lockfile pins the exact combination you tested. Updating is not optional: libraries publish security patches, and tools such as `pip-audit` compare your dependencies against databases of known vulnerabilities. A healthy workflow updates periodically and in a controlled way, on a branch, letting the tests confirm nothing broke. So that nobody commits unchecked code, **pre-commit hooks** run Ruff and other checks before every commit, and continuous integration repeats them as the last barrier.

## Worked example

**Step 1. Create the project.** `uv init sales` generates `pyproject.toml` with `requires-python`. The script's code moves into functions in `sales.py`.

**Step 2. Dependencies.** `uv add requests` records the dependency and generates `uv.lock`, which is committed to the repository. On the server, `uv sync` installs exactly the same versions.

**Step 3. Tests.** Tests are added for the cases that already failed in production: invalid strings, an empty list, dates without a zone. `uv run pytest` runs them in seconds.

**Step 4. Automatic review.** `ruff check` finds two unused imports and a variable reassigned by mistake; `ruff format` unifies the style.

**Step 5. Continuous integration.** On every change, the repository runs `uv sync`, `ruff check`, and `pytest`. A change that breaks a test no longer reaches the server.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Installing into the global Python | Projects that break each other | One virtual environment per project |
| Unpinned dependencies | "It works on my machine" | A lockfile in the repository |
| Committing the `.venv` folder | A huge repository that breaks on other systems | Ignore `.venv` and rebuild it from the lockfile |
| No tests | Every change breaks something old | pytest for critical cases and errors already seen |
| Code that runs on import | Tests launch the whole program | `if __name__ == "__main__":` |
| `print` for diagnostics in production | Messages nobody can filter | The `logging` module with levels |

## Professional judgment

- **Reproducibility first.** Anyone must be able to clone, install, and get the same result.
- **Test what already failed.** Every production bug becomes a test that keeps it from coming back.
- **Automate style.** A formatter removes style debates from code reviews.
- **The same command locally and in CI.** If continuous integration runs something different, they will diverge sooner or later.

## Checklist

- [ ] The project has a `pyproject.toml` with `requires-python`.
- [ ] I use one virtual environment per project.
- [ ] Dependencies are pinned in a committed lockfile.
- [ ] I have pytest tests for the critical cases.
- [ ] Ruff checks and formats the code.
- [ ] Continuous integration runs the same checks I do.

:::callout[Key idea]{type="key"}
A script becomes a professional project when anyone can reproduce it: a virtual environment, `pyproject.toml`, dependencies pinned in a lockfile, pytest tests, and automatic review with Ruff, all run the same way locally and in CI.
:::
