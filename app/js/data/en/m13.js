/* EN: module 13 "What-if analysis and finance" - lessons and tasks. Stage 21 translation. */
App.i18n.content('en', {
  modules: {
    'm13-whatif': {
      title: 'What-if analysis and finance',
      summary: 'Financial functions (PMT, FV, NPV, IRR and others) and goal-finding tools: Goal Seek, Data Table, Scenario Manager and Solver.'
    }
  },
  lessons: {
    'l13-loan': {
      title: 'Loans and annuities: PMT, IPMT, PPMT, NPER, RATE',
      goal: 'Calculate a loan payment, split it into interest and principal, and find the term and the rate.',
      body: [
        '## Why\nYou take a loan of 10,000 for 10 months at 8% a year. How much do you pay each month? How much of the first payment goes to interest? After how many months is the loan repaid if you pay more? A family of financial functions answers all of this, and at its core is the [[annuity|annuity]]: equal payments over equal [[period|periods]].',
        '## The sign of a cash flow\nFinancial functions follow one rule: **money you receive is positive, money you pay out is negative**. The loan is income for you (`+10000`), the payments are outflow, so `PMT` returns a **negative** number. This is not an error, it is a consequence of the rule. If you want a positive payment, put a minus before the function: `=-PMT(...)`. You cannot mix the signs: if both the loan amount and the payment are positive, you get `#NUM!`.\nThis is part of the overall [[cash-flow|cash flow]]: a set of receipts and payments by period.',
        '## Rate per period\nThe main trap: the rate and the number of periods must be **in the same units**. Payments are monthly, so divide the rate by 12 and give the term in months:\n```excel\n=PMT(8%/12, 10, 10000)\n```\nthe result is about `-1037.03`. For a 5-year loan: `nper` = `5*12`, not `5`. For yearly payments, take the annual rate as it is.\n\n```sheet\n# The model, what we change, what we got\nParameter | Value\nAnnual rate | 8%\nTerm, months | 10\nLoan amount | 10000\nMonthly payment | [=PMT(B2/12, B3, B4)]\nResult | [-1037.03]\n```\n**The formula step by step:** `B2/12` turns the annual 8% into a monthly 0.67%; `B3` is 10 payments; `B4` is the 10000 we receive (positive). Excel finds the payment at which 10 equal payments, with interest, repay exactly 10000. The minus in the answer means the money leaves you. At work this is how people calculate a loan or lease payment before signing the contract.',
        '## PMT arguments\n```excel\n=PMT(rate, nper, pv, [fv], [type])\n```\n- `rate` - the rate per period; `nper` - the number of periods; `pv` - the present amount (the loan);\n- `fv` - the balance left after the last payment (0 by default);\n- `type` - 0 (default) for a payment at the end of the period, 1 for the start. With `type` 1 the payment is a bit smaller: `=PMT(8%/12, 10, 10000, 0, 1)` is about `-1030.16`.',
        '## Interest and principal\n`IPMT(rate, per, nper, pv)` is the part of payment number `per` that goes to interest; `PPMT(rate, per, nper, pv)` is the part that repays the debt. Always `IPMT + PPMT = PMT`. At the start interest is larger, towards the end it is smaller. Build a **payment schedule**: period numbers 1...10 in column A, `=IPMT(8%/12, A2, 10, 10000)` in B, `=PPMT(8%/12, A2, 10, 10000)` in C, `=B2+C2` in D - column D is the same in every row. \n```sheet\n# First three payments: interest falls, principal grows\nPeriod | Interest | Principal | Payment\n1 | [-66.67] | [-970.37] | -1037.03\n2 | [-60.20] | [-976.83] | -1037.03\n3 | [-53.69] | [-983.35] | -1037.03\n```\n`CUMIPMT` and `CUMPRINC` give the totals over a range of periods right away (see the reference).',
        '## NPER and RATE: the reverse questions\n`NPER(rate, pmt, pv)` answers "in how many periods", `RATE(nper, pmt, pv)` answers "what rate per period". `NPER` is calculated by a closed formula, while `RATE` looks for the rate by **trial** (iterations): if the search does not converge, you get `#NUM!`.\n```excel\n=NPER(1%, -200, 5000)\n=RATE(48, -200, 8000)*12\n```\n`RATE` returns the rate **per period**: for the annual rate multiply by 12 (simple annual) or calculate the [[effect-rate|effective rate]] with `EFFECT`.',
        '## Common mistakes\n- An annual rate together with a term in months: `=PMT(8%, 10, 10000)` gives `-1490.29` instead of `-1037.03` - the number looks plausible, so the mistake is easy to miss.\n- All amounts have the same sign - `#NUM!` or an absurd result.\n- Forgetting that `PMT` is negative and subtracting it where you need to add it.\n- `type` is not "the start year", it is only 0 or 1.'
      ].join('\n\n'),
      steps: [
        'In A1 enter the rate `8%`, in A2 the term `10`, in A3 the amount `10000`.',
        'In A5: `=PMT(A1/12, A2, A3)` - expect about `-1037.03`.',
        'Add `type` 1: `=PMT(A1/12, A2, A3, 0, 1)` and compare the payment.',
        'Build columns of periods 1...10, `IPMT` and `PPMT`; check that their sum equals the payment.',
        'Find the term for a payment of 1500: `=NPER(A1/12, -1500, A3)`; find the rate for a payment of 1100 over 10 months with `RATE`.'
      ]
    },
    'l13-invest': {
      title: 'Investments: FV, PV, NPV, IRR, XNPV, XIRR, MIRR',
      goal: 'Evaluate a deposit and a project: future and present value, net present value and rate of return.',
      body: [
        '## Why\nA dollar today is worth more than a dollar a year from now. So a deposit, a project or a purchase is compared by bringing all the money to one moment in time. The questions: how much will be in the account in 5 years (`FV`)? How much is a future payment worth today (`PV`)? Will the project pay off (`NPV`) and what is its rate of return (`IRR`)?',
        '## FV and PV\n```excel\n=FV(rate, nper, pmt, [pv], [type])\n=PV(rate, nper, pmt, [fv], [type])\n```\nA deposit: you put in 1000 at once and 200 at the end of every month, 6% a year, 10 months: `=FV(6%/12, 10, -200, -1000)` - the result is about `3096.75` (3000 paid in, the rest is interest). Money you put in is **negative**, the final balance is positive (the same sign rule as in loans).\n`PV` is the inverse of `FV`: how much you need to put in now to receive payments or a final sum later.',
        '## NPV: net present value\n**Discounting** means bringing future money to today\'s value: a flow `CF` after `t` periods is worth `CF / (1 + r)^t`, where `r` is the [[discount-rate|discount rate]]. [[npv|NPV]] is the sum of such values. A positive NPV means the project beats the alternative with rate `r`.\n```excel\n=NPV(10%, B3:B6)+B2\n```\n**A common mistake:** `NPV` counts **all** values starting from the **first period**, so even the first value is already discounted. The initial investment "at time 0" is therefore added **separately**, outside the function: `=NPV(rate, flows of periods 1...n) + investment_at_zero`.\n\n```sheet\n# A project: invest today, income for four years\nYear | Flow\n0 | -10000\n1 | 3000\n2 | 4200\n3 | 6800\n4 | 5000\nNPV at 10% | [=NPV(10%, B3:B6)+B2]\nResult | [4722.36]\n```\n**Step by step:** `NPV(10%, B3:B6)` divides 3000 by 1.1, 4200 by 1.1², 6800 by 1.1³, 5000 by 1.1⁴ and adds them up; `+B2` adds the investment without a discount. The result is positive - the project beats the 10% rate. At work this is how people decide whether to buy equipment or launch a product.',
        '## IRR: internal rate of return\n[[irr|IRR]] is the rate at which the project\'s `NPV` equals zero. The flow must contain both a minus and a plus: `=IRR(B2:B7)`. The search is iterative; if it does not converge, give a guess as the second argument `=IRR(B2:B7, 0.1)`, or you get `#NUM!`. IRR assumes equal periods.',
        '## XNPV and XIRR: payments by date\nWhen payments are not at equal intervals, use `XNPV(rate, values, dates)` and `XIRR(values, dates)`. `rate` is annual; the first date is the moment zero, the others are no earlier than it. The first value of `XNPV` is **not** discounted (unlike `NPV`). Dates must be real date numbers, not text.',
        '## MIRR and nominal/effective rate\n`MIRR(values, finance_rate, reinvest_rate)` is a rate of return that accounts separately for the financing rate and the reinvestment rate; it gives a more realistic answer than `IRR` when there are many flows.\n`EFFECT(nominal_rate, npery)` converts a nominal annual rate with `npery` compounding periods a year into an effective one; `NOMINAL` does the reverse. For example 5.25% compounded quarterly gives an effective rate of about 5.35%.',
        '## Common mistakes\n- The investment at time 0 ended up in the `NPV` arguments: `=NPV(10%, B2:B6)` gives `4293.05` instead of `4722.36` - all the flows shifted one period later.\n- The rate is annual but the periods are monthly.\n- All `IRR` values have the same sign - `#NUM!`.\n- Dates as text in `XNPV` / `XIRR` - `#VALUE!`.'
      ].join('\n\n'),
      steps: [
        'A deposit: `=FV(6%/12, 10, -200, -1000)` - you should get a positive result (about 3,097).',
        'In B2 enter the investment `-10000`, in B3:B6 the income `3000`, `4200`, `6800`, `5000`.',
        'Calculate `=NPV(10%, B3:B6)+B2` and check that the investment is added outside the function.',
        'Calculate `=IRR(B2:B6)` and check: `=NPV(IRR(B2:B6), B3:B6)+B2` is close to zero.',
        'Enter dates in C2:C6 and calculate `=XIRR(B2:B6, C2:C6)`; compare it with `IRR`.'
      ]
    },
    'l13-goal-seek': {
      title: 'Goal Seek: find the input that gives a target',
      goal: 'Find the value of an input cell at which a formula gives a given result.',
      body: [
        '## Why\nYou know **which answer you want**, but not **which input** leads to it. What rate gives a payment of 900 a month? How many units must you sell for the profit to be exactly 50,000? A formula calculates forward - {{Goal Seek}} solves the reverse problem by trial.',
        '## How it works\nGoal Seek changes **one** input cell until the formula in the [[target-cell|target cell]] equals the number you need. Requirements: the target cell contains a **formula** that depends on the changing cell; the changing cell contains a **number**, not a formula. The method is iterative: the result is approximate.\n\n```sheet\n# Before, then the search: payment 1100 instead of 1037.03\nCell | Before | After\nA1 rate | 8% | [21.26%]\nA2 payment | -1037.03 | -1100.00\n```\nYou set the goal "payment -1100", and Excel tried rates on its own. At work this is how people find which price, volume or rate gives the planned figure.',
        '## Steps in Excel\n1. Prepare the model: A1 is the rate `8%`, A2 is `=PMT(A1/12, 10, 10000)`.\n2. {{Data > What-If Analysis > Goal Seek}}.\n3. {{Set cell}} - the cell with the formula (`A2`).\n4. {{To value}} - the goal (for example, `-900`).\n5. {{By changing cell}} - the input cell (`A1`).\n6. {{OK}}: Excel shows the status and puts in the value it found; {{OK}} keeps it, {{Cancel}} restores the previous one.\nOn Mac the command is in the same place: {{Data > What-If Analysis > Goal Seek}}.',
        '## When a function is enough\nFor some problems a formula gives the answer: the rate with `RATE`, the term with `NPER`. Use Goal Seek when there is no inverse function: for example, the sales volume for a target profit in a complex model. The Goal Seek result is a **constant number**: when the data changes, you have to repeat the search.',
        '## Common mistakes\n- {{Set cell}} points to a cell without a formula - the window will not accept it.\n- The changing cell contains a formula: after the search it is replaced with a number.\n- The target cannot be reached (the goal is too large) - the status says "may not have found a solution", and you need to change the setup.\n- Forgetting that the result is static and will not update when the model changes.'
      ].join('\n\n'),
      steps: [
        'Create the model: A1 `8%`, A2 `=PMT(A1/12, 10, 10000)`.',
        'Open {{Data > What-If Analysis > Goal Seek}}.',
        'Set cell `A2`, To value `-1100`, By changing cell `A1` → {{OK}}.',
        'Read the rate found and check it with the function `=RATE(10, -1100, 10000)*12`.',
        'Click {{Cancel}} or {{OK}} and compare: does the model change?'
      ]
    },
    'l13-data-table': {
      title: 'Data Table: a table of values for one and two variables',
      goal: 'Show how a formula result changes as you go through the values of one or two inputs.',
      body: [
        '## Why\nA loan payment depends on the rate and the term. Instead of dozens of manual substitutions you want a **table**: rates down the rows, terms across the columns, the payment at each intersection. That is what {{Data Table}} does - a "what if" tool for sensitivity tables.',
        '## How it works\nYou give a formula and lists of values for one or two input cells. Excel substitutes the values one by one and writes the results into the table. Inside the table there is an **array formula** `{=TABLE(row_input, column_input)}`: you cannot type it by hand, the dialog creates it.',
        '## A one-variable table (in a column)\n1. Input cells: B1 is the rate, B3 is the term (`10`); the formula in B2: `=PMT(B1/12, B3, 10000)`.\n2. Write the rate values in the column D3:D8; **to the right and above the list** (in E2) put a link to the formula `=B2`.\n3. Select D2:E8.\n4. {{Data > What-If Analysis > Data Table}}.\n5. In the {{Column input cell}} field enter `B1` → {{OK}}.\nIn E3:E8 the payment for each rate appears.',
        '## A two-variable table\nThe formula goes in the **top-left corner** (D2: `=B2`), rates go down the column (D3:D8), terms go across the row (E2:I2). Select D2:I8 and open {{Data > What-If Analysis > Data Table}}: {{Row input cell}} is `B3` (the term), {{Column input cell}} is the rate cell. At each intersection is the result for that pair of values.\n\n```sheet\n# Payment: rates down the rows, terms across the columns (amount 10000)\nRate / term | 6 | 10 | 12\n4% | 1686.17 | 1018.42 | 851.50\n6% | 1695.95 | 1027.71 | 860.66\n8% | 1705.77 | [1037.03] | 869.88\n```\nThe highlighted cell matches `=-PMT(8%/12, 10, 10000)`: to make the payments in the table positive, put a minus before `PMT` in B2. At work such a table shows how sensitive a payment or a profit is to two assumptions at once. Remember: **Row input cell** is for the values laid out **in a row**; **Column input cell** is for the values in a column.',
        '## Recalculation\nLarge tables slow down a sheet. The mode {{Formulas > Calculation Options > Automatic Except for Data Tables}} recalculates tables only on F9 (Windows) or with the recalculate command (Mac, shortcut to be checked). You cannot edit individual cells inside the table - only delete it as a whole.',
        '## Common mistakes\n- Mixing up {{Row input cell}} and {{Column input cell}} - the table is filled with "mirrored" values.\n- The input cell is on another sheet - Excel does not allow it; the inputs must be on the table\'s sheet.\n- The formula does not refer to the input cell - all the results are the same.\n- Trying to type `{=TABLE()}` by hand - it will not work.'
      ].join('\n\n'),
      steps: [
        'B1 `8%`, B3 `10`, B2 `=PMT(B1/12, B3, 10000)`.',
        'D3:D8 - rates `4%, 6%, 8%, 10%, 12%, 14%`; E2 `=B2`; select D2:E8.',
        'Open {{Data > What-If Analysis > Data Table}}, {{Column input cell}} = `B1`.',
        'Extend to two variables: in D2 `=B2` (the corner), terms in E2:I2 (for example `6, 8, 10, 12, 24`), rates in D3:D8; select D2:I8, {{Row input cell}} = `B3`, {{Column input cell}} = `B1`.',
        'Check any result by hand with `=PMT(...)` and the same inputs.'
      ]
    },
    'l13-scenarios': {
      title: 'Scenario Manager: sets of input values',
      goal: 'Save several versions of the input data and compare the results in one table.',
      body: [
        '## Why\nA budget in three versions: optimistic, base, pessimistic. Several inputs change at once (volume, price, costs). Keeping three copies of a sheet is inconvenient - {{Scenario Manager}} remembers the sets of values in one workbook.',
        '## How it works\nA **scenario** is a named set of values for several changing cells (up to 32). When you show a scenario, its values are put into the sheet; formulas recalculate as usual. Scenarios are stored in the sheet where they were created.\n\n```sheet\n# Model: profit = volume * price - costs\nScenario | Volume | Price | Costs | Profit\nBase | 1000 | 50 | 30000 | [20000]\nGrowth | 1300 | 52 | 31000 | [36600]\nDecline | 800 | 46 | 29000 | [7800]\n```\nThe sheet always has one row of inputs; {{Show}} puts in the chosen set, and {{Summary}} gathers all three results into one table. At work this is how people show management a plan in three versions.',
        '## Steps in Excel\n1. {{Data > What-If Analysis > Scenario Manager}}.\n2. {{Add}}: {{Scenario name}} ("Base"), {{Changing cells}} (`B1:B3`), enter the values.\n3. Repeat for the other scenarios.\n4. Select a scenario and click {{Show}} - the values are put into the sheet.\n5. {{Summary}}: choose {{Scenario summary}} (or {{Scenario PivotTable report}}), and in {{Result cells}} give the result cells (for example, `B5`). Excel creates a new sheet comparing the scenarios.',
        '## Limitations\nThe summary is **static**: when the model changes, it has to be rebuilt. For an analysis of two inputs {{Data Table}} is better, for finding a value for a target - Goal Seek. If there are many scenarios, it is easier to keep the variants in a table and pick them with a formula such as `XLOOKUP` / `CHOOSE`.',
        '## Common mistakes\n- The changing cells contain formulas: the scenario will overwrite them.\n- Forgetting to specify the result cells when building the {{Summary}}.\n- Expecting the summary to update by itself.\n- Showing a scenario and saving the workbook: the original values are lost - save "Base" as a separate scenario.'
      ].join('\n\n'),
      steps: [
        'Model: B1 volume `1000`, B2 price `50`, B3 costs `30000`; B5 `=B1*B2-B3`.',
        'Create the scenarios "Base" (the current values), "Growth" (`1300`, `52`, `31000`), "Decline" (`800`, `46`, `29000`).',
        'Click {{Show}} for each one and look at B5.',
        'Build a {{Summary}} with the result `B5`.',
        'Change the price on the sheet and check that the summary you built did not change.'
      ]
    },
    'l13-solver': {
      title: 'Solver: optimization with constraints',
      goal: 'Enable the Solver add-in and solve a problem: maximize a result under constraints.',
      body: [
        '## Why\nGoal Seek finds **one** input for an **exact** number. Solver can do more: change several cells at once, **maximize** or **minimize** a result, and respect [[constraint|constraints]]. A typical problem: how many units of each product to make for the largest profit if hours and materials are limited.',
        '## How it works\nThe model has three parts: the [[target-cell|target cell]] (a formula - the profit), the changing cells (numbers - the quantities), and the constraints (conditions like `≤`, `≥`, `=`, integer, binary). Solver picks the values of the changing cells so that the target becomes as large or as small as possible.',
        '## Enabling it\n**Windows:** {{File > Options > Add-ins}} → at the bottom {{Manage}}: {{Excel Add-ins}} → {{Go}} → tick {{Solver Add-in}} → {{OK}}. {{Data > Solver}} appears.\n**Mac:** {{Tools > Excel Add-ins}} → tick {{Solver Add-in}} → {{OK}}. The command appears in {{Data > Solver}} (and/or in the {{Tools}} menu).',
        '## The Solver window\n- {{Set Objective}} - the target cell.\n- {{To}}: {{Max}}, {{Min}} or {{Value Of}} (an exact value).\n- {{By Changing Variable Cells}} - the changing cells.\n- {{Subject to the Constraints}} - {{Add}} a condition: a reference, an operator, a value.\n- {{Make Unconstrained Variables Non-Negative}} - forbids negative values.\n- {{Select a Solving Method}}: {{GRG Nonlinear}} (smooth nonlinear problems), {{Simplex LP}} (linear), {{Evolutionary}} (non-smooth, with jumps).\n- {{Solve}}, then {{Keep Solver Solution}} or {{Restore Original Values}}.',
        '## An example\nTwo products: A gives 40 profit and needs 2 hours, B gives 30 and 1 hour; 100 hours in total, no more than 30 units of A. The cells (as in the sheet below): B2, B3 are the quantities of A and B (changing), C4 `=40*B2+30*B3` (the target, `Max`), D4 `=2*B2+B3` (hours, constraint `<=100`), `B2<=30`, non-negativity. Method: Simplex LP (the problem is linear). Check the answer by hand: compare the profit at the "corners" of the feasible region.\n\n```sheet\n# The model, what we change, what we got\nProduct | Quantity | Profit | Hours\nA | [0] | 0 | 0\nB | [100] | 3000 | 100\nTotal | | [=40*B2+30*B3] | [=2*B2+B3]\n```\nAn hour spent on B gives 30, on A only 20 (40 for 2 hours), so Solver gives all 100 hours to product B: profit 3000. The constraint `B2<=30` does not get in the way here; at the "corner" A=30, B=40 the profit would be only 2400. At work this is how people allocate resources: hours, budget, materials.',
        '## Common mistakes\n- The model is linear but {{GRG Nonlinear}} is chosen - the solution may be inexact; for linear models take {{Simplex LP}}.\n- Non-negativity is not on - Solver "sells" negative quantities.\n- An integer variable: add the constraint `int`.\n- The target cell does not depend on the changing cells - "nothing to optimize".\n- Solver is a local search: for hard problems the result depends on the starting values.'
      ].join('\n\n'),
      steps: [
        'Enable the add-in: Windows - {{File > Options > Add-ins}}; Mac - {{Tools > Excel Add-ins}}.',
        'Build the model: B2, B3 - `0`, C4 `=40*B2+30*B3`, D4 `=2*B2+B3`.',
        'Open {{Data > Solver}}: {{Set Objective}} = `C4`, {{Max}}, {{By Changing Variable Cells}} = `B2:B3`.',
        'Add with {{Add}}: `D4 <= 100`, `B2 <= 30`; tick non-negativity; method {{Simplex LP}}.',
        'Click {{Solve}}, write down the values, then {{Restore Original Values}} or {{Keep Solver Solution}}.'
      ]
    }
  },
  tasks: {
    'm13-t01': {
      title: 'PMT: the monthly loan payment',
      prompt: 'In `A2` is the loan amount, in `B2` the annual rate (a fraction, `0.12` = 12%), in `C2` the term **in years**. Payments are made monthly, at the end of the month. In `F2` calculate the monthly payment as a **positive** number rounded to 2 decimals. Use {{PMT}}.',
      hints: ['A loan with equal payments is an annuity; the rate and the term must be in the same units (months).', '`PMT(rate_per_period, number_of_periods, amount)`: the rate is `B2/12`, the periods are `C2*12`. The loan amount is income for you and the payment is outflow, so `PMT` returns a negative number.', '`=ROUND(-PMT(B2/___, C2*___, A2), 2)`'],
      explain: '`=ROUND(-PMT(B2/12, C2*12, A2), 2)`. Divide the annual rate by 12 and multiply the years by 12 - otherwise the units do not match. Money you receive (the loan) is positive, payments are negative; the minus before `PMT` makes the payment positive. At a rate of `0` Excel simply calculates `amount / number of periods`.'
    },
    'm13-t02': {
      title: 'IPMT: the interest in a payment',
      prompt: 'In `A2` is the loan amount, in `B2` the annual rate (a fraction), in `C2` the term **in months**, in `D2` the payment number (`1...C2`). The payment is monthly, at the end of the month. In `F2` calculate how much of payment number `D2` is **interest**, as a positive number rounded to 2 decimals. Use {{IPMT}}.',
      hints: ['A payment splits into interest and debt repayment; you need the first part for a specific payment number.', '`IPMT(rate_per_period, period_number, number_of_periods, amount)`: the result is negative, like `PMT`.', '`=ROUND(-IPMT(B2/12, ___, C2, A2), 2)`'],
      explain: '`=ROUND(-IPMT(B2/12, D2, C2, A2), 2)`. In the first payment interest is the largest (rate × the whole balance), towards the end of the term it falls, while the principal part (`PPMT`) grows; their sum always equals `PMT`. At a rate of `0` there is no interest - `0`.'
    },
    'm13-t03': {
      title: 'NPER: in how many months will it be repaid',
      prompt: 'In `A2` is the loan amount, in `B2` the annual rate (a fraction), in `C2` the monthly payment you are ready to make at the end of the month. In `F2` calculate **in how many months** the loan will be repaid, rounding the result **up** to a whole number (the last payment may be partial). Use {{NPER}}.',
      hints: ['The amount, the rate and the payment are known; the number of periods is unknown.', '`NPER(rate_per_period, payment, amount)`: enter the payment with a minus sign (outflow). Round a fractional result up with `ROUNDUP(..., 0)`.', '`=ROUNDUP(NPER(B2/12, -___, A2), 0)`'],
      explain: '`=ROUNDUP(NPER(B2/12, -C2, A2), 0)`. `NPER` returns a fractional number of periods (for example, `41.8`), but payments come only in whole numbers, so we round up. At a rate of `0` the formula reduces to `amount / payment`.'
    },
    'm13-t04': {
      title: 'RATE: the annual rate from a payment',
      prompt: 'In `A2` is the loan amount, in `B2` the number of monthly payments, in `C2` the size of the monthly payment (at the end of the month). In `F2` find the **nominal annual rate** (monthly rate × 12) as a fraction rounded to 4 decimals (`0.1234` = 12.34%). Use {{RATE}}.',
      hints: ['The amount, the term and the payment are known; you need the rate at which they agree.', '`RATE(number_of_periods, payment, amount)` returns the rate **per period**; the payment again with a minus sign. You get the annual rate by multiplying by 12.', '`=ROUND(RATE(B2, -C2, A2) * ___, 4)`'],
      explain: '`RATE` finds the rate by iterations (Newton\'s method) and returns the rate per period - the monthly one. Multiply by 12 and you get the nominal annual rate; the effective one would be higher (`EFFECT`). If Excel does not find a solution in 20 iterations, you get `#NUM!` - then the `guess` argument helps.'
    },
    'm13-t05': {
      title: 'FV: how much builds up on a deposit',
      prompt: 'You pay `A2` into a deposit **every month** for `C2` months at the annual rate `B2` (a fraction, compounded monthly). `D2` is the time of the payment: `0` - at the end of the month, `1` - at the start. In `F2` calculate the amount in the account at the end of the term (a positive number, rounded to 2 decimals). Use {{FV}}.',
      hints: ['Regular payments with interest give the future value of an annuity; the fifth argument sets the time of the payment.', '`FV(rate_per_period, number_of_periods, payment, [initial_amount], [type])`: the payment is outflow, so it takes a minus sign. There is no initial amount - `0`.', '`=ROUND(FV(B2/12, C2, -A2, 0, ___), 2)`'],
      explain: '`=ROUND(FV(B2/12, C2, -A2, 0, D2), 2)`. Payments at the start of the month (`type = 1`) earn interest one period longer, so the amount is larger. At a rate of `0` it is simply `payment × number of periods`.'
    },
    'm13-t06': {
      title: 'NPV: is the project worth its investment',
      prompt: 'In `B2` is the initial investment (**negative**, the moment "today"), in `B3:B6` the receipts for years 1-4. In `D2` is the discount rate (a fraction). In `F2` calculate the project\'s net present value (NPV), rounded to 2 decimals. Use {{NPV}}; remember that it discounts **all** the values you pass, starting from the first period.',
      hints: ['Money from different years is brought to "today"; an investment made today does not need discounting.', '`NPV(rate, receipts)` starts with period 1, so an investment at moment 0 is added **separately**, outside the function.', '`=ROUND(NPV(D2, ___) + B2, 2)`'],
      explain: '`=ROUND(NPV(D2, B3:B6) + B2, 2)`. If you pass `B2` into `NPV` too, the investment is treated as made a year later and the NPV comes out too high - this is the most common mistake. At a rate of `0` the NPV is simply the sum of all the flows.'
    },
    'm13-t07': {
      title: 'IRR: the return of a project',
      prompt: 'In `B2:B6` are the project\'s cash flows by year: the investment (negative) and the receipts. In `F2` calculate the internal rate of return - the fraction at which the project\'s NPV equals zero, rounded to 4 decimals (`0.1234` = 12.34%). Use {{IRR}}.',
      hints: ['You need the discount rate at which the project breaks even.', '`IRR(flow_range)`: the investment is the first value (with a minus sign), all the periods are in one range, including period zero.', '`=ROUND(IRR(___), 4)`'],
      explain: '`=ROUND(IRR(B2:B6), 4)`. Unlike `NPV`, `IRR` takes the **whole** flow, including the investment at moment 0. It needs at least one sign change (a minus and a plus), otherwise you get `#NUM!`.'
    },
    'm13-t08': {
      title: 'XNPV: flows by dates',
      prompt: 'In `A2:A5` are the payment dates, in `B2:B5` the amounts (the first is the investment, negative). In `D2` is the annual discount rate (a fraction). In `F2` calculate the NPV using the **exact dates**, rounded to 2 decimals. Use {{XNPV}}.',
      hints: ['The payments are uneven in time, so a period number is not enough - you need dates.', '`XNPV(rate, flows, dates)`: the first date is the moment "today"; unlike `NPV`, the investment is part of the flows range.', '`=ROUND(XNPV(D2, B2:B5, ___), 2)`'],
      explain: '`XNPV` discounts each flow by the formula `CF / (1 + r)^((date - first_date)/365)`. The first value is not discounted (the date difference is `0`), so the investment is included in the range. The list of dates must start with the earliest one, otherwise `#NUM!`.'
    },
    'm13-t09': {
      title: 'Goal Seek: the rate for a payment of 5500',
      prompt: 'In a new workbook: `B1` = `250000` (the loan), `B2` = `0.1` (the annual rate), `B3` = `60` (months), and in `B4` the formula `=-PMT(B2/12, B3, B1)`. Use {{Data > What-If Analysis > Goal Seek}} to find the rate: {{Set cell}} `B4`, {{To value}} `5500`, {{By changing cell}} `B2`. What **annual rate in percent** did you get? Round to 2 decimals (for example, `13.45`).',
      hints: ['The payment depends on the rate; you need to find the rate for a given payment.', 'In Goal Seek, "Set cell" and "By changing cell" are cell addresses, and "To value" is a number. The changing cell (`B2`) must contain a number, not a formula.', 'A check without Goal Seek: `=RATE(60, -5500, 250000) * 12`.'],
      explain: 'Goal Seek tries values of `B2` until `B4` becomes `5500`. For this problem there is also an exact formula - `RATE(60, -5500, 250000)*12` - so you can check the result. Goal Seek stops at a precision of `0.001`, so the last digits may differ slightly.'
    },
    'm13-t10': {
      title: 'Goal Seek: which loan can we afford',
      prompt: 'In a new workbook: `B1` = `100000` (the loan), `B2` = `0.12` (the annual rate), `B3` = `36` (months), and in `B4` the formula `=-PMT(B2/12, B3, B1)`. Use {{Goal Seek}} to find what the loan amount in `B1` must be for the monthly payment in `B4` to equal `20000`. The answer is the amount rounded to a whole number.',
      hints: ['Here the loan amount changes, while the rate and the term stay the same.', '{{Set cell}} - `B4`, {{To value}} - `20000`, {{By changing cell}} - `B1`.', 'A check: `=PV(0.12/12, 36, -20000)`.'],
      explain: 'Goal Seek tries values of `B1` until `B4` becomes `20000`. The reverse problem can also be solved with `PV` - how large a loan such a stream of payments "covers". Goal Seek is useful where there is no inverse formula.'
    },
    'm13-t11': {
      title: 'Data Table: the payment at an intersection',
      prompt: 'In a new workbook: `B1` = `300000` (the loan), `B2` = `0.1` (the annual rate), `B3` = `36` (months), `B4` = `=-PMT(B2/12, B3, B1)`. Build a two-variable {{Data Table}}: in `D1` the formula `=B4`, the rates `0.06`, `0.09`, `0.12` in `E1:G1`, the terms `36`, `48`, `60` in `D2:D4`. Select `D1:G4`, {{Data > What-If Analysis > Data Table}}: {{Row input cell}} - `B2`, {{Column input cell}} - `B3`. What is the payment for a rate of **9%** and a term of **48** months? Round to 2 decimals.',
      hints: ['The rates go along the row, the terms down the column: Excel substitutes them into the input cells and recalculates `D1`.', 'Row input cell is the cell that receives the values from the **row** (rates, `B2`); Column input cell receives them from the **column** (terms, `B3`).', 'A check: `=-PMT(0.09/12, 48, 300000)`.'],
      explain: 'Data Table is "what if" for a grid of values: each cell inside is `D1` recalculated with the substituted rate and term. Inside the cells there is an array formula `{=TABLE(B2,B3)}`, which you cannot type by hand. The value at the intersection of `9%` and `48` matches the direct `PMT` calculation.'
    },
    'm13-t12': {
      title: 'Scenario Manager: the NPV of the pessimistic scenario',
      prompt: 'In a new workbook: `B1` = `120000` (the investment), `B2` = `0.1` (the discount rate), `B3` = `45000` (the yearly receipt, 4 years), `B4` = `=NPV(B2, B3, B3, B3, B3) - B1`. In {{Data > What-If Analysis > Scenario Manager}} create the scenarios: `Base` (as it is now) and `Pessimistic`: {{Changing cells}} `B2,B3` with the values `0.14` and `36000`. Build a {{Scenario summary}} with {{Result cells}} `B4`. What is the NPV of the `Pessimistic` scenario? Round to a whole number.',
      hints: ['A scenario is a named set of values for several cells at once.', 'List the changing cells separated by commas: `B2,B3`; in the Summary, give `B4` in "Result cells".', 'A check: `=NPV(0.14, 36000, 36000, 36000, 36000) - 120000`.'],
      explain: 'Scenario Manager stores the sets of inputs and the Summary shows the result of each scenario side by side - easier than rewriting cells by hand. At a rate of `14%` and receipts of `36000` the NPV is negative: the project does not pay off.'
    },
    'm13-t13': {
      title: 'Solver: maximum profit',
      prompt: 'Products A and B are made. Profit: `40` per unit of A, `30` per unit of B. Machine: `2` hours for A, `1` hour for B, `100` hours in total. Assembly: `1` hour per unit, `80` hours in total. In a new workbook: `B1` (A) and `B2` (B) are the quantities (start with `0`), `B3` = `=40*B1+30*B2` (profit), `B4` = `=2*B1+B2` (machine), `B5` = `=B1+B2` (assembly). Enable the {{Solver Add-in}} and in {{Data > Solver}}: {{Set Objective}} `B3` - {{Max}}, {{By Changing Variable Cells}} `B1:B2`, {{Subject to the Constraints}}: `B4 <= 100`, `B5 <= 80`; tick {{Make Unconstrained Variables Non-Negative}}, method {{Simplex LP}}. What is the maximum profit? The answer is a whole number.',
      hints: ['The optimum of a linear problem lies at a corner of the region bounded by the constraints.', 'Constraints: `B4<=100`, `B5<=80`, the variables are non-negative. When both constraints are "tight", you get a system of two equations.', 'The system: `2A + B = 100`, `A + B = 80` → `A = 100 - 80`, `B = 80 - A`.'],
      explain: 'The optimum is at the point where both constraints are tight: `A = 20`, `B = 60`, profit `40·20 + 30·60 = 2600`. The other vertices are worse: `(0; 80)` gives `2400`, `(50; 0)` gives `2000`. Simplex LP fits because the target and the constraints are linear.'
    },
    'm13-t14': {
      title: 'The sign of the PMT result',
      prompt: 'You take a loan of `100000` and enter `=PMT(1%, 12, 100000)`. What does the function return?',
      options: [
        'A negative number - the payment you give away',
        'A positive number - the loan payment',
        '`#NUM!` - the amount cannot be positive',
        '`0` - there is no payment at this rate'
      ],
      hints: ['In Excel financial functions, money you receive and money you pay out have different signs.', 'The loan amount `100000` is income (positive), so the payment is outflow.', 'To get a positive payment, put a minus before the function: `=-PMT(...)`.'],
      explain: 'The sign rule: income is "plus", outflow is "minus". The loan is positive, so `PMT` returns the payment as a negative: about `-8884.88`. Many people put the minus either before `PMT` or before the amount.'
    },
    'm13-t15': {
      title: 'NPV, IRR and discounting: what is true',
      prompt: 'Select **all** the true statements.',
      options: [
        '`NPV` discounts the first value as a receipt one period away',
        'An investment "today" is added to the `NPV` result separately',
        'At a discount rate of `0` the NPV equals the sum of the flows',
        '`IRR` is the rate at which the project\'s NPV equals zero',
        '`IRR` also works when all the flows are positive'
      ],
      hints: ['Recall which period `NPV` starts counting from.', 'If the rate is `0`, dividing by `(1+r)^t` means dividing by 1.', '`IRR` needs a sign change: without an investment there is nothing to "break even" on.'],
      explain: '`NPV` always counts from the first period, so an investment at period zero is added separately. At `r = 0` there is no discounting - NPV = the sum. `IRR` is the rate that zeroes the NPV; if all the flows have one sign, there is no such rate and you get `#NUM!`.'
    },
    'm13-t16': {
      title: 'NPV: present value on paper',
      prompt: 'What does the formula below return? Enter a number.',
      hints: ['The first value arrives after 1 period, the second after 2.', 'Each value is divided by `(1 + 10%)` raised to the period number.', '`110/1.1 = 100`, `121/1.21 = 100`.'],
      explain: '`NPV` discounts `110` by one period (`110/1.1 = 100`) and `121` by two (`121/1.21 = 100`). The sum is `200`. That is the meaning of "present value": two future payments are worth `200` today.'
    }
  }
});
