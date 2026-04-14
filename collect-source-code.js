const fs = require('fs');
const path = require('path');

// Get all TypeScript files
const getAllFiles = (dir, fileList = []) => {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory() && !file.includes('node_modules')) {
      getAllFiles(filePath, fileList);
    } else if (file.endsWith('.ts') && !file.includes('.spec.ts')) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
};

const backendSrcPath = path.join(__dirname, 'backend', 'src');
const outputFile = path.join(__dirname, 'lead-to-cash-complete-source-code.txt');

const files = getAllFiles(backendSrcPath);

// Create header
const header = `================================================================================
Lead-to-Cash Enterprise Management System - Complete Source Code
企业全流程管理系统 - 完整源代码
================================================================================

Generated on: ${new Date().toISOString().replace('T', ' ').substring(0, 19)}
Total Files: ${files.length}

================================================================================
TABLE OF CONTENTS
================================================================================

`;

// Write header
fs.writeFileSync(outputFile, header, 'utf8');

// Write each file's content
files.forEach((file, index) => {
  const relativePath = path.relative(backendSrcPath, file);
  const content = fs.readFileSync(file, 'utf8');
  
  const fileHeader = `
================================================================================
FILE ${index + 1}: ${relativePath}
================================================================================

`;
  
  fs.appendFileSync(outputFile, fileHeader, 'utf8');
  fs.appendFileSync(outputFile, content, 'utf8');
  fs.appendFileSync(outputFile, '\n\n\n\n', 'utf8');
  
  console.log(`[${index + 1}/${files.length}] Processing: ${relativePath}`);
});

console.log(`\nComplete! Output file: ${outputFile}`);
console.log(`Total files processed: ${files.length}`);
