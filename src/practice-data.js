export const deliveries = [
  ['Order','City','Status','ETA','Actual','Fee','Channel'],
  [301,'Delhi','Delivered',30,26,40,'App'],
  [302,'Pune','Delivered',35,48,50,'App'],
  [303,'Delhi','Cancelled',30,null,0,'Phone'],
  [304,'Mumbai','Delivered',25,25,55,'App'],
  [305,'Pune','Delivered',40,41,45,'Phone'],
  [306,'Mumbai','Pending',30,null,0,'App'],
  [307,'Delhi','Delivered',30,55,60,'Phone'],
  [308,'Mumbai','Delivered',35,31,45,'App']
]

export const stock = [
  ['SKU','Item','Category','Available','Reorder point','Unit cost','Supplier'],
  ['S01','Notebook','Stationery',28,20,45,'Asha'],
  ['S02','Pen set','Stationery',10,15,25,'Asha'],
  ['S03','Lunch box','Home',4,8,180,'Nila'],
  ['S04','Steel bottle','Home',12,12,240,'Nila'],
  ['S05','Power bank','Electronics',0,5,650,'Ravi'],
  ['S06','USB cable','Electronics',18,10,120,'Ravi'],
  ['S07','Marker','Stationery',7,7,30,'Asha'],
  ['S08','Storage jar','Home',14,6,90,'Nila']
]

export const firstReport = [
  ['Order','Counter','Status','Amount (₹)'],
  [101,'Store','Paid',450],
  [102,'Online','Paid',780],
  [103,'Store','Cancelled',350],
  [104,'Store','Paid',620],
  [105,'Online','Pending',540],
  [106,'Online','Paid',690],
  [107,'Store','Paid',950],
  [108,'Online','Cancelled',400]
]

export const firstReportNextShift = firstReport.map((row,index) =>
  index === 5 ? [row[0],row[1],'Paid',row[3]] : row)

export const rowsToCsv = rows => rows.map(row => row.join(',')).join('\n')
export const practiceData = {
  deliveries:{title:'Delivery operations',rows:deliveries,table:'deliveries',
    columns:'order_id, city, status, eta, actual, fee, channel'},
  stock:{title:'Store inventory',rows:stock,table:'stock',
    columns:'sku, item, category, available, reorder_point, unit_cost, supplier'}
}

export const practiceSetupSql = `
CREATE TABLE deliveries (order_id INTEGER, city TEXT, status TEXT, eta INTEGER, actual INTEGER, fee INTEGER, channel TEXT);
INSERT INTO deliveries VALUES ${deliveries.slice(1).map(sqlRow).join(',')};
CREATE TABLE stock (sku TEXT, item TEXT, category TEXT, available INTEGER, reorder_point INTEGER, unit_cost INTEGER, supplier TEXT);
INSERT INTO stock VALUES ${stock.slice(1).map(sqlRow).join(',')};`

function sqlRow(row) {
  return '('+row.map(value => value === null ? 'NULL' : typeof value === 'number' ? value : "'"+value.replaceAll("'","''")+"'").join(',')+')'
}
