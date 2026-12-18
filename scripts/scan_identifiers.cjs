const fs = require('fs');
const path = require('path');
const lucide = require(path.resolve('frontend/node_modules/lucide-react/dist/cjs/lucide-react.js'));

const srcDir = path.resolve('frontend/src');

function getFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFiles(fullPath));
    } else if (file.endsWith('.jsx') || file.endsWith('.js')) {
      results.push(fullPath);
    }
  });
  return results;
}

const files = getFiles(srcDir);
console.log('Scanning ' + files.length + ' files in frontend/src...');

const STANDARD_GLOBALS = new Set([
  'React', 'document', 'window', 'localStorage', 'sessionStorage', 'navigator',
  'console', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval',
  'Math', 'JSON', 'Object', 'Array', 'Number', 'String', 'Boolean', 'Date',
  'Promise', 'Map', 'Set', 'Error', 'RegExp', 'AudioContext', 'SpeechSynthesisUtterance',
  'URL', 'Blob', 'FileReader', 'Image', 'Intl', 'parseInt', 'parseFloat', 'isNaN', 'isFinite',
  'encodeURIComponent', 'decodeURIComponent', 'fetch', 'alert', 'confirm', 'prompt',
  'requestAnimationFrame', 'cancelAnimationFrame', 'btoa', 'atob', 'URLSearchParams',
  'Event', 'CustomEvent', 'MutationObserver', 'IntersectionObserver', 'ResizeObserver',
  'Fragment', 'Audio', 'DOMMatrix', 'Worker', 'DataView', 'ArrayBuffer', 'Uint8Array', 'Uint32Array',
  'HTMLInputElement', 'HTMLTextAreaElement', 'Element', 'Node', 'HTMLElement', 'location',
  'history', 'screen', 'performance', 'crypto', 'undefined', 'null', 'Infinity', 'NaN'
]);

let totalIssues = 0;

