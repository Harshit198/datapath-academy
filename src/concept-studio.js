const task = (prompt,answer,why,options) => ({prompt,answer,why,options})
const concept = (id,title,minutes,requires,explain,hinglish,flow,hint,tasks) =>
  ({id,title,minutes,requires,explain,hinglish,flow,hint,tasks,version:1})
const named = (...labels) => Object.fromEntries(labels.map((label,index) => [index+1,label]))

export const studioTracks = {
  data:{title:'Data and computer literacy',description:'Open files, read a table and check what belongs in a report.',topics:[
    concept('files','Choose the right file',4,[],
      'A folder groups files. The extension at the end of the filename describes its format. A CSV is a plain-text table, usually one worksheet’s worth of data. An Excel workbook can contain several sheets, formulas and formatting. Preserve a copy of the file you received before saving a cleaned version.',
      'Folder files ko group karta hai. CSV plain table hai. Excel workbook mein multiple sheets aur formulas ho sakte hain. Original ki ek copy rakho.',
      ['Download store-sales.csv','Open or import as CSV','Keep the source and save a working copy'],
      'Identify whether the recipient needs data only or an editable workbook with formulas.',[
        task('Finance needs the three sheets and formulas intact. Which format should you send?','2','An Excel workbook preserves several sheets and formulas.',named('CSV','XLSX','PNG')),
        task('A system needs one table as plain text. Which export fits?','1','CSV works for one table of text and values. It does not preserve workbook formulas.',named('CSV','XLSX','PNG'))
      ]),
    concept('fields','Read rows, columns and data types',5,['files'],
      'A dataset is a collection of records. A row usually represents one record, and a column stores one field. The header names that field. An ID can contain digits and still be text. Reading 00103 as the number 103 would change the identifier.',
      'Row ek record hai. Column uski ek detail hai. ID mein digits ho sakte hain, phir bhi usse text rakhna zaroori ho sakta hai.',
      ['Header: Order ID, Date, Amount','Read one order across the row','ID as text · date as a date · amount as a number'],
      'Ask whether you will calculate with the field or use it to identify something.',[
        task('The order ID is 00103. How should you import it?','2','Treating the ID as text preserves the two leading zeroes.',named('Number','Text','Date')),
        task('You need to add order amounts at the end of each day. How should Amount be stored?','1','A numeric field can be totalled and compared without repeated conversion.',named('Number','Text label','Date'))
      ]),
    concept('missing','Separate missing amounts from zeroes',6,['fields'],
      'A blank amount may mean it was never recorded. A recorded zero can be a valid waiver or free item. Count missing values separately. If you average the known amounts, show how many records contributed.',
      'Blank ka matlab amount missing ho sakta hai. Zero ek recorded value hai. Average mein known values hi lo aur missing count alag dikhao.',
      ['Amounts: ₹120, blank, ₹0','Average the two known amounts','₹60 average · one missing amount'],
      'Keep real zeroes in the denominator. Leave out blanks and report their count.',[
        task('Three recorded amounts are ₹150, ₹0 and blank. Enter the mean of the known amounts.',75,'₹150 divided by the two known entries is ₹75.'),
        task('Four amounts are blank, ₹70, ₹50 and ₹0. Enter the mean of the known amounts.',40,'₹120 divided by three known amounts is ₹40.')
      ]),
    concept('duplicates','Find duplicates using the business key',6,['fields'],
      'A repeated name is not enough to prove a duplicate. Decide what one row is meant to represent. If each row should represent one order line, compare order ID and line number together. Preserve the source and record any removal.',
      'Naam repeat ho sakta hai. Duplicate check ke liye dekho ek row kya represent karti hai. Order-line sheet mein order ID aur line number dono check karo.',
      ['Order A10 line 1 · A10 line 2 · A10 line 1 again','Compare the order ID and line number together','Two unique lines; one repeated key to investigate'],
      'Two line numbers on one order can represent two different products.',[
        task('The export contains A12/1, A12/2, A13/1 and another A12/1. How many unique order lines are there?',3,'A12/1 occurs twice. A12/2 and A13/1 are different keys.'),
        task('The export contains B10/1, B10/1, B10/2, B11/1 and B11/2. How many unique order lines are there?',4,'Removing the repeated B10/1 leaves four unique order-line keys.')
      ])
  ]},
  maths:{title:'Maths for analytics',description:'Calculate practical metrics and interpret the result with the right denominator.',topics:[
    concept('rates','Calculate a share of a whole',5,[],
      'A rate compares the part you care about with an eligible total. Divide the part by the whole, then multiply by 100 to express the result as a percentage. Write down both counts before you compare rates.',
      'Jo count chahiye use total eligible count se divide karo aur 100 se multiply karo. Pehle dono counts clearly likho.',
      ['18 paid out of 24 orders','18 ÷ 24 × 100','75% paid order rate'],
      'Divide the paid count by all eligible orders, then multiply by 100.',[
        task('28 out of 40 orders were paid. Enter the paid percentage as a number.',70,'28 ÷ 40 × 100 gives 70%.'),
        task('21 out of 35 visits led to an order. Enter the conversion percentage.',60,'21 ÷ 35 × 100 gives 60%.')
      ]),
    concept('growth','Separate growth from percentage points',7,['rates'],
      'For a rupee or count metric, compare the change to the starting value. For two rates, you can also subtract them directly to report percentage points. A move from 40% to 50% is 10 percentage points and 25% relative growth. When the starting value is zero, relative growth is undefined.',
      'Growth mein starting value denominator hoti hai. Do percentages ko seedha minus karoge toh percentage points milte hain.',
      ['Conversion moves from 40% to 50%','Subtract rates; divide change by starting rate for relative growth','10 percentage points; 25% relative growth'],
      'Use the original amount as the denominator for relative growth.',[
        task('Weekly sales rise from ₹800 to ₹1,000. Enter the percentage growth.',25,'Sales rose ₹200. Divide by the starting ₹800 to get 25%.'),
        task('Monthly orders rise from 120 to 156. Enter the percentage growth.',30,'Orders rose by 36, which is 30% of the original 120.')
      ]),
    concept('typical','Choose a typical value when there is an outlier',7,[],
      'The mean uses every value, so an unusually large value can pull it up. The median is the middle value after sorting. If there are two middle values, average those two. Mode is the most frequent value, and range is maximum minus minimum.',
      'Mean sab values use karta hai. Median sorted list ka beech wala number hai, isliye ek bada outlier use kam affect karta hai.',
      ['Waits: 5, 7, 8, 9, 60 minutes','Sort and select the middle','Median wait: 8 minutes'],
      'Sort the values and choose the middle position. The biggest value is not automatically removed.',[
        task('Delivery waits are 12, 8, 42, 10 and 9 minutes. Enter the median in minutes.',10,'Sorted waits are 8, 9, 10, 12, 42. The middle is 10.'),
        task('Visits per hour were 4, 10, 2 and 6. Enter the median.',5,'Sorted values are 2, 4, 6, 10. Average the two middle values to get 5.')
      ]),
    concept('weighted','Roll up rates using the original counts',7,['rates'],
      'A small branch and a large branch should not carry equal weight in a company rate. Add their successes and eligible totals, then divide. Averaging two branch percentages gives each branch the same weight regardless of size.',
      'Badi aur chhoti branch ke rates ka simple average mat lo. Pehle successes jodo, phir total eligible count se divide karo.',
      ['A: 8/10 · B: 45/90','Combine the counts: 53/100','53% overall'],
      'Add both numerators and both denominators before you calculate the percentage.',[
        task('Shop A completes 6 of 10 deliveries. Shop B completes 72 of 90. Enter the combined completion percentage.',78,'The combined result is 78 completed deliveries out of 100.'),
        task('Branch A converts 18 of 20 leads. Branch B converts 32 of 80. Enter the combined conversion percentage.',50,'50 conversions out of 100 eligible leads gives 50%.')
      ])
  ]},
  powerbi:{title:'Power BI and visualisation',description:'Use a browser simulation to understand measures, filter context and chart choices.',topics:[
    concept('slicer','See what a slicer does to a measure',6,[],
      'A measure is a calculation evaluated against the rows currently visible. A slicer changes which rows are visible. The same SUM measure can return a company-wide total or just one city’s total. This exercise simulates the idea; it does not run Power BI or DAX.',
      'Measure visible rows par calculate hota hai. Slicer badlega toh same formula ka result bhi badal sakta hai.',
      ['All sales rows','Choose a city to filter the rows','The same revenue measure updates'],
      'Use the city slicer and add the displayed values from the selected city.',[
        task('Select Pune in the sample report. Enter the Pune revenue.',560,'Pune contributes ₹300 in June and ₹260 in July, which totals ₹560.'),
        task('A new report shows Jaipur sales of ₹200 in June and ₹240 in July, with ₹300 in Delhi in June. If the slicer selects Jaipur, enter the revenue shown.',440,'The Jaipur slicer retains ₹200 and ₹240. The Delhi row is excluded, so the card shows ₹440.')
      ]),
    concept('dimensions','Connect a dimension to a fact table',7,['slicer'],
      'A fact table records events and amounts. A dimension adds descriptors that can filter those events. A one-to-many relationship needs a unique key on the dimension side. If you join against repeated keys, orders can appear more than once.',
      'Fact table mein events ya amounts hote hain. Dimension descriptive details deti hai. Dimension key unique honi chahiye.',
      ['Products: one row per Product ID','Connect Product ID to many sales rows','Filter sales by the product category'],
      'Check which table has one row per key.',[
        task('Sales can have many rows for a product. Which side must have one row per Product ID?', '1','Products is the dimension. Each product ID must occur once there.',named('Products dimension','Sales fact table','Either table, even with duplicate keys')),
        task('Product ID P1 appears twice in Products. What is the next step?','2','Investigate the duplicate on the dimension side before modelling or summing across the join.',named('Ignore it','Check and fix its dimension key','Divide all sales totals by two'))
      ]),
    concept('charts','Choose a chart for the question',6,['slicer'],
      'A line chart is useful for change over ordered time periods. Bars are useful for comparing categories. Include a clear unit, label and time window. If a bar chart uses a nonzero baseline, small differences can look much larger.',
      'Time trend ke liye line chart useful hai. Categories compare karni ho toh bars achhe hain. Units aur date range zaroor dikhao.',
      ['Monthly revenue for six months','Use the month as an ordered axis','See whether the trend rises or falls'],
      'Ask whether the reader needs a time trend or a category comparison.',[
        task('Show how revenue changed month by month. Which visual best fits?', '2','A line chart shows a trend across time in order.',named('Pie chart','Line chart','Single KPI card')),
        task('Compare one month’s revenue across eight branches. Which visual best fits?','1','Bars on a common baseline let readers compare branch values.',named('Bar chart','Donut chart with eight slices','Single KPI card'))
      ]),
    concept('dax','Distinguish measures from calculated columns',7,['slicer','dimensions'],
      'A calculated column is evaluated for each row when the model processes the data. A measure is evaluated for the current report context. In Power BI, Total sales = SUM(Sales[Amount]) is a measure. Use a measure when the report total should respond to a slicer.',
      'Calculated column har row ke liye value banata hai. Measure current report filters ke hisaab se calculate hota hai.',
      ['Amount is stored in each sales row','Apply a slicer and evaluate SUM','The total changes with the selected rows'],
      'A result that should respond to report filters belongs in a measure.',[
        task('You want a card showing revenue for the selected branch. What should provide the value?','1','The measure recalculates using the branch filter.',named('Measure','One fixed text column','Calculated column that stores the grand total')),
        task('You want a delivery-fee amount stored on each row at refresh. Which concept fits?', '2','A calculated column can derive a value per record when the model is processed.',named('Report-wide measure only','Calculated column','Slicer label'))
      ])
  ]},
  business:{title:'Business metrics and handoffs',description:'Turn a business request into a calculation you can defend.',topics:[
    concept('profit','Separate revenue, cost and profit',5,[],
      'Revenue is money earned from sales under the reporting rule. Cost is the expense included in that calculation. Profit is revenue minus cost. State which costs are included before comparing profit between teams.',
      'Profit = revenue minus cost. Report mein clearly batao kaunse costs include kiye hain.',
      ['₹1,000 earned · ₹650 direct cost','Subtract the stated cost','₹350 profit before other expenses'],
      'Subtract the listed costs from sales revenue.',[
        task('Sales earned ₹1,500 and direct costs were ₹1,050. Enter the profit before other costs.',450,'₹1,500 minus ₹1,050 is ₹450.'),
        task('Sales earned ₹2,200 and costs were ₹1,700. Enter the difference.',500,'Subtracting the stated costs leaves ₹500.')
      ]),
    concept('margin','Measure margin against revenue',6,['profit'],
      'Margin tells you what share of revenue remains as profit. Divide profit by revenue and multiply by 100. Dividing profit by cost answers a different question, usually called markup.',
      'Margin = profit divided by revenue. Cost se divide karna markup ka sawaal answer karta hai.',
      ['Revenue ₹1,000 · profit ₹250','₹250 ÷ ₹1,000 × 100','25% margin'],
      'Work out profit first and use revenue in the denominator.',[
        task('Revenue is ₹2,000 and cost is ₹1,400. Enter the profit margin percentage.',30,'Profit is ₹600. ₹600 ÷ ₹2,000 gives a 30% margin.'),
        task('Revenue is ₹1,250 and cost is ₹1,000. Enter the profit margin percentage.',20,'₹250 profit divided by ₹1,250 revenue gives 20%.')
      ]),
    concept('customers','Choose orders or unique customers',6,[],
      'Orders count transactions. Unique customers count each buyer once, even if they placed multiple orders. State the reporting window and filter before counting either metric.',
      'Ek customer multiple orders de sakta hai. Orders aur unique customers ka count isliye alag hota hai.',
      ['Asha orders twice · Bilal orders once','Count transactions or distinct customer IDs','3 orders · 2 unique customers'],
      'Count each buyer once for the unique-customer metric.',[
        task('Buyer IDs for four orders are 12, 12, 14 and 18. How many unique buyers ordered?',3,'There are three distinct IDs: 12, 14 and 18.'),
        task('Buyer IDs for five orders are 21, 22, 21, 23 and 22. How many unique buyers ordered?',3,'IDs 21, 22 and 23 each count once.')
      ]),
    concept('handoff','Write a metric that a teammate can verify',6,['customers'],
      'A handoff should tell the reader the result, its scope and its limitation. State the dates, records included and exclusions. If data is missing, explain what can be reported now and what needs checking next.',
      'Handoff mein result ke saath date range, included records aur missing information likho. Agla check bhi batao.',
      ['Manager asks: “How many buyers?”','Define buyer, dates and order status','A repeatable count with known exclusions'],
      'Choose the statement with a reporting window, business rule and limitation.',[
        task('Which handoff can a teammate reproduce?', '2','The date, completed-order rule and excluded missing IDs let someone reproduce the count.',named('We had good engagement.','June had 40 unique buyers on completed orders; 2 rows with missing IDs were excluded.','The dashboard says 40.')),
        task('Which note gives Finance a useful next step?', '1','It describes the issue and names the records to investigate before the next run.',named('July paid sales were ₹42,000; check the three missing payment amounts before finalising.','July sales were fine.','All missing values have been counted as zero.'))
      ])
  ]}
}

