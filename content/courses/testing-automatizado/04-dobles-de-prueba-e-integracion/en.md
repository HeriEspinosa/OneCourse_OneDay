---
title: Test doubles and integration tests
slug: test-doubles-and-integration-tests
objective: Choose the right test double and design integration tests with a real database, mocked network and contracts between services.
minutes: 50
---

## The real-world situation

Julia works at Rutas Norte, a logistics company that exposes a shipment tracking API. Unit tests were green with good coverage, but two things failed in production in one month. A SQL query that worked with the repository *mock* returned duplicate results on real PostgreSQL. And another team's billing service renamed a field from `amount` to `total`, and nobody noticed until invoices went out at zero.

The tests checked each piece in isolation with doubles that behaved the way the team *believed* the real world behaved. What was missing were tests that checked the pieces together: the code against a real database and the contract with another team's service.

## The concept

### Kinds of test doubles

A **test double** replaces a real dependency during a test. They are not all the same:

| Double | What it does | Example |
|---|---|---|
| **Dummy** | Fills a parameter that is not used | An empty object as a *logger* |
| **Stub** | Returns canned answers | An exchange-rate service that always returns 1.1 |
| **Spy** | Records how it was called | `vi.fn()` or `vi.spyOn()` to check an email was sent |
| **Mock** | A spy with expectations about calls | "Must be called once with this order" |
| **Fake** | A simplified working implementation | An in-memory repository backed by a `Map` |

*Fakes* and *stubs* produce tests that check results; *mocks* produce tests that check interactions. The former survive refactoring better. Use *spies* and *mocks* only when the interaction is the behavior: sending an email, publishing an event or charging a card.

### Integration tests with real dependencies

An **integration test** checks that your code works with the real dependency. For databases, **Testcontainers** starts a PostgreSQL (or Redis, or Kafka) container for the test and destroys it at the end. That way you catch SQL errors, migrations, unique indexes and transactions that a *mock* would never reveal.

```ts
const container = await new PostgreSqlContainer('postgres:17').start();
const db = createDb(container.getConnectionUri());
await migrate(db);

const repo = new ShipmentRepository(db);
await repo.save(shipment('SHP-1', 'in_transit'));
expect(await repo.findByStatus('in_transit')).toHaveLength(1);
```

For HTTP, **MSW** (*Mock Service Worker*) intercepts requests at the network level: your code uses its real HTTP client and MSW answers. It is more faithful than replacing the `fetch` module with `vi.mock()`.

### Contract tests

When two teams talk through an API, a **consumer-driven contract test** (with tools such as Pact) records what the consumer expects: fields, types and status codes. The provider verifies that contract in its own CI. If it renames `amount` to `total`, its CI fails before deploying.

### Where to put the effort

The classic pyramid asks for many unit tests, fewer integration tests and few e2e tests. In integration-heavy applications (APIs on top of databases), the **testing trophy** gives integration more weight. There is no universal shape: put each check at the cheapest level that catches it reliably.

## Worked example

Julia first reproduced the duplicates bug with a Testcontainers integration test: a shipment with two tracking events came out twice because of a `JOIN` without `DISTINCT`. The test failed in red, the query was fixed and the test stayed in the suite. The repository *mock* was replaced with an in-memory *fake* for business logic unit tests, and real queries were left to the integration tests.

For billing, Julia proposed a Pact contract. The service declared that it needed `amount` as a number and `currency` as text. The billing team added the verification to its CI. Two months later, a rename failed in their *pull request* and was resolved with a new version of the field, with no incident.

The integration suite took four minutes. Julia ran it in parallel with one container per *worker* and kept it in the CI of every *pull request*.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Mocking the database in every test | SQL bugs that reach production | Integration tests with Testcontainers |
| `vi.mock()` on every internal module | Tests coupled to the implementation | *Fakes* at boundaries, real code inside |
| A database shared between tests | Order-dependent tests | A container or transaction per test |
| Trusting another team's documentation | Breaking changes discovered in production | Contract tests verified in their CI |
| Checking calls when the result is what matters | Brittle tests | Check the state or the response |

## Professional judgment

Ask what lie each double introduces. A clock *stub* is harmless; a database *mock* assumes your SQL is correct, which is exactly what you wanted to check. The more complex the dependency, the more valuable it is to test against the real one.

Integration tests take more time, so choose well what they cover: queries, migrations, transactions and serialization. Pure business logic remains unit test territory.

## Checklist

- [ ] I know which kind of double I use and why.
- [ ] I prefer *fakes* and *stubs* over *mocks* unless the interaction is the behavior.
- [ ] Queries and migrations are tested against the real database.
- [ ] HTTP calls are mocked at the network level.
- [ ] APIs between teams have contract tests.
- [ ] Each integration test has its own isolated state.

:::callout[Key idea]{type="key"}
Every test double is an assumption about the real world. Use doubles at simple boundaries and check complex ones with integration tests against real dependencies and contracts verified by the other team.
:::