files.forEach(filePath => {
  const relPath = path.relative('frontend/src', filePath).replace(/\\/g, '/');
  const rawContent = fs.readFileSync(filePath, 'utf8');

  // 1. Extract all imported identifiers
  const imported = new Set();
  const lucideImports = [];
  
  // match import ... from '...'
  const importRegex = /import\s+([\s\S]*?)\s+from\s+['"]([^'"]+)['"]/g;
  let match;
  while ((match = importRegex.exec(rawContent)) !== null) {
    const clause = match[1].trim();
    const source = match[2].trim();

    if (clause.startsWith('{')) {
      const inside = clause.slice(1, clause.lastIndexOf('}'));
      inside.split(',').forEach(item => {
        const parts = item.trim().split(/\s+as\s+/);
        const orig = parts[0].trim();
        const local = (parts[1] || parts[0]).trim();
        if (local) {
          imported.add(local);
          if (source === 'lucide-react') {
            lucideImports.push({ orig, local });
          }
        }
      });
    } else {
      const commaIdx = clause.indexOf(',');
      if (commaIdx !== -1) {
        const defaultName = clause.slice(0, commaIdx).trim();
        if (defaultName) imported.add(defaultName);
        const braceStart = clause.indexOf('{', commaIdx);
        const braceEnd = clause.lastIndexOf('}');
        if (braceStart !== -1 && braceEnd !== -1) {
          const inside = clause.slice(braceStart + 1, braceEnd);
          inside.split(',').forEach(item => {
            const parts = item.trim().split(/\s+as\s+/);
            const orig = parts[0].trim();
            const local = (parts[1] || parts[0]).trim();
            if (local) {
              imported.add(local);
              if (source === 'lucide-react') {
                lucideImports.push({ orig, local });
              }
            }
          });
        }
      } else {
        const defaultName = clause.trim();
        if (defaultName && !defaultName.startsWith('*')) {
          imported.add(defaultName);
        } else if (defaultName.startsWith('* as ')) {
          imported.add(defaultName.slice(5).trim());
        }
      }
    }
  }

  // Check valid lucide exports
  lucideImports.forEach(({ orig, local }) => {
    if (!orig) return;
    if (!lucide[orig]) {
      console.error(`[INVALID LUCIDE ICON] ${relPath}: '${orig}' (imported as '${local}') is NOT exported by lucide-react!`);
      totalIssues++;
    }
  });

  // Extract all local declarations (function X, const X =, let X =, var X =, class X)
  const declared = new Set();
  const declRegex = /(?:function\s+([A-Za-z0-9_$]+)|(?:const|let|var)\s+([A-Za-z0-9_$]+)|class\s+([A-Za-z0-9_$]+))/g;
  while ((match = declRegex.exec(rawContent)) !== null) {
    const name = match[1] || match[2] || match[3];
    if (name) declared.add(name);
  }

  // Strip block comments and line comments for code checking
  const codeWithoutComments = rawContent
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');

  // 2. Check uppercase JSX tags: <([A-Z][a-zA-Z0-9_]*)
  // ignore closing tags </...
  const jsxTagRegex = /<([A-Z][A-Za-z0-9_]*)/g;
  while ((match = jsxTagRegex.exec(codeWithoutComments)) !== null) {
    const tag = match[1];
    if (!imported.has(tag) && !declared.has(tag) && !STANDARD_GLOBALS.has(tag)) {
      console.error(`[UNDEFINED JSX TAG] ${relPath}: <${tag} ...> is not imported or declared!`);
      totalIssues++;
    }
  }

  // 3. Check icon references in props / objects: icon:\s*([A-Z][A-Za-z0-9_]*) or icon=\{([A-Z][A-Za-z0-9_]*)\}
  const iconRefRegex = /(?:icon:\s*([A-Z][A-Za-z0-9_]*)|icon=\{([A-Z][A-Za-z0-9_]*)\}|Icon\s*=\s*([A-Z][A-Za-z0-9_]*))/g;
  while ((match = iconRefRegex.exec(codeWithoutComments)) !== null) {
    const iconName = match[1] || match[2] || match[3];
    if (iconName && !imported.has(iconName) && !declared.has(iconName) && !STANDARD_GLOBALS.has(iconName)) {
      console.error(`[UNDEFINED ICON REF] ${relPath}: '${iconName}' referenced as icon is not imported or declared!`);
      totalIssues++;
    }
  }

  // 4. Check React hooks used directly (not prefixed by React.)
  const reactHooks = ['useState', 'useEffect', 'useMemo', 'useCallback', 'useRef', 'useContext', 'useId', 'useTransition'];
  reactHooks.forEach(hook => {
    const hookCallRegex = new RegExp('(?<!React\\.)\\b' + hook + '\\s*\\(', 'g');
    if (hookCallRegex.test(codeWithoutComments)) {
      if (!imported.has(hook) && !declared.has(hook)) {
        console.error(`[UNDEFINED REACT HOOK] ${relPath}: '${hook}' is called directly but not imported!`);
        totalIssues++;
      }
    }
  });

  // 5. Check Router hooks / components used as JSX or function calls
  const routerItems = ['useNavigate', 'useParams', 'useLocation', 'useSearchParams', 'Navigate'];
  routerItems.forEach(item => {
    const itemRegex = new RegExp('\\b' + item + '\\s*\\(', 'g');
    if (itemRegex.test(codeWithoutComments)) {
      if (!imported.has(item) && !declared.has(item)) {
        console.error(`[UNDEFINED ROUTER ITEM] ${relPath}: '${item}()' is called but not imported!`);
        totalIssues++;
      }
    }
  });

  // Check <Link ...> or <NavLink ...> tags
  ['Link', 'NavLink'].forEach(tag => {
    const tagRegex = new RegExp('<' + tag + '[\\s/>]', 'g');
    if (tagRegex.test(codeWithoutComments)) {
      if (!imported.has(tag) && !declared.has(tag)) {
        console.error(`[UNDEFINED ROUTER COMPONENT] ${relPath}: <${tag}> is used but not imported!`);
        totalIssues++;
      }
    }
  });
});

console.log('\n--- SCAN RESULT ---');
if (totalIssues === 0) {
  console.log('SUCCESS: 0 undefined identifiers found across all ' + files.length + ' files!');
} else {
  console.log('FAILURE: ' + totalIssues + ' issue(s) detected. Fix them immediately.');
}
