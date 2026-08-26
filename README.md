# fenwick-solicitors-api

The back office for a law firm: clients and their matters, the time recorded and
the disbursements paid out, the hearings and deadlines and undertakings, and the
bills that follow.

A plain Express + TypeScript service over SQLite, no framework beyond that. Every
module is the same six files - types, schema, repository, service, controller,
routes - so once you have read one you know your way around them all.

```sh
npm install
npm run dev      # a watch server on the port in src/config/env.ts
npm run check    # typecheck, eslint, prettier, jest - all of it
```

## What is in it

An office (`/offices`) has fee earners. A client (`/clients`) opens a matter
(`/clients/:id/matters`); time is recorded on it in six-minute units, disbursements
are paid out at cost, and hearings, deadlines, documents, correspondence and
undertakings are tracked against it. When it is billed, the profit costs carry VAT
and the disbursements are passed on at cost. Auth, API keys and the audit trail sit
underneath all of it.

See [docs/domain.md](docs/domain.md) for the conventions the whole codebase holds
to - they are assumed, not repeated, in each module.

## The shape of a request

Everything is JSON. A write answers `201` with the row it created, a read answers
`200`, a bad body answers `400`, something missing answers `404`, and a rule broken
answers `409`. Lists come back as `{ "items": [...] }` and take `limit` and
`offset`; unknown query keys are refused rather than ignored.
