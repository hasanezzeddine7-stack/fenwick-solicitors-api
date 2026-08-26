# The house style

These hold everywhere. They are written down once, here, and assumed in every
module rather than restated - a task written against this repo is expected to know
them.

## Days

* A **day** is a `YYYY-MM-DD` string and nothing else, compared as a string because
  the format sorts. `src/lib/schemas.ts` has the shared `dayString`.
* Nothing reads the clock in a calculation - a day always arrives from the caller.

## Money

* Money is **whole pence**, held as an integer everywhere. No floating point in a
  money path.
* Time is recorded in **units of six minutes** - a tenth of an hour - and charged at
  the fee earner's hourly rate, so the amount is the rate times the units over ten,
  rounded to the penny. The rate is read on the day and the amount stored, so a rate
  review does not reprice recorded time.
* A **disbursement is passed on at cost** - the amount is what the third party
  charged, with no markup.
* A **bill keeps the two apart**: VAT is taken on the profit costs (the time) and
  not on the disbursements, because VAT is due on the firm's own work and not on
  money merely passed through. The three figures are worked out once, when the bill
  is raised, and stored.

## State

* A **matter closes once** and does not reopen: the bill is drawn from it. Time and
  disbursements go on only while it is open.
* Records that settle once - a hearing outcome, a deadline met or missed, an
  undertaking discharged - settle once and do not reopen. A missed deadline and a
  given undertaking are facts the file has to carry.

## Not built yet

There is no time-recording report. Time goes on matter by matter; nothing adds up a
fee earner's units across every matter for a month to show what they have billed.
That report is the obvious next thing, and the first task against this repo builds
it.
