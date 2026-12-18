import os
import re

# 1. Parse client.js
client_js_path = 'frontend/src/api/client.js'
with open(client_js_path, 'r', encoding='utf-8') as f:
    client_content = f.read()

# Extract exported objects: export const <name> = { ... }
exported_apis = {}
api_blocks = re.findall(r'export\s+const\s+(\w+API)\s*=\s*\{([\s\S]*?)\};', client_content)
for api_name, body in api_blocks:
    # Match method keys in object definition: methodName: (...) => ... or async methodName(...)
    methods = set(re.findall(r'(\w+)\s*:\s*(?:async\s*)?(?:\([^)]*\)|[a-zA-Z0-9_$]+)\s*=>', body))
    func_methods = set(re.findall(r'(?:async\s+)?(\w+)\s*\([^)]*\)\s*\{', body))
    all_methods = methods.union(func_methods)
    exported_apis[api_name] = all_methods

print("Defined APIs in client.js:")
for api, methods in exported_apis.items():
    print(f"  {api}: {sorted(methods)}")

# 2. Parse audioSynth.js
audio_synth_path = 'frontend/src/utils/audioSynth.js'
with open(audio_synth_path, 'r', encoding='utf-8') as f:
    audio_content = f.read()

# Exported functions
audio_funcs = set(re.findall(r'export\s+function\s+(\w+)', audio_content))
# Exported soundSynth object
sound_synth_block = re.search(r'export\s+const\s+soundSynth\s*=\s*\{([\s\S]*?)\};', audio_content)
sound_synth_methods = set()
if sound_synth_block:
    sound_synth_methods = set(re.findall(r'(\w+)\s*:', sound_synth_block.group(1)))

print("\nDefined in audioSynth.js:")
print(f"  functions: {sorted(audio_funcs)}")
print(f"  soundSynth: {sorted(sound_synth_methods)}")

# 3. Parse AuthContext.jsx
auth_context_path = 'frontend/src/context/AuthContext.jsx'
with open(auth_context_path, 'r', encoding='utf-8') as f:
    auth_content = f.read()

# Extract value={{ ... }}
auth_val_match = re.search(r'value=\{\{([\s\S]*?)\}\}', auth_content)
auth_props = set()
if auth_val_match:
    auth_props = set(re.findall(r'(\w+)(?:\s*[:,]|\s*\})', auth_val_match.group(1)))

print("\nDefined in AuthContext value:")
print(f"  useAuth(): {sorted(auth_props)}")

# 4. Now scan all files in frontend/src
src_dir = 'frontend/src'
missing_calls = []

# Regex patterns for api method calls: <apiName>\.(\w+)
target_apis = list(exported_apis.keys()) + ['soundSynth']

for root, dirs, files in os.walk(src_dir):
    for file in files:
        if file.endswith(('.jsx', '.js')) and not file.endswith('client.js') and not file.endswith('audioSynth.js'):
            file_path = os.path.join(root, file)
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()

            rel_path = os.path.relpath(file_path, src_dir).replace('\\', '/')

            # Check API calls
            for api in target_apis:
                pattern = re.compile(rf'\b{api}\.(\w+)')
                matches = pattern.finditer(content)
                valid_methods = exported_apis.get(api, sound_synth_methods)
                for m in matches:
                    method_name = m.group(1)
                    if method_name not in valid_methods:
                        # Find line number
                        line_no = content[:m.start()].count('\n') + 1
                        missing_calls.append({
                            'file': rel_path,
                            'line': line_no,
                            'api': api,
                            'method': method_name
                        })

            # Check direct audioSynth imports
            audio_import_match = re.search(r'import\s+\{([^}]+)\}\s+from\s+[\'"].*?audioSynth[\'"]', content)
            if audio_import_match:
                imported_names = [n.strip() for n in audio_import_match.group(1).split(',')]
                for name in imported_names:
                    parts = name.split()
                    orig_name = parts[0] if parts else ''
                    if orig_name and orig_name != 'soundSynth' and orig_name not in audio_funcs:
                        line_no = content[:audio_import_match.start()].count('\n') + 1
                        missing_calls.append({
                            'file': rel_path,
                            'line': line_no,
                            'api': 'audioSynth (import)',
                            'method': orig_name
                        })

print("\n" + "=" * 60)
print(f"AUDIT RESULTS: {len(missing_calls)} MISSING CALLS FOUND")
print("=" * 60)
for call in missing_calls:
    print(f"  {call['file']}:{call['line']} -> {call['api']}.{call['method']} is NOT defined!")
