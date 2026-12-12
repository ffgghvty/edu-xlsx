/* EN: reference "Finance and what-if analysis" (data/reference/19-finance.js, category finance). Stage 22 translation. */
App.i18n.content('en', {
  categories: { finance: { title: 'Finance and what-if analysis', description: 'Loans and deposits (PMT, FV, PV, NPER, RATE), projects (NPV, IRR, XNPV, XIRR, MIRR), rates (EFFECT, NOMINAL) and the Goal Seek, Data Table, Scenario Manager and Solver tools.' } },
  entries: {
    pmt: {
      title: 'Annuity payment', since: 'All versions',
      summary: 'The size of a regular loan payment at a constant rate with equal payments.',
      args: [{ desc: 'The rate per period (divide an annual rate by the number of periods in a year).' }, { desc: 'The number of payment periods.' }, { desc: 'The present amount (the size of the loan).' }, { desc: 'The balance left after the last payment; the default is 0.' }, { desc: '0 - payment at the end of the period (the default), 1 - at the beginning.' }],
      returns: 'A number - the payment per period; negative for a loan (money goes out).',
      description: 'The payment includes interest and principal and does not change over the whole term. The rate and the term must use the same periods: for monthly payments, use `rate/12` and the term in months. To get a positive number, put a minus in front: `=-PMT(…)`.',
      examples: [{ explain: 'A loan of 10,000 over 10 months at 8% a year: the payment is negative.' }, { explain: 'A payment at the beginning of the period (`type` 1) is slightly smaller.' }],
      notes: ['With a rate of 0, the payment is `-(pv+fv)/nper`.', 'The loan amount and the payment must have opposite signs.', 'Payment = `IPMT + PPMT`.'],
      keywords: ['pmt', 'payment', 'loan', 'annuity', 'mortgage']
    },
    ipmt: {
      title: 'Interest in a payment', since: 'All versions',
      summary: 'The part of a payment for a given period that goes to interest.',
      args: [{ desc: 'The rate per period.' }, { desc: 'The period number, from 1 to `nper`.' }, { desc: 'The total number of periods.' }, { desc: 'The present amount.' }, { desc: 'The balance left after the last payment; the default is 0.' }, { desc: '0 - end of the period, 1 - beginning.' }],
      returns: 'A number - the interest part of the payment (negative for a loan).',
      description: 'The interest share of a payment shrinks from period to period because the debt gets smaller. A `per` outside the range 1…`nper` gives `#NUM!`.',
      examples: [{ explain: 'Interest in the first monthly payment on a loan of 8,000 over 3 years.' }, { explain: 'Interest in the last (third) annual payment.' }],
      notes: ['In the first period with `type` 1, the interest is 0.'],
      keywords: ['ipmt', 'interest', 'payment schedule', 'amortization']
    },
    ppmt: {
      title: 'Principal in a payment', since: 'All versions',
      summary: 'The part of a payment for a period that repays the principal.',
      args: [{ desc: 'The rate per period.' }, { desc: 'The period number, from 1 to `nper`.' }, { desc: 'The total number of periods.' }, { desc: 'The present amount.' }, { desc: 'The balance left after the last payment; the default is 0.' }, { desc: '0 - end of the period, 1 - beginning.' }],
      returns: 'A number - the part of the payment that repays the debt (negative for a loan).',
      description: 'Toward the end of the term, the principal share grows. `PPMT + IPMT = PMT` for any period.',
      examples: [{ explain: 'Principal in the first month of a loan of 2,000 over 2 years.' }, { explain: 'Principal in the last annual payment.' }],
      notes: ['A `per` outside 1…`nper` gives `#NUM!`.'],
      keywords: ['ppmt', 'principal', 'repayment', 'amortization']
    },
    fv: {
      title: 'Future value', since: 'All versions',
      summary: 'The amount in an account at the end of the term with regular payments and a constant rate.',
      args: [{ desc: 'The rate per period.' }, { desc: 'The number of periods.' }, { desc: 'The payment per period (a deposit is negative).' }, { desc: 'The starting amount; the default is 0.' }, { desc: '0 - end of the period, 1 - beginning.' }],
      returns: 'A number - the future value (money received is positive).',
      description: 'Money you pay in is entered as negative, and the result comes out positive. With a rate of 0, it is the plain sum `-(pv+pmt*nper)`.',
      examples: [{ explain: 'An initial deposit of 500 and 200 at the beginning of each of 10 months at 6% a year.' }],
      notes: ['The signs of the deposits and the result are opposite.'],
      keywords: ['fv', 'future value', 'deposit', 'savings']
    },
    pv: {
      title: 'Present value', since: 'All versions',
      summary: 'What a series of future payments is worth today at a constant rate.',
      args: [{ desc: 'The rate per period.' }, { desc: 'The number of periods.' }, { desc: 'The payment per period.' }, { desc: 'The balance at the end of the term; the default is 0.' }, { desc: '0 - end of the period, 1 - beginning.' }],
      returns: 'A number - the present value (what you must pay now is negative).',
      description: 'The inverse of `FV`: how much you need to invest now to receive the payments. An annuity of 500 a month for 20 years at 8% "costs" about 59,777.',
      examples: [{ explain: 'The price of an annuity of 500 a month for 20 years: you need to invest 59,777.15 (the minus sign means an outflow).' }],
      notes: ['An omitted argument (`,,`) counts as zero.'],
      keywords: ['pv', 'present value', 'discounted value', 'discounting']
    },
    nper: {
      title: 'Number of periods', since: 'All versions',
      summary: 'How many periods it takes to build up or repay an amount with constant payments.',
      args: [{ desc: 'The rate per period.' }, { desc: 'The payment per period.' }, { desc: 'The present amount.' }, { desc: 'The desired balance; the default is 0.' }, { desc: '0 - end of the period, 1 - beginning.' }],
      returns: 'The number of periods (may be fractional).',
      description: 'Returns a fractional number - round it up if you need whole payments. If the payment is too small to cover the interest, the result is `#NUM!`.',
      examples: [{ explain: 'Payments at the beginning of the period, the goal is 10,000.' }, { explain: 'Payments at the end of the period: slightly longer.' }],
      notes: ['With a rate of 0, it is `-(pv+fv)/pmt`.'],
      keywords: ['nper', 'term', 'number of periods']
    },
    rate: {
      title: 'Rate per period', since: 'All versions',
      summary: 'The rate for one period of an annuity; calculated by iteration.',
      args: [{ desc: 'The number of periods.' }, { desc: 'The payment per period.' }, { desc: 'The present amount.' }, { desc: 'The balance at the end; the default is 0.' }, { desc: '0 - end of the period, 1 - beginning.' }, { desc: 'A guess for the rate; the default is 10%.' }],
      returns: 'The rate per period (multiply by the number of periods for an annual rate).',
      description: 'It is found by iteration (up to 20 steps, accuracy 0.00001%). If it does not converge, the result is `#NUM!`: try a different `guess`.',
      examples: [{ explain: 'The monthly rate for a loan of 8,000, a payment of 200 and a term of 4 years.' }, { explain: 'The annual rate is about 9.24%.' }],
      notes: ['The result is the rate of a period, not of a year.'],
      keywords: ['rate', 'interest rate', 'loan']
    },
    npv: {
      title: 'Net present value', since: 'All versions',
      summary: 'Brings a series of future cash flows to today at a discount rate.',
      args: [{ desc: 'The discount rate per period.' }, { desc: 'Cash flows for periods 1…n; empty cells and text in references are skipped.' }],
      returns: 'A number - the present value.',
      description: 'All flows are discounted starting **from the first period**. Do not include an investment made "at time 0" in the arguments - add it separately.',
      examples: [{ explain: 'The first flow is already discounted by one period.' }, { explain: 'The initial investment of 40,000 is subtracted outside the function.' }],
      notes: ['A common mistake: including the time-0 investment in the arguments.'],
      keywords: ['npv', 'net present value', 'discounting', 'project']
    },
    irr: {
      title: 'Internal rate of return', since: 'All versions',
      summary: 'The rate at which the NPV of a series of flows equals zero.',
      args: [{ desc: 'Flows for equal periods; there must be both negative and positive values.' }, { desc: 'A guess; the default is 10%.' }],
      returns: 'A number - the return per period.',
      description: 'It is found by iteration; if it does not converge in 20 steps or there is no sign change, the result is `#NUM!`. Empty cells and text in the range are skipped.',
      examples: [{ explain: 'Six flows (5 years after the investment): about 8.66%.' }, { explain: 'After four years the project has not yet paid off.' }, { explain: 'A guess of -10% helps find the negative root.' }],
      notes: ['The periods must be equal; for uneven intervals, use `XIRR`.'],
      keywords: ['irr', 'internal rate of return', 'return', 'yield']
    },
    xnpv: {
      title: 'NPV by dates', since: 'All versions',
      summary: 'The present value of flows with arbitrary dates.',
      args: [{ desc: 'The annual discount rate.' }, { desc: 'The flows; the first value is at the first date and is not discounted.' }, { desc: 'The payment dates; the first is the start, the others are not earlier than it.' }],
      returns: 'A number - the present value at the first date.',
      description: 'For payments that are not evenly spaced in time. Discounting uses the actual days `/365`. The dates must be real dates (numbers); text gives `#VALUE!`, and a date earlier than the first gives `#NUM!`.',
      examples: [{ explain: 'The dates are 1/1/2008, 3/1/2008, 10/30/2008, 2/15/2009, 4/1/2009.' }],
      notes: ['Do not confuse it with `NPV`: in `XNPV` the first value is not discounted.'],
      keywords: ['xnpv', 'dates', 'discounting']
    },
    xirr: {
      title: 'IRR by dates', since: 'All versions',
      summary: 'The annual internal rate of return of flows with arbitrary dates.',
      args: [{ desc: 'The flows; at least one positive and one negative.' }, { desc: 'The payment dates; the first is the start.' }, { desc: 'A guess; the default is 10%.' }],
      returns: 'A number - the annual return.',
      description: 'The rate at which `XNPV` equals zero. If it does not converge, the result is `#NUM!`.',
      examples: [{ explain: 'The same dates as for `XNPV`: about 37.34% a year.' }],
      notes: ['Dates are numbers or real dates, not text.'],
      keywords: ['xirr', 'return by dates', 'yield by dates']
    },
    mirr: {
      title: 'Modified rate of return', since: 'All versions',
      summary: 'A return with separate finance and reinvestment rates.',
      args: [{ desc: 'The flows; both negative and positive are needed.' }, { desc: 'The rate on investments (outflows).' }, { desc: 'The reinvestment rate for inflows.' }],
      returns: 'A number - the return per period.',
      description: 'More realistic than `IRR`: inflows are treated as reinvested at `reinvest_rate`, and the outflow is discounted at `finance_rate`. With no sign change, the result is `#DIV/0!`.',
      examples: [{ explain: 'A 5-year project: about 12.61%.' }, { explain: 'After three years the project is at a loss.' }],
      notes: ['The result depends on two rates, not one.'],
      keywords: ['mirr', 'reinvestment', 'return', 'modified internal rate']
    },
    effect: {
      title: 'Effective annual rate', since: 'All versions',
      summary: 'The effective rate from a nominal annual rate and the number of compounding periods per year.',
      args: [{ desc: 'The nominal annual rate.' }, { desc: 'The number of compounding periods per year (an integer, at least 1).' }],
      returns: 'A number - the effective rate `(1+r/n)^n − 1`.',
      description: '`npery` is truncated to an integer. A `nominal_rate` ≤ 0 or `npery` < 1 gives `#NUM!`.',
      examples: [{ explain: '5.25% compounded quarterly ≈ 5.3543% a year.' }],
      notes: ['The inverse function is `NOMINAL`.'],
      keywords: ['effect', 'effective rate', 'compounding', 'apy']
    },
    nominal: {
      title: 'Nominal annual rate', since: 'All versions',
      summary: 'The nominal rate from an effective rate and the number of compounding periods per year.',
      args: [{ desc: 'The effective annual rate.' }, { desc: 'The number of compounding periods per year (at least 1).' }],
      returns: 'A number - the nominal rate.',
      description: 'The inverse of `EFFECT`. An `effect_rate` ≤ 0 or `npery` < 1 gives `#NUM!`.',
      examples: [{ explain: 'Back to 5.25%.' }],
      keywords: ['nominal', 'nominal rate', 'apr']
    },
    cumipmt: {
      title: 'Cumulative interest', since: 'All versions',
      summary: 'The accumulated interest on a loan between two periods.',
      args: [{ desc: 'The rate per period.' }, { desc: 'The total number of periods.' }, { desc: 'The present amount (positive).' }, { desc: 'The first period of the sum (from 1).' }, { desc: 'The last period of the sum.' }, { desc: '0 - end of the period, 1 - beginning (required).' }],
      returns: 'A number - the sum of interest (negative).',
      description: 'All arguments are required. Invalid periods, `rate` ≤ 0, `pv` ≤ 0 or a `type` other than 0/1 give `#NUM!`.',
      examples: [{ explain: 'Interest for the second year of a 125,000 mortgage over 30 years.' }, { explain: 'Interest for the first month.' }],
      notes: ['`pv` must be positive.'],
      keywords: ['cumipmt', 'cumulative interest', 'accumulated interest']
    },
    cumprinc: {
      title: 'Cumulative principal', since: 'All versions',
      summary: 'The accumulated principal repayment between two periods.',
      args: [{ desc: 'The rate per period.' }, { desc: 'The total number of periods.' }, { desc: 'The present amount (positive).' }, { desc: 'The first period of the sum (from 1).' }, { desc: 'The last period of the sum.' }, { desc: '0 - end of the period, 1 - beginning (required).' }],
      returns: 'A number - the debt repaid (negative).',
      description: 'All arguments are required; the restrictions are the same as for `CUMIPMT`.',
      examples: [{ explain: 'Principal repaid during the second year.' }, { explain: 'Principal in the first payment.' }],
      notes: ['`CUMIPMT + CUMPRINC` for a period = the sum of the payments.'],
      keywords: ['cumprinc', 'cumulative principal', 'accumulated principal']
    },
    'wi-goal-seek': {
      title: 'Goal Seek',
      summary: 'Finds the value of one input cell so that a formula returns a given number.',
      description: 'Click {{Data > What-If Analysis > Goal Seek}}. In {{Set cell}}, enter the cell with the formula; in {{To value}}, the target; in {{By changing cell}}, the input cell with a number (not a formula). {{OK}} puts in the value found. The result is approximate and static: when the data changes, repeat the search.',
      notes: ['The target cell must depend on the changing cell.', 'For the rate and term of a loan, `RATE` and `NPER` are simpler.', 'It solves for one cell; for several, use Solver.'],
      keywords: ['goal seek', 'what-if', 'reverse problem', 'target value'],
      mac: 'Data > What-If Analysis > Goal Seek (verify the path)', win: 'Data > What-If Analysis > Goal Seek'
    },
    'wi-data-table': {
      title: 'Data Table',
      summary: 'Calculates a formula for a set of values of one or two inputs; the result is a sensitivity table.',
      description: 'Select the range with the values and the formula and click {{Data > What-If Analysis > Data Table}}. {{Row input cell}} is for values in a row, {{Column input cell}} for values in a column. Inside, an array formula `{=TABLE(row, column)}` is created; you cannot type it by hand. For large tables, turn on {{Formulas > Calculation Options > Automatic Except for Data Tables}}.',
      notes: ['The input cells must be on the same sheet.', 'You cannot change a single cell inside the table.', 'The engine does not support `TABLE()`: do the exercises only in real Excel.'],
      keywords: ['data table', 'what-if', 'sensitivity table', 'table', 'substitution table'],
      mac: 'Data > What-If Analysis > Data Table (verify the path)', win: 'Data > What-If Analysis > Data Table'
    },
    'wi-scenario-manager': {
      title: 'Scenario Manager',
      summary: 'Stores named sets of input values and builds a summary of the scenarios.',
      description: 'Click {{Data > What-If Analysis > Scenario Manager}} → {{Add}}: {{Scenario name}}, {{Changing cells}}, values. {{Show}} puts the scenario into the sheet. {{Summary}} creates a report ({{Scenario summary}} or {{Scenario PivotTable report}}) for the cells in {{Result cells}}. Up to 32 changing cells per scenario.',
      notes: ['The summary does not update automatically.', 'The changing cells must not be formulas.', 'For many variants, a parameter table and `XLOOKUP` work better.'],
      keywords: ['scenario manager', 'scenarios', 'what-if', 'summary'],
      mac: 'Data > What-If Analysis > Scenario Manager (verify the path)', win: 'Data > What-If Analysis > Scenario Manager'
    },
    'wi-solver': {
      title: 'Solver',
      summary: 'An add-in for optimization: a maximum, a minimum or a target value under constraints.',
      description: 'Enabling it: Windows - {{File > Options > Add-ins}} → {{Excel Add-ins}} → {{Go}} → {{Solver Add-in}}; Mac - {{Tools > Excel Add-ins}} → {{Solver Add-in}}. Then {{Data > Solver}}: {{Set Objective}}, {{Max}} / {{Min}} / {{Value Of}}, {{By Changing Variable Cells}}, {{Subject to the Constraints}}. Methods: {{GRG Nonlinear}}, {{Simplex LP}}, {{Evolutionary}}. {{Solve}} runs the search.',
      notes: ['Linear problems - Simplex LP; smooth nonlinear ones - GRG; with discontinuities - Evolutionary.', 'Do not forget non-negativity and integer constraints.', 'The result depends on the starting values (a local search).'],
      keywords: ['solver', 'optimization', 'constraints', 'add-in', 'simplex'],
      mac: 'Tools > Excel Add-ins → Solver Add-in; then Data > Solver (verify)', win: 'File > Options > Add-ins > Excel Add-ins > Solver Add-in; then Data > Solver'
    }
  }
});
