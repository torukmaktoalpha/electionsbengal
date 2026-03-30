import fs from 'fs';
import path from 'path';

const csvPath = '/Users/aditya/Desktop/bengal/bengal.csv';
const outputPath = '/Users/aditya/Desktop/bengal/bengal-data-app/src/data.ts';

const content = fs.readFileSync(csvPath, 'utf-8');
const lines = content.split('\n').filter(line => line.trim() !== '');

const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());

const data = [];
const seen = new Set();

for (let i = 1; i < lines.length; i++) {
    const row = lines[i].split(',').map(v => v.replace(/"/g, '').trim());
    if (row.length < headers.length) continue;
    
    // Create unique key based on AC No.
    const acNo = row[1];
    if (seen.has(acNo)) continue;
    seen.add(acNo);

    const entry = {};
    headers.forEach((h, index) => {
        entry[h] = row[index];
    });
    data.push(entry);
}

const tsContent = `export interface SeatData {
  "AC Name": string;
  "AC No.": string;
  "Type": string;
  "District": string;
  "Winning Candidate": string;
  "Party": string;
  "Total Electors": string;
  "Total Votes": string;
  "Poll%": string;
  "Margin": string;
  "Margin %": string;
}

export const bengalData: SeatData[] = ${JSON.stringify(data, null, 2)};
`;

fs.writeFileSync(outputPath, tsContent);
console.log('Successfully generated src/data.ts');
