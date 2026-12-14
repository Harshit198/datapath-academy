const mission = (id,title,minutes,requires,explain,hinglish,hint,solution) =>
  ({id,title,minutes,requires,explain,hinglish,hint,solution,version:1})

export const workshop = [
  mission('paid','Which money did the store receive?',3,[],
    'A paid order is money the store has received. A cancelled order can still appear in the file, but it does not contribute to the collection.',
    'Paid ka matlab payment aa gayi. Cancelled order file mein dikh sakta hai, par uska amount collection mein nahi aata.',
    'Look at the status before you look at the amount. Select every paid row.',
    'Orders 101 and 103 are paid. ₹100 plus ₹300 equals ₹400.'),
  mission('cell','Find a cell by its address',3,['paid'],
    'Columns run down the sheet and have letters. Rows run across and have numbers. B2 is column B, row 2. B2:B4 is all three cells from B2 through B4.',
    'B2 ka matlab column B aur row 2. B2:B4 un dono ke beech ki saari cells hain.',
    'Read the column letter first and then the row number. The header is row 1.',
    'B3 is the status for order 102: Cancelled.'),
  mission('addition','Make two cells add up',4,['cell'],
    'A formula starts with =. It can refer to cells, so the result changes when those cells change. Use + to add just the two amounts you choose.',
    '= se spreadsheet ko pata chalta hai ki calculation karni hai. Cell ka amount badlega toh result bhi badlega.',
    'The first paid amount is C2 and the other is C4. Join these references with +.',
    '=C2+C4 evaluates to ₹400. If C2 becomes ₹150, it evaluates to ₹450.'),
  mission('sum','Add a range with SUM',4,['addition'],
    'SUM adds the numbers you give it. When Finance wants all recorded amounts, including cancellations, give SUM the whole amount range.',
    'SUM range ki saari numbers add karta hai. Yahan humein status ki condition nahi lagani.',
    'Use the amount cells from C2 through C4. The colon includes the middle cell.',
    '=SUM(C2:C4) returns ₹600. This is the recorded order value, including the cancelled order.'),
  mission('condition','Turn the business rule into a condition',3,['paid','cell'],
    'A condition is a rule that each row either meets or does not meet. Collections use the rule Status equals Paid. A row can have a large amount and still be outside the report.',
    'Condition ek rule hai. Collection ke liye sirf wahi row lo jiska status Paid hai.',
    'Pending means the payment has not been received yet.',
    'Paid belongs in collections. Pending and Cancelled are excluded.'),
  mission('sumif','Build SUMIF one argument at a time',5,['sum','condition'],
    'SUMIF checks one range and adds matching numbers from a second range. Give it the status cells, the word Paid, and the amount cells in that order.',
    'Pehle batao status kahan hai, phir kaunsa status chahiye, aur aakhir mein kaunse amounts add karne hain.',
    'The Status column is B. The Amount column is C. Both ranges cover rows 2 through 4.',
    '=SUMIF(B2:B4,"Paid",C2:C4) adds C2 and C4, giving ₹400.'),
  mission('countif','Count orders without adding rupees',4,['sumif'],
    'COUNTIF counts cells that match a rule. It needs the status range and the rule. It does not need an amount range, since each matching row counts as one order.',
    'COUNTIF orders ginta hai. SUMIF rupees add karta hai.',
    'Use COUNTIF with B2:B4 and the text "Paid".',
    '=COUNTIF(B2:B4,"Paid") returns 2 paid orders.'),
  mission('average','Calculate the typical paid order',4,['countif','sumif'],
    'Divide paid sales by the number of paid orders. If there are zero paid orders, the average is unavailable. A zero average would mean the average was actually measured as ₹0.',
    'Paid sales ko paid orders ki count se divide karo. Agar count zero hai, average nikal nahi sakta.',
    'Divide ₹400 by 2. Then look at the example where the paid count is zero.',
    'The average is ₹200 per paid order. If nobody paid, report the average as unavailable.'),
  mission('report','Build the real store report',15,['sumif','countif','average'],
    'Use the larger order export to report paid sales, number of paid orders, and average paid order value. Check the status rules before you total anything.',
    'Ab bade sheet mein teen numbers nikaalo: paid sales, paid orders aur average.',
    'The real report uses columns C and D. Check the actual headers before adapting the formulas.',
    'The saved report verifies both the original orders and an updated shift.'),
  mission('change','Predict what a new payment changes',4,['condition','average'],
    'A ₹200 order was pending. It is now paid. Predict the new total, count and average before running the calculation.',
    '₹200 ka pending order ab Paid ho gaya. Pehle guess karo total, count aur average kya honge.',
    'Start at ₹400 and two paid orders. Then include the new ₹200.',
    'Sales rise to ₹600 and count to three. The average remains ₹200.'),
  mission('handoff','Send the store owner a usable answer',4,['report','change'],
    'State the result, the rule that decides who is counted, and what to check next. Give enough detail for a teammate to reproduce the answer.',
    'Number batao, kaunsi rows include ki woh batao, aur agla check likho.',
    'Use one line for the result and one for the rule. Mention how you handled pending orders.',
    '“Today we collected ₹400 across two paid orders. I left out the pending order. I’ll rerun the report after it clears.”'),
  mission('transfer','Apply the same rules at a different store',10,['report','average'],
    'A different store puts Amount before Status, and its export contains more rows. Use the headers to find the ranges. Build the same three metrics independently.',
    'Naye store mein columns ki jagah badal gayi hai. Headers dekh kar range choose karo.',
    'Look at how the columns have moved. The previous ranges should not be copied as-is.',
    'The checker runs your formulas on the export and a changed copy so a fixed total cannot pass.')
]

export const demoOrders = [[101,'Paid',100],[102,'Cancelled',200],[103,'Paid',300]]
export const transferOrders = [
  ['Order','Amount (₹)','Status','Source'],
  [801,550,'Paid','Counter'],[802,220,'Cancelled','Online'],[803,280,'Paid','Online'],
  [804,160,'Pending','Counter'],[805,370,'Paid','Counter']
]
export const transferChanged = transferOrders.map((row,i) => i === 4 ? [row[0],row[1],'Paid',row[3]] : row)
export const transferTotals = [[1200,3,400],[1360,4,340]]
export const workshopModes = {
  scratch:'Learn from scratch',
  quick:'Quick learn',
  practice:'Practice only'
}
