---
title: Seguridad y autenticación en FastAPI
slug: seguridad-y-autenticacion
objective: Aplicar autenticación con tokens, autorización por objeto, CORS, límites de peticiones y gestión de secretos en una API FastAPI.
minutes: 50
---

## Situación real

Una aplicación de entrenamiento personal tiene una API FastAPI con 80 000 usuarios. Un investigador de seguridad informa de tres fallos. Primero: cambiando el número en `GET /v1/workouts/1532` por otro, cualquier usuario autenticado lee los entrenamientos, el peso y las notas médicas de cualquier otra persona. Segundo: el servidor acepta tokens JWT caducados y tokens emitidos para otra aplicación de la empresa, porque solo comprueba la firma. Tercero: la clave para firmar los tokens está escrita en el código, en un repositorio que vieron decenas de personas. Ninguno de los tres fallos requería conocimientos avanzados para explotarlo.

## El concepto

**Autenticación con tokens.** FastAPI ofrece utilidades como `OAuth2PasswordBearer` y `HTTPBearer` para extraer el token de la cabecera `Authorization`. Validar un JWT exige más que comprobar la firma:

| Comprobación | Por qué |
|---|---|
| Algoritmo permitido explícito (`algorithms=["RS256"]`) | Evita que un atacante elija `none` o un algoritmo débil |
| Firma con la clave correcta | Garantiza que el token no se ha alterado |
| `exp` (caducidad) | Un token robado deja de servir pronto |
| `aud` (destinatario) e `iss` (emisor) | Rechaza tokens emitidos para otra aplicación |
| Revocación o rotación de claves | Permite reaccionar ante una filtración |

Desde FastAPI 0.122, las clases de seguridad devuelven `401` cuando falta la credencial; un usuario autenticado sin permiso recibe `403`.

**Autorización por objeto.** El riesgo número uno de la lista OWASP API Security Top 10 (edición de 2023) es la **autorización rota a nivel de objeto** (BOLA): la API comprueba que hay un usuario, pero no que el objeto pedido le pertenece. La comprobación va en cada consulta: buscar por `id` **y** por `owner_id`, y devolver `404` si no coincide, para no revelar que el recurso existe.

**Permisos con *scopes*.** `Security(get_current_user, scopes=["workouts:write"])` declara qué permisos requiere cada ruta, y quedan documentados en OpenAPI.

**Otras defensas:**

- **CORS:** lista explícita de orígenes; nunca `allow_origins=["*"]` junto con `allow_credentials=True`.
- **Tipo de contenido estricto:** desde FastAPI 0.132, las peticiones JSON deben llevar un `Content-Type` JSON válido, lo que bloquea ciertos ataques desde formularios de otros sitios.
- **Límites de peticiones:** por usuario y por IP en el *gateway* o con un middleware, sobre todo en el inicio de sesión.
- **Contraseñas:** con un algoritmo lento y con sal, como Argon2; nunca en texto plano ni con un *hash* rápido.
- **Secretos:** en variables de entorno o un gestor de secretos, cargados con `pydantic-settings`; nunca en el código ni en el repositorio.

## Ejemplo trabajado

El equipo corrige los tres fallos:

```python
class Settings(BaseSettings):
    jwt_public_key: SecretStr
    jwt_audience: str = "fitness-api"
    jwt_issuer: str = "https://auth.example.com"

def get_current_user(token: Annotated[str, Depends(oauth2_scheme)], settings: SettingsDep) -> User:
    try:
        claims = jwt.decode(token, settings.jwt_public_key.get_secret_value(),
                            algorithms=["RS256"], audience=settings.jwt_audience,
                            issuer=settings.jwt_issuer)
    except jwt.PyJWTError:
        raise HTTPException(401, "Invalid token", headers={"WWW-Authenticate": "Bearer"})
    return User(id=claims["sub"], scopes=claims.get("scope", "").split())

@router.get("/{workout_id}", response_model=WorkoutPublic)
def get_workout(workout_id: int, db: DbDep, user: CurrentUserDep) -> WorkoutORM:
    workout = db.scalar(select(WorkoutORM).where(
        WorkoutORM.id == workout_id, WorkoutORM.owner_id == user.id))
    if workout is None:
        raise HTTPException(404, "Workout not found")
    return workout
```

La clave filtrada se **rota** de inmediato, lo que invalida todos los tokens anteriores, y la nueva se guarda en el gestor de secretos. El equipo añade una prueba automática por cada ruta con identificador: un usuario pide el recurso de otro y debe recibir `404`. Finalmente, revisa los registros para comprobar si alguien explotó el fallo y notifica a los afectados según la normativa de protección de datos.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Comprobar solo que hay un usuario | Acceso a datos de otras personas (BOLA) | Filtrar siempre por propietario |
| Validar solo la firma del JWT | Se aceptan tokens caducados o ajenos | Comprobar `exp`, `aud`, `iss` y el algoritmo |
| Secretos en el código | Cualquiera con acceso al repositorio los tiene | Gestor de secretos y rotación |
| CORS con `*` y credenciales | Otros sitios actúan en nombre del usuario | Lista explícita de orígenes |
| Sin límites en el inicio de sesión | Ataques de fuerza bruta | Límites por usuario e IP |
| Devolver `403` para recursos ajenos | Se revela que el recurso existe | `404` cuando no pertenece al usuario |

## Criterio profesional

La seguridad de una API se diseña **en cada consulta**, no en una capa que se añade al final. Un profesional parte de que el atacante tiene una cuenta válida y prueba qué puede hacer con ella: leer recursos ajenos, escalar permisos o abusar de rutas costosas. Valida los tokens por completo, centraliza la autorización en dependencias reutilizables y la prueba de forma automática en cada ruta. Guarda los secretos fuera del código y planifica cómo rotarlos antes de necesitarlo. Y cuando hay un fallo, lo corrige, mide su impacto y comunica con transparencia. Además, revisa la seguridad después de cada funcionalidad nueva, no una vez al año: cada ruta nueva con un identificador, cada integración externa y cada permiso nuevo son lugares donde puede aparecer un fallo. Una lista breve en la plantilla de las solicitudes de cambio mantiene estas preguntas delante de cada desarrollador.

## Checklist

- [ ] Validé firma, algoritmo, caducidad, destinatario y emisor de cada token.
- [ ] Filtré cada consulta por el propietario del recurso.
- [ ] Declaré los *scopes* necesarios en cada ruta.
- [ ] Configuré CORS con una lista explícita de orígenes.
- [ ] Apliqué límites de peticiones en las rutas sensibles.
- [ ] Guardé los secretos en un gestor y planifiqué su rotación.
- [ ] Añadí pruebas automáticas de acceso entre usuarios.

:::callout[Idea clave]{type="key"}
Supón que el atacante tiene una cuenta válida: valida los tokens por completo, filtra cada consulta por propietario, limita los orígenes y las peticiones, y saca los secretos del código.
:::
