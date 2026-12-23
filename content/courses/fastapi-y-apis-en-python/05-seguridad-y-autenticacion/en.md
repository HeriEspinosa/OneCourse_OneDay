---
title: Security and authentication in FastAPI
slug: security-and-authentication
objective: Apply token authentication, object-level authorization, CORS, rate limits and secret management in a FastAPI API.
minutes: 50
---

## The real-world situation

A personal training app has a FastAPI API with 80,000 users. A security researcher reports three flaws. First: by changing the number in `GET /v1/workouts/1532` to another, any authenticated user can read anyone else's workouts, weight and medical notes. Second: the server accepts expired JWTs and tokens issued for another company app, because it only checks the signature. Third: the token signing key is written in the code, in a repository dozens of people have seen. None of the three flaws required advanced skills to exploit.

## The concept

**Token authentication.** FastAPI provides utilities such as `OAuth2PasswordBearer` and `HTTPBearer` to extract the token from the `Authorization` header. Validating a JWT takes more than checking the signature:

| Check | Why |
|---|---|
| An explicit allowed algorithm (`algorithms=["RS256"]`) | Prevents an attacker from choosing `none` or a weak algorithm |
| Signature with the right key | Guarantees the token has not been altered |
| `exp` (expiry) | A stolen token soon stops working |
| `aud` (audience) and `iss` (issuer) | Rejects tokens issued for another application |
| Revocation or key rotation | Lets you react to a leak |

Since FastAPI 0.122, security classes return `401` when the credential is missing; an authenticated user without permission gets `403`.

**Object-level authorization.** The number one risk on the OWASP API Security Top 10 (2023 edition) is **broken object level authorization** (BOLA): the API checks that there is a user, but not that the requested object belongs to them. The check goes into every query: look up by `id` **and** `owner_id`, and return `404` if they do not match, so you do not reveal that the resource exists.

**Permissions with scopes.** `Security(get_current_user, scopes=["workouts:write"])` declares which permissions each route requires, and they are documented in OpenAPI.

**Other defenses:**

- **CORS:** an explicit origin list; never `allow_origins=["*"]` together with `allow_credentials=True`.
- **Strict content type:** since FastAPI 0.132, JSON requests must carry a valid JSON `Content-Type`, which blocks certain attacks from other sites' forms.
- **Rate limits:** per user and per IP at the gateway or with middleware, especially on login.
- **Passwords:** with a slow, salted algorithm such as Argon2; never in plain text or with a fast hash.
- **Secrets:** in environment variables or a secrets manager, loaded with `pydantic-settings`; never in code or in the repository.

## Worked example

The team fixes the three flaws:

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

The leaked key is **rotated** immediately, invalidating every earlier token, and the new one is stored in the secrets manager. The team adds an automated test for every route with an identifier: one user requests another user's resource and must get `404`. Finally, it reviews the logs to check whether anyone exploited the flaw and notifies those affected as data protection law requires.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Checking only that a user exists | Access to other people's data (BOLA) | Always filter by owner |
| Validating only the JWT signature | Expired or foreign tokens accepted | Check `exp`, `aud`, `iss` and the algorithm |
| Secrets in code | Anyone with repository access has them | A secrets manager and rotation |
| CORS with `*` and credentials | Other sites act on the user's behalf | An explicit origin list |
| No limits on login | Brute-force attacks | Per-user and per-IP limits |
| Returning `403` for others' resources | Reveals that the resource exists | `404` when it does not belong to the user |

## Professional judgment

API security is designed **into every query**, not added as a layer at the end. A professional assumes the attacker has a valid account and tests what it allows: reading others' resources, escalating permissions or abusing expensive routes. They validate tokens fully, centralize authorization in reusable dependencies and test it automatically on every route. They keep secrets out of code and plan how to rotate them before they need to. And when there is a flaw, they fix it, measure its impact and communicate transparently. They also review security after every new feature, not once a year: each new route with an identifier, each new external integration and each new permission is a new place where a flaw can appear. A short checklist in the pull request template keeps these questions in front of every developer.

## Checklist

- [ ] I validated each token's signature, algorithm, expiry, audience and issuer.
- [ ] I filtered every query by the resource owner.
- [ ] I declared the required scopes on each route.
- [ ] I configured CORS with an explicit origin list.
- [ ] I applied rate limits on sensitive routes.
- [ ] I stored secrets in a manager and planned their rotation.
- [ ] I added automated cross-user access tests.

:::callout[Key idea]{type="key"}
Assume the attacker has a valid account: validate tokens fully, filter every query by owner, restrict origins and request rates, and get secrets out of the code.
:::
