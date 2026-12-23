---
title: Team design, Team Topologies and cognitive load
slug: team-design-and-team-topologies
objective: Design team structures using Team Topologies, Conway's law, and cognitive load to reduce dependencies and speed up delivery.
minutes: 50
---

## The real-world situation

Sergio is VP of engineering at Mercapago, a payments platform for merchants with 70 engineers. Teams are organized by technical layers: interface, services, database and operations. Any feature, however small, goes through three or four teams, each with its own queue. Average lead time is 12 days, half of it spent waiting for other teams. On top of that, the operations team handles requests from everyone and has become a bottleneck. Leadership proposes hiring 20 more people. Sergio suspects the problem is not headcount but how people are organized.

## The concept

**Conway's law.** In 1968, Melvin Conway observed that organizations design systems that copy their communication structure. If teams are organized by layers, the architecture will also have coupled layers, and every change will need several teams to coordinate. The **inverse Conway maneuver** means designing teams around the architecture you want to achieve.

**Cognitive load.** A team can only master a limited number of systems, technologies and domains. If it is given too many, it works more slowly, makes more mistakes and depends on others. Size matters too: stable teams of about 5 to 9 people keep trust and communication.

**Team Topologies.** Matthew Skelton and Manuel Pais propose four team types:

| Type | Function | Example |
|---|---|---|
| **Stream-aligned** | Delivers a value stream end to end for a user type or domain | Merchant payments team |
| **Platform** | Offers self-service internal services that reduce stream teams' load | Deployment, observability, managed databases |
| **Enabling** | Temporarily helps other teams acquire a capability | Team that teaches automated testing |
| **Complicated subsystem** | Maintains a part requiring highly specialized knowledge | Fraud detection engine |

Most teams should be **stream-aligned**. The others exist to reduce their cognitive load.

**Interaction modes.** Teams relate in three ways:

- **Collaboration:** they work together for a limited time to discover something new.
- **X-as-a-service:** one team consumes what another offers, with a clear interface and no constant coordination.
- **Facilitating:** one team helps another learn and then steps back.

If two teams collaborate permanently, the boundary between them is probably drawn wrong.

**Evolving the design.** Team boundaries are not permanent. When a product grows, a domain becomes more complex or a platform matures, the right structure changes too. Review the design every few quarters with simple signals: how many features need more than one team, how long work waits for others and how teams rate their own cognitive load.

**Platform as a product.** A platform team treats other teams as its customers: documentation, self-service, measuring adoption and listening to needs. A platform that requires a ticket for everything is just another bottleneck.

## Worked example

Sergio redesigns the organization in one quarter:

1. **Value streams.** Three are identified: merchant onboarding and management, payments and collections, and reconciliation and reporting.
2. **Stream-aligned teams.** Six teams of 6 to 8 people, two per stream, each with interface, services and data skills.
3. **Platform.** The operations people form a platform team offering self-service deployment, observability and databases.
4. **Complicated subsystem.** The anti-fraud engine stays with a specialized team that offers a clear interface to the rest.
5. **Enabling.** A small team spends two quarters helping the new teams with automated testing and then disbands.
6. **Interactions.** Each relationship between teams is defined as collaboration, service or facilitating, with a review date.

Six months later, 80% of features are delivered within a single team and lead time falls from 12 to 4 days, without hiring the 20 people.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Teams by technical layer | Every change crosses several teams | Stream-aligned teams |
| Hiring to solve dependencies | More people, more coordination | Redraw the boundaries |
| Teams too large or constantly changing | Trust and communication are lost | Stable teams of 5 to 9 people |
| A ticket-driven platform | A new bottleneck | Self-service and a product mindset |
| Permanent collaboration between teams | A badly drawn boundary | Review responsibilities |
| Ignoring cognitive load | Slowness and mistakes | Limit domains and technologies per team |

## Professional judgment

People who design engineering organizations with judgment know that team structure and architecture shape each other. They organize most teams around value streams and use platform, enabling and complicated-subsystem teams to reduce their cognitive load. They define how each pair of teams interacts and review those relationships over time. They measure the result in dependencies and lead time. And before asking for more people, they check whether the problem is how the existing people are organized.

## Checklist

- [ ] Value streams are identified.
- [ ] Most teams are stream-aligned.
- [ ] Each team's cognitive load is reasonable.
- [ ] Teams are stable, with 5 to 9 people.
- [ ] The platform offers self-service.
- [ ] Each team interaction has a defined mode.
- [ ] Collaborations have a review date.
- [ ] Dependencies and lead time are measured.

:::callout[Key idea]{type="key"}
Systems copy the communication structure of those who build them. Organize stream-aligned teams and use platform and enabling teams to reduce their cognitive load before hiring more.
:::