export const studioTopics = Object.fromEntries(Object.entries(studioTracks).flatMap(([track,{topics}]) =>
  topics.map(topic => [track+'/'+topic.id,topic])))
const intervals = [3,7,14,30]

export function studioAttempt(previous,variant,answer,correct,assisted,day) {
  const independent = !assisted && correct
  const retained = independent && previous?.lastIndependent && previous.lastIndependent < day && previous.due <= day
  const stage = !correct || assisted ? 0 : Math.min(3,(previous?.stage ?? 0)+(retained ? 1 : 0))
  const due = new Date(day+'T12:00:00Z')
  due.setUTCDate(due.getUTCDate()+(independent ? intervals[stage] : 1))
  return {
    stage,day,due:due.toISOString().slice(0,10),variant,answer,
    state:!correct ? 'repair' : assisted ? 'guided' : retained ? 'retained' : 'independent',
    lastIndependent:independent ? day : previous?.lastIndependent || null,
    mistake:correct ? previous?.mistake || null : {variant,answer}
  }
}

export function gradeStudioTask(activity,answer) {
  return typeof activity.answer === 'number'
    ? answer.trim() !== '' && Number.isFinite(Number(answer)) && Math.abs(Number(answer)-activity.answer) < 0.0001
    : answer === activity.answer
}
