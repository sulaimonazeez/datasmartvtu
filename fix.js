const fs = require('fs');
const path = 'src/pages/BuyDataForm.jsx';
let c = fs.readFileSync(path, 'utf8');
c = c.replace(
  'const DATA_TYPE_LABELS = {',
  'const DATA_TYPE_LABELS = {\n  "data share": "SME Data (Cheapest)",\n  "share": "SME Data (Cheapest)",'
);
fs.writeFileSync(path, c);
console.log('Done');
