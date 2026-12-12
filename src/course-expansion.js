const question = (prompt,choices,answer,explanation) => ({prompt,choices,answer,explanation})
const topic = (title,course,minutes,prerequisites,sections,worked,check,practice) => ({
  title,course,minutes,prerequisites,sections,worked,check,practice
})

export const expandedTopics = {
  excelcontrols:topic('Reconcile a spreadsheet before sharing','spreadsheet',18,['lookup','quality'],[
    ['Build independent controls','Write down the period and source totals before cleaning. Check row count, amount total, and unique order IDs after importing. A count can match while amounts differ, so use several controls.'],
    ['Explain any difference','Group the source and export by a stable key such as region and date. Compare the totals and inspect the groups that disagree. Record confirmed corrections in a separate log.']
  ],'The source shows North ₹520 and South ₹250, but the workbook shows North ₹490 and South ₹250. Check North’s filters and IDs first. In the lab data, order 109 accounts for the ₹30 difference.',
  [
    question('Which combination makes a useful import control?',['Row count and amount total','Font size and zoom','Worksheet name only'],0),
    question('Source North revenue is 520 and the workbook shows 490. What is the gap?',['20','30','40'],1),
    question('Which change should be documented in a reconciliation log?',['A confirmed duplicate deletion that changes a total','Changing the workbook zoom','Moving the window'],0)
  ],[
    question('Two exports have equal row counts. What still might differ?',['Their amounts','The number of rows','Neither file can differ'],0,'An equal count does not establish equal values or keys.'),
    question('Site A matches and Site B is off by 150. Where should you begin tracing?',['Site A’s chart','Site B’s source rows and filters','The workbook theme'],1,'Investigate the slice that contributes the gap.'),
    question('The total matches but two order IDs differ. What should you do?',['Ignore it','Check which rows are missing or duplicated','Approve the file because the total matches'],1,'Offsetting errors can hide behind a matching total.')
  ]),
  funnels:topic('Measure where a funnel loses users','analysis',20,['interpretation'],[
    ['Define an ordered funnel','Choose an entity, event order, and time window. To measure checkout conversion, follow the same users from the product page to checkout and payment. Count unique users at each stage.'],
    ['Compare step and overall rates','Use the prior step as the denominator for a step conversion rate. Use all entrants as the denominator for the overall rate. Compare both rates to see where a change can have the biggest impact.']
  ],'Out of 200 product visitors, 80 start checkout and 50 pay. Product-to-checkout is 40%, checkout-to-payment is 62.5%, and overall conversion is 25%.',
  [
    question('Which denominator measures checkout-to-payment conversion?',['All product visitors','Users who started checkout','Only users who paid'],1),
    question('What is the step rate for 60 of 100 users?',['40%','60%','100%'],1),
    question('A user visits the product page twice. In a unique-user funnel, how often should they count as an entrant?',['Once','Twice','Never'],0)
  ],[
    question('Of 120 entrants, 30 pay. What is the overall conversion rate?',['25%','30%','40%'],0,'Divide payments by entrants.'),
    question('120 visit, 90 start, and 45 pay. How many are lost between starting checkout and paying?',['30','45','75'],1,'Subtract payments from checkout starts.'),
    question('Payments are counted within seven days of entry. What should you do with users who joined yesterday?',['Wait until their window is complete before comparing final conversion','Treat them as confirmed losses','Drop time windows entirely'],0,'Incomplete observation reduces the opportunity to convert.')
  ]),
  experiments:topic('Design a fair comparison','analysis',23,['statistics','funnels'],[
    ['Set up the comparison','Define the decision, eligible population, outcome, and measurement window before starting. Randomly assign eligible users to treatment and a holdout when you can. This helps make groups comparable.'],
    ['Read results and uncertainty','Compare counts and rates, then check the size of the sample and possible instrumentation failures. Report practical impact along with uncertainty, and avoid changing the success metric after seeing the result.']
  ],'In a pilot, 42 of 300 treatment users convert versus 36 of 300 holdout users, a difference of two percentage points. Report both counts and treat the pilot as uncertain until you assess sampling variability.',
  [
    question('What does the holdout group receive in a simple randomized test?',['The current experience','Both variants at once','Only the final results'],0),
    question('42/300 versus 36/300 is what absolute lift?',['2 percentage points','6 percentage points','12 percentage points'],0),
    question('When should you choose the primary metric?',['After reading the results','Before the experiment','Only after users complain'],1)
  ],[
    question('Which event should a checkout experiment measure if the decision is about completed sales?',['Payment completion','Opening a tab','Viewing a tooltip'],0,'Choose an outcome tied to the business decision.'),
    question('Variant converts at 18% and control at 15%. What is the absolute lift?',['20 points','3 points','15 points'],1,'The difference is three percentage points.'),
    question('Both variants were randomized, but one group’s tracking was offline for a day. What should you do?',['Investigate missing outcome data before interpreting the difference','Declare the other group a winner','Use the displayed percentages only'],0,'Measurement failure can invalidate an otherwise good comparison.')
  ]),
  sqlconditional:topic('Summarize outcomes with conditional aggregation','database',22,['sql'],[
    ['Count multiple outcomes at one grain','Use SUM(CASE WHEN condition THEN 1 ELSE 0 END) to count qualifying rows while keeping all rows available. Group by the grain the report requires, such as customer or region.'],
    ['Protect denominators','For a rate, divide the qualified count by the eligible count. Use NULLIF to avoid dividing by zero where zero is possible. In SQLite, multiply the numerator by 1.0 before division to keep decimals.']
  ],'In the lab dataset, six of nine orders are completed. SELECT 1.0 * SUM(CASE WHEN status = \'completed\' THEN 1 ELSE 0 END) / COUNT(*) FROM orders returns about 0.667.',
  [
    question('What does SUM(CASE WHEN completed THEN 1 ELSE 0 END) count?',['Rows where completed is true','Every amount','Only groups with duplicates'],0),
    question('How can you guard against a zero divisor?',['Use NULLIF(denominator, 0)','Add ORDER BY','Group by status again'],0),
    question('What change produces a fractional result when SQLite divides integers?',['Multiply the numerator by 1.0','Use DISTINCT','Change the alias'],0)
  ],[
    question('A CASE expression returns 1, 0, 1, 1. What is its sum?',['3','1','4'],0,'Each 1 is a qualifying row.'),
    question('Why might filtering to completed rows before computing completed / all orders give the wrong rate?',['The denominator no longer includes all orders','The order date changes','COUNT stops working'],0,'Calculate the numerator conditionally while retaining all eligible rows.'),
    question('A canceled order is excluded from both numerator and denominator. Which rows should stay in the input?',['Only completed orders','All eligible non-canceled orders','Only canceled orders'],1,'Match the input scope to the eligibility definition.')
  ]),
  processhandoff:topic('Map handoffs and exception paths','business',17,['requirements'],[
    ['Draw the current flow','Start with the trigger, actors, steps, decision points, and outcome. Use one row or lane per actor so handoffs are visible. Validate your map with someone who performs the work.'],
    ['Document exceptions','Ask what happens when required data is missing, a request is declined, or an owner is absent. For each exception, capture who is notified, who can resolve it, and the expected response time.']
  ],'In a purchase flow, the requester submits the form, finance approves it, and procurement places the order. A missing cost center goes back to the requester with a reason and remains visible to finance.',
  [
    question('What do swimlanes represent in a process map?',['Actors or teams','Font styles','Only error codes'],0),
    question('Who can confirm whether a handoff really works as documented?',['People who perform or receive it','An unrelated vendor','Nobody once a map is drawn'],0),
    question('What belongs in an exception path?',['The trigger and owner for resolving it','A replacement font','A deleted step'],0)
  ],[
    question('Orders wait while no approver is assigned. What should the map make visible?',['The approval queue and fallback owner','The default browser','The dimensions of the diagram'],0,'Queues and ownership make delay actionable.'),
    question('How should the flow show valid and invalid submissions?',['With a decision and distinct paths','As one action with no branches','Only list the invalid ones'],0,'A decision identifies both paths and what triggers each.'),
    question('The operations lead and requester disagree on a handoff. What should you do?',['Walk through a recent case with both sides','Pick the cleanest diagram','Discard the map'],0,'A recent trace exposes the actual path and evidence.')
  ]),
  prioritization:topic('Prioritize requirements with evidence','business',19,['requirements','cases'],[
    ['Set the criteria','Agree on criteria such as business value, effort, risk, and time sensitivity. Document their meaning before scoring proposed work. A legal or operational dependency can override an otherwise low score.'],
    ['Make the trade-off visible','Compare options using consistent evidence and assumptions. Capture who decides and why. Keep deferred items in a backlog with the conditions that would make them worth revisiting.']
  ],'Fixing a duplicate payment report saves finance two hours weekly and takes two days. Adding a new theme takes one day with little operational effect. Show both estimates and resolve any dependency before selecting work.',
  [
    question('When should scoring criteria be agreed?',['Before comparing options','After choosing a winner','Only at the end of delivery'],0),
    question('Why document a deferred feature?',['To preserve its reasoning and revisit conditions','To delete all evidence','To hide it from the team'],0),
    question('What can override a low score?',['A critical operational dependency','A shorter title','A new logo'],0)
  ],[
    question('Which comparison is fair?',['Score each option using the same definitions','Use a different meaning of value for each option','Let the first request always win'],0,'Shared criteria make trade-offs comparable.'),
    question('One estimate is based on a guess and the other on observed cases. What should the shortlist show?',['The differing uncertainty','Only the highest number','Only the lowest number'],0,'Decision makers should see confidence and assumptions.'),
    question('A low-scoring task is required before the top project can start. What should you do?',['Sequence the dependency explicitly','Drop it from the plan','Ignore dependencies in delivery'],0,'Priority and sequence are related but different decisions.')
  ]),
  acceptance:topic('Test requirement boundaries','business',18,['requirements','processhandoff'],[
    ['Describe observable behavior','Write the starting state, the event, and the observable result. Include enough detail for another person to reproduce the test without guessing which data to use.'],
    ['Test success and failure','Cover the happy path, boundary values, and invalid input. Check that failures preserve data appropriately and communicate how to recover. Link each case to the requirement it verifies.']
  ],'For a rule that flags open orders after the promised date, test a date in the past, today, and tomorrow. A previously closed order should remain unflagged regardless of the date.',
  [
    question('What makes an acceptance test reproducible?',['A specified state, event, and expected outcome','A short title only','A preference for a certain tool'],0),
    question('An open order is flagged only after its promised date. Should one due today be flagged?',['Yes','No','Always, if the name is blank'],1),
    question('Which extra case checks the open-status condition?',['A closed order with a past date','An open order with a past date only','A renamed spreadsheet'],0)
  ],[
    question('An input accepts quantities from 1 to 99. Which input is just outside the upper boundary?',['98','99','100'],2,'100 is immediately beyond the permitted range.'),
    question('A save fails because a required field is empty. What should the test verify?',['A clear error and preservation of other entered data','Only the page background','An unconditional success message'],0,'Recovery needs both useful feedback and preserved work.'),
    question('A business rule and a screenshot disagree. What is the best next step?',['Resolve the expected behavior with the owner before baselining the test','Copy the screenshot into every test','Use whichever is easier to implement'],0,'Clarify the intended rule before locking tests to it.')
  ]),
  pythonfilter:topic('Filter and convert CSV records in Python','programming',20,['python'],[
    ['Treat CSV fields as text','DictReader yields strings. Strip whitespace where the source allows it, normalize statuses, and convert numeric amounts before computing totals. Decide how missing values should be handled.'],
    ['Keep the filter and conversion clear','Apply the business rule before summing. A generator expression works for a simple filter; a loop is clearer if invalid records must be counted or logged. Test a zero and a canceled order.']
  ],'For completed orders only, use sum(int(row["Amount"]) for row in rows if row["Status"] == "completed"). On the lab export, the result is 770.',
  [
    question('What type does DictReader produce for a field containing 120?',['int','str','float'],1),
    question('Which conversion reads an integer amount from text?',['int(value)','len(value)','value.strip() alone'],0),
    question('What should a completed-revenue filter do with canceled orders?',['Exclude them','Include them if amount is positive','Rename them completed'],0)
  ],[
    question('What does int("0") return?',['None','0','"0"'],1,'Conversion produces a numeric zero.'),
    question('How would you safely compare a status field containing incidental spaces?',['Compare status.strip() with the expected value','Compare len(status) with the amount','Convert status to an integer'],0,'Strip the whitespace before matching.'),
    question('A completed row contains a blank amount. What is a sensible data-quality response?',['Track the rejected row and confirm its amount','Silently treat it as zero','Count it twice'],0,'A blank is an unknown, not necessarily zero.')
  ]),
  pythongroup:topic('Group and summarize rows in Python','programming',22,['pythonfilter'],[
    ['Choose a grouping key','Use a dictionary keyed by a cleaned field such as region. defaultdict(int) initializes unseen keys to zero. Add each eligible amount to the corresponding group.'],
    ['Verify the output','Compare the sum of all groups with an independent total. Sort the group keys for reproducible output. Report whether empty or missing group keys were excluded or handled separately.']
  ],'North contributes 120, 150, 220 and 30 from completed orders. South contributes 80 and 170. Totals of 520 and 250 reconcile to 770.',
  [
    question('Which collection maps regions to their running totals?',['A dictionary','A single string','A boolean'],0),
    question('How can you add amount to the current region total with defaultdict(int)?',['totals[region] += amount','totals = amount','totals.append(region)'],0),
    question('Which check confirms that all grouped amounts were counted once?',['Compare summed group totals with an independent total','Sort the dictionary twice','Check the variable name'],0)
  ],[
    question('If a region total is 50 and a new eligible amount is 12, what should the dictionary hold?',['12','50','62'],2,'An accumulator adds the new amount to the previous total.'),
    question('Groups total 300 and 150 while eligible input totals 480. What should you check?',['Missing region keys or inconsistent filtering','The editor font','Whether the dictionary uses alphabetical keys'],0,'Investigate where the ungrouped 30 went.'),
    question('Why sort the printed keys for a report?',['To produce a reproducible output order','To remove duplicates from the input','To convert amounts to integers'],0,'Reproducible output is easier to compare and test.')
  ]),
  pythonrank:topic('Rank results and handle ties','programming',24,['pythongroup'],[
    ['Sort by multiple criteria','Build the customer totals before ranking. In Python, sorted accepts a key function. Use a tuple such as (-amount, customer_id) to sort highest amounts first and then lowest ID first.'],
    ['Check boundary cases','Test ties, the smallest nonempty dataset, and an empty input. If no eligible records exist, emit an explicit message instead of calling min on an empty collection.']
  ],'Customers 1 and 8 each spent 370. Comparing (-370, 1) with (-370, 8) places customer 1 first. A stable tie rule makes the ranking predictable.',
  [
    question('What does a negative amount in an ascending sort key do?',['Puts larger original amounts first','Turns the underlying revenue negative','Eliminates ties'],0),
    question('What should be the second key when ties go to the lower ID?',['Customer ID','A second copy of the amount','The word completed'],0),
    question('What should a report emit when there are no eligible orders?',['An explicit no-results message','A made-up top customer','A guaranteed positive total'],0)
  ],[
    question('Which customer comes first when 7 has 400 and 3 has 370?',['3','7','Neither'],1,'Revenue is the primary key. The ID only breaks ties.'),
    question('Which tuple sort key ranks descending by score and ascending by name?',['(score, name)','(-score, name)','(name, score)'],1,'Negating the first key reverses the numeric priority.'),
    question('The top-three output is reviewed monthly. What tie behavior is most reproducible?',['A documented secondary key','Whichever row happened to arrive first','Randomly selecting an ID each run'],0,'A reliable secondary key gives a predictable outcome.')
  ]),
  pythonvalidate:topic('Validate a Python report before publishing','programming',21,['pythonrank'],[
    ['Test realistic input','Use small fixtures with ordinary records, missing fields, and invalid amounts. Specify expected counts and results before running the script. Add a fixture whenever you fix a data-quality bug.'],
    ['Separate accepted and rejected records','Catch conversion failures where you can add row context. Keep rejection reasons, input count, accepted count, and totals. Stop publication when controls fail rather than silently falling back.']
  ],'If ten input rows include two invalid amounts, confirm eight accepted and two rejected rows. Calculate the expected total from the eight known records and assert the output matches it.',
  [
    question('What is a fixture in a report test?',['A small known input and expected result','A browser extension','A temporary password'],0),
    question('Ten inputs contain two invalid amounts. How many valid records remain?',['2','8','10'],1),
    question('What should a rejection record contain?',['The row identifier and why it was rejected','Only the Python version','No trace of the row'],0)
  ],[
    question('What should a test of an empty CSV export verify?',['The reported outcome follows the documented no-data behavior','The amount always equals 1','The code sorts customer IDs'],0,'Empty inputs should have a clear, predictable result.'),
    question('A source contains a negative refund. How should a test treat it?',['Use the business rule and include a known expected refund outcome','Always discard negatives','Assume a negative is always a typo'],0,'Validate behavior against the report definition, including edge cases.'),
    question('A reconciliation test fails after a new source version. What should the script do if its numbers drive a report?',['Preserve the last verified report and raise the issue','Publish anyway','Replace the failed assertion with True'],0,'A failed control should stop unverified output from being published.')
  ])
}
