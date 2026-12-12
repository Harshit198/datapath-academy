import {expandedTopics} from './course-expansion.js'
import {levels} from './catalog.js'

export const difficultyLabels = ['Foundation','Applied','Challenge']
const q = (prompt, choices, answer, explanation) => ({prompt,choices,answer,explanation})

export const practiceBank = {
  excel:[
    q('Cells C2:C5 hold 12, 0, 8 and 5. What does SUM(C2:C5) return?',['4','25','5'],1,'SUM adds all four values, including zero.'),
    q('Region is in A and Amount is in C. Which formula adds only East amounts?',['=SUMIF(A2:A10,"East",C2:C10)','=SUM(C2:C10)','=COUNTIF(A2:A10,"East")'],0,'SUMIF tests region and adds the matching amounts.'),
    q('Copying a formula down must always use the tax rate in F2. Which reference should it use?',['F2','F$3','$F$2'],2,'Lock both the row and column to reuse the same rate.')
  ],
  lookup:[
    q('Your product key is in D2. Which lookup is appropriate for an exact match?',['XLOOKUP with exact matching','SUMIF for the whole workbook','COUNT on the product names'],0,'An exact key lookup avoids attaching a similar but different ID.'),
    q('An ID appears twice in the lookup table. What should you check before trusting the result?',['Whether both IDs map to the same correct product','Whether the two rows use the same font','Whether the sheet is frozen'],0,'Duplicate keys can hide conflicting lookup values.'),
    q('You need a daily pivot and an alert for invalid product IDs. Which setup fits?',['A pivot with dates grouped, plus a check for lookup failures','A pivot that removes invalid rows silently','One new sheet per product'],0,'Keep invalid keys visible and reconcile before reporting.')
  ],
  quality:[
    q('A customer ID is blank. What should you do first?',['Enter a random ID','Flag it for investigation','Treat it as customer zero'],1,'Blank values should be investigated before imputing data.'),
    q('There are 90 distinct order IDs in 100 order-line rows. Does that prove 10 duplicate lines?',['Yes','No, inspect the order and line-number pair','Yes, unless the file is CSV'],1,'Multiple legitimate lines can share an order ID.'),
    q('A cleanup changes 500 rows to 492. Which audit gives the most useful evidence?',['Record the exact eight removals and compare control totals','Record the new filename only','Compare font sizes'],0,'An audit should reconcile what changed and why.')
  ],
  reporting:[
    q('A dashboard says “On time 92%.” What context makes the number interpretable?',['The report font','Its eligible count and date range','The analyst’s name only'],1,'A denominator and time window define the scope.'),
    q('One site is 8/10 on time and another is 72/90. What is the combined rate?',['80%','90%','Approximately 81%'],0,'The total is 80 on time out of 100 eligible deliveries.'),
    q('A warehouse improves its on-time percentage, but overall performance falls. What might explain it?',['A shift in volume toward other lower-performing sites','Percentages always rise together','The overall metric ignores all warehouses'],0,'Overall performance depends on both segment rates and their weights.')
  ],
  automation:[
    q('Why keep the published report separate from the input folder?',['To prevent the output from being imported as a source','To make dates sort differently','To make the file smaller'],0,'A dedicated input folder avoids accidental feedback into the refresh.'),
    q('A new extract has an extra optional column. What should the import verify?',['That required columns still exist and parse','That the filename is shorter','That all numbers have increased'],0,'A stable input contract checks required fields and types.'),
    q('Yesterday’s file is absent but today’s refresh says “success.” What control detects it?',['A check for all expected dates','The average of each numeric column','A filename length check'],0,'A successful pipeline run can still be incomplete.')
  ],
  sql:[
    q('Which clause orders rows from largest amount to smallest?',['ORDER BY amount DESC','GROUP BY amount','WHERE amount DESC'],0,'ORDER BY controls output order; DESC puts the largest value first.'),
    q('You want the count of completed orders for each customer. Where should the status condition go?',['HAVING COUNT(*)','WHERE status = \'completed\' before grouping','After ORDER BY'],1,'Filter rows by status before grouping and counting.'),
    q('Amounts 20, 40, and 100 belong to one group. You use WHERE amount > 20 and then SUM. What is the total?',['160','100','140'],2,'WHERE drops 20, so the aggregate adds 40 and 100.')
  ],
  sqljoins:[
    q('Which join returns only rows with a match on both sides?',['LEFT JOIN','INNER JOIN','FULL OUTER JOIN'],1,'INNER JOIN excludes rows without matches.'),
    q('Order 10 matches three shipment rows. How many joined rows represent order 10?',['One','Two','Three'],2,'The join emits one row per matching pair.'),
    q('To keep customers without completed orders, where should status = completed go in a LEFT JOIN?',['In ON, as part of the match condition','In WHERE after the join','In ORDER BY'],0,'The ON condition keeps unmatched left rows in the output.')
  ],
  sqlcte:[
    q('Which keyword introduces a CTE?',['WITH','VALUES','INSERT'],0,'WITH defines a named result used by the statement.'),
    q('A CTE produces one row per region. Where is WHERE region = \'East\' valid?',['In an outer SELECT reading the CTE','Only in a different connection','Inside the CTE name'],0,'The outer SELECT can filter columns exposed by the CTE.'),
    q('A two-stage query has the wrong total. How should you debug the first CTE?',['Select its rows and check grain before debugging stage two','Add DISTINCT to the final query without checking','Rename every column'],0,'Validate intermediate facts before inspecting the final aggregation.')
  ],
  sqlwindow:[
    q('What happens to row count when a window sum is added to SELECT?',['Rows are collapsed','Rows are retained','Rows are doubled'],1,'Window calculations retain input rows.'),
    q('Rows in each account are ranked independently. What belongs in PARTITION BY?',['Amount','Date','Account ID'],2,'Partition on the entity for which the rank resets.'),
    q('Two purchases have the same timestamp. How can the latest-order query make its choice reproducible?',['Add a unique order ID as a tie-breaker','Use ORDER BY timestamp alone','Drop the partition'],0,'A unique tie-breaker gives a stable ordering.')
  ],
  statistics:[
    q('What is the median of 3, 4 and 25?',['4','10.67','25'],0,'The median is the middle ordered observation.'),
    q('Two groups both convert at 60%, from 3/5 and 600/1,000. Which result is more sensitive to one new conversion?',['600/1,000','3/5','Both equally'],1,'One outcome changes a small sample by a much larger share.'),
    q('Which comparison gives stronger evidence of an email’s effect?',['One month before and after','Randomly assign eligible users to email and holdout','Compare email readers to all other users'],1,'Random assignment reduces selection bias.')
  ],
  interpretation:[
    q('A cancellation rate moves from 8% to 10%. What is the absolute change?',['2 percentage points','2% relative','10 percentage points'],0,'Subtract rates to obtain the percentage-point change.'),
    q('A metric drops from 50 to 40. What is the relative decrease?',['10%','20%','25%'],1,'The decrease is 10 divided by the starting value of 50.'),
    q('Which update gives the clearest evidence?',['“Returns rose.”','“Returns rose from 20/500 to 30/500 this week; investigate by product.”','“The warehouse caused returns to rise.”'],1,'A useful update gives scope, counts and an evidence-based next step.')
  ],
  query:[
    q('Which step turns a text date field into usable dates?',['Set the data type with the right locale','Rename the file','Delete the header'],0,'Date conversion needs the source format and locale.'),
    q('You merge orders with products and the output gains rows. What should you inspect?',['Whether product keys are unique','Whether the workbook is saved','Whether the order IDs are blue'],0,'A non-unique lookup may match an order more than once.'),
    q('Appended months have Amount and Revenue columns that mean the same thing. How do you avoid splitting one measure?',['Standardize the headers before appending','Sum the first column only','Hide the new column'],0,'Align the schema before stacking monthly data.')
  ],
  modeling:[
    q('Where should product category live in a star schema?',['The Product dimension','The Sales fact only','The Date table'],0,'A product category describes a product dimension member.'),
    q('The Sales total changes unexpectedly when you select a product. Which model condition should you verify?',['Product keys are unique and the filter reaches Sales','All dates have uppercase text','Sales has one row per region'],0,'A relationship needs a unique dimension key and a valid filter path.'),
    q('You have multiple transactions per customer per day. What should the fact grain state?',['One row per transaction','One row per customer regardless of transactions','One row per date'],0,'The grain must reflect what one stored row actually represents.')
  ],
  dax:[
    q('What does SUM(Sales[Amount]) aggregate when West is selected?',['Only the rows in the active filter context','All rows regardless of filters','Only the first Sales row'],0,'The current filter context scopes measure evaluation.'),
    q('You need product share within the selected month. What should the denominator remove?',['The Date filter','The Product filter only','Every filter in the report'],1,'Clear Product while retaining the current month.'),
    q('A share shows blank when total revenue is zero. Why can that be appropriate?',['A 0/0 share has no defined percentage','Blank always means insufficient permissions','The measured amount must be hidden'],0,'A blank avoids presenting an undefined share as a meaningful number.')
  ],
  visual:[
    q('What chart makes it easy to compare five categories?',['A labelled bar chart','A pie chart with no labels','A line chart ordered alphabetically'],0,'Bars show comparable category values clearly.'),
    q('Your status chart uses only red and green. What should you add?',['Text or symbols distinguishing the statuses','More shades of green','A smaller legend'],0,'Status must be distinguishable without relying on color.'),
    q('Sales at four sites range from 100 to 107. How can you show small differences without exaggerating bar lengths?',['Choose a clearly labelled dot plot','Start bars at 99 without marking the axis','Hide the units'],0,'A labelled dot plot can show the range without implying false length ratios.')
  ],
  service:[
    q('Where do you configure scheduled refresh for a published report?',['Power BI Service','The slide deck','Excel conditional formatting'],0,'Service manages refresh for a published model.'),
    q('Which test shows that the published audience sees only its own region?',['Open as the report Admin','Test with a Viewer assigned to the correct role','Check only the title of the model'],1,'A Viewer test validates the intended permissions and role membership.'),
    q('A user in the East role can see all regions. What should you check first?',['Whether their workspace role bypasses RLS','Whether the report has a date column','Whether the slicer text is bold'],0,'Workspace roles with edit access can bypass RLS.')
  ],
  requirements:[
    q('Who can explain the steps of an intake process most reliably?',['Someone who performs the work','A random user from another department','The report’s font designer'],0,'Talk to people who actually carry out the workflow.'),
    q('Which acceptance criterion is testable?',['Improve accuracy','Show the order as Late when an open order is past its promised date','Make reporting helpful'],1,'It defines an observable behavior and its trigger.'),
    q('Two stakeholders want conflicting status definitions. What should you do?',['Document both, confirm impacts and get a decision from the owner','Implement both without telling anyone','Pick the shorter definition'],0,'A documented decision aligns expectations and downstream reports.')
  ],
  cases:[
    q('What does a process map help identify?',['Handoffs and decision points','A dataset password','The colors required for the project'],0,'A process map exposes how work moves and where it can stall.'),
    q('A step takes six extra minutes on 30 orders. What is the total extra time?',['36 minutes','180 minutes','30 minutes'],1,'Multiply per-order time by order count.'),
    q('Two fixes save the same time, but one needs a costly integration. What comparison is most useful?',['Compare cost, expected savings, risk and success criteria','Select the more expensive option','Compare only the number of steps'],0,'A business case must weigh benefits against implementation costs and risk.')
  ],
  python:[
    q('What does len(rows) return if DictReader produced seven records?',['The number of headers','7','The size of the file in bytes'],1,'len returns the number of elements in the list.'),
    q('CSV DictReader gives amount values as strings. What do you need before summing integer amounts?',['Convert each valid amount with int','Sort each amount alphabetically','Join amounts with a comma'],0,'Read and validate each number before numeric aggregation.'),
    q('You need totals by region and a count of rejected rows. Which design fits?',['Keep a dictionary of totals and a separate rejection counter','Overwrite the total each time a row is read','Assign every rejected row to North'],0,'Separate aggregation from rejection tracking so both reconcile.')
  ],
  ...Object.fromEntries(Object.entries(expandedTopics).map(([id,topic]) => [id,topic.practice]))
}

export function practiceQuestion(id,record,level) {
  const difficulty = record?.difficulty ?? Math.min(2,Math.max(0,levels.indexOf(level)))
  return {difficulty, ...practiceBank[id][difficulty]}
}

export function updatePractice(record,difficulty,correct,day) {
  return {
    right:(record?.right || 0)+Number(correct),wrong:(record?.wrong || 0)+Number(!correct),lastCorrect:correct,day,
    difficulty:Math.max(0,Math.min(2,difficulty+(correct ? 1 : -1)))
  }
}
