const fs = require('fs');

const lintOutput = fs.readFileSync('lint-output.txt', 'utf8');
const lines = lintOutput.split('\n');

const filesToEdit = new Map();

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  // Match unused imports
  const importMatch = line.match(/! eslint\(no-unused-vars\): Identifier '([^']+)' is imported but never used/);
  if (importMatch) {
    const identifier = importMatch[1];
    const locMatch = lines[i+1].match(/,-\[([^:]+):(\d+):/);
    if (locMatch) {
      const file = locMatch[1];
      const lineNum = parseInt(locMatch[2]);
      if (!filesToEdit.has(file)) filesToEdit.set(file, { imports: [], vars: [], lines: [] });
      filesToEdit.get(file).imports.push({ identifier, lineNum });
    }
  }

  // Match unused variables
  const varMatch = line.match(/! eslint\(no-unused-vars\): (?:Variable|Catch parameter) '([^']+)' is (?:declared|caught) but never used/);
  if (varMatch) {
    const variable = varMatch[1];
    const locMatch = lines[i+1].match(/,-\[([^:]+):(\d+):/);
    if (locMatch) {
      const file = locMatch[1];
      const lineNum = parseInt(locMatch[2]);
      if (!filesToEdit.has(file)) filesToEdit.set(file, { imports: [], vars: [], lines: [] });
      filesToEdit.get(file).vars.push({ variable, lineNum });
    }
  }
}

for (const [file, edits] of filesToEdit.entries()) {
  try {
    let content = fs.readFileSync(file, 'utf8');
    let fileLines = content.split('\n');
    
    // Sort descending by line number so we don't mess up offsets if we change line count (though we only edit lines in place)
    
    // Fix vars (prefix with _)
    for (const v of edits.vars) {
      const ln = v.lineNum - 1;
      if (fileLines[ln]) {
        // Only replace if it matches as a distinct word
        const regex = new RegExp(`\\b${v.variable}\\b`);
        fileLines[ln] = fileLines[ln].replace(regex, `_${v.variable}`);
      }
    }
    
    // Fix imports
    for (const imp of edits.imports) {
      const ln = imp.lineNum - 1;
      if (fileLines[ln]) {
        // try to remove `Identifier,` or `Identifier`
        const regex1 = new RegExp(`\\b${imp.identifier}\\b\\s*,?\\s*`);
        fileLines[ln] = fileLines[ln].replace(regex1, '');
        
        // If line becomes empty or just contains `import { } from ...`
        if (fileLines[ln].match(/import\s*{\s*}\s*from/)) {
          fileLines[ln] = '';
        }
      }
    }
    
    fs.writeFileSync(file, fileLines.join('\n'));
    console.log('Fixed', file);
  } catch (err) {
    console.error('Error with file', file, err);
  }
}
