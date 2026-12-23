// Ecosystem detection, "time travel" version mapping, and build workflow generation.
export const ECOSYSTEMS = {
  node:   { name: 'Node.js', files: ['package.json'] },
  python: { name: 'Python',  files: ['pyproject.toml', 'requirements.txt', 'setup.py'] },
  go:     { name: 'Go',      files: ['go.mod'] },
  rust:   { name: 'Rust',    files: ['Cargo.toml'] },
  java:   { name: 'Java (Maven)', files: ['pom.xml'] },
  dotnet: { name: '.NET',    files: [] },
  cpp:    { name: 'C++ (CMake)', files: ['CMakeLists.txt'] },
};

export function detect(paths) {
  const root = new Set(paths.filter(p => !p.includes('/')));
  return Object.keys(ECOSYSTEMS).filter(id =>
    id === 'dotnet'
      ? [...root].some(p => /\.(sln|slnx|csproj)$/i.test(p))
      : ECOSYSTEMS[id].files.some(f => root.has(f)));
}

// Approximate runtime that was current in the year of the last push.
export function eraVersion(eco, year) {
  const pick = table => {
    const years = Object.keys(table).map(Number).sort((a, b) => a - b);
    let v = table[years[0]];
    for (const y of years) if (year >= y) v = table[y];
    return v;
  };
  if (eco === 'node') return pick({ 2019: '14', 2021: '16', 2022: '18', 2023: '20', 2025: '22', 2026: '24' });
  if (eco === 'python') return pick({ 2019: '3.8', 2021: '3.9', 2022: '3.10', 2023: '3.11', 2024: '3.12', 2025: '3.13' });
  if (eco === 'java') return pick({ 2018: '11', 2022: '17', 2024: '21' });
  if (eco === 'dotnet') return pick({ 2019: '6.0.x', 2023: '8.0.x', 2025: '10.0.x' });
  return 'stable';
}

const SETUP = {
  node: v => `      - uses: actions/setup-node@v6
        with:
          node-version: '${v}'
          package-manager-cache: false
      - run: corepack enable || true
      - run: |
          if [ -f pnpm-lock.yaml ]; then pnpm install
          elif [ -f yarn.lock ]; then yarn install
          elif [ -f package-lock.json ]; then npm ci || npm install
          else npm install; fi
      - run: npm run build --if-present
      - run: npm test --if-present`,
  python: v => `      - uses: actions/setup-python@v6
        with:
          python-version: '${v}'
      - run: python -m pip install --upgrade pip build
      - run: |
          if [ -f requirements.txt ]; then pip install -r requirements.txt; fi
          if [ -f pyproject.toml ] || [ -f setup.py ]; then pip install . && python -m build; fi
      - run: python -m compileall -q .`,
  go: () => `      - uses: actions/setup-go@v6
        with:
          go-version: stable
      - run: go build ./...
      - run: go test ./...`,
  rust: () => `      - run: cargo build --release
      - run: cargo test`,
  java: v => `      - uses: actions/setup-java@v5
        with:
          distribution: temurin
          java-version: '${v}'
      - run: mvn -B package`,
  dotnet: v => `      - uses: actions/setup-dotnet@v5
        with:
          dotnet-version: '${v}'
      - run: dotnet build -c Release
      - run: dotnet test -c Release --no-build`,
  cpp: () => `      - run: cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
      - run: cmake --build build --config Release`,
};

export function workflow(eco, version, os = 'ubuntu-latest') {
  if (!SETUP[eco]) throw new Error(`Unsupported ecosystem: ${eco}`);
  if (!['ubuntu-latest', 'windows-latest', 'macos-latest'].includes(os)) throw new Error('Unsupported os');
  if (!/^[\w.]+$/.test(version)) throw new Error('Invalid version');
  return `name: Lazarus Revival
on:
  push:
    branches: ['lazarus/**']
permissions:
  contents: read
jobs:
  revive:
    runs-on: ${os}
    timeout-minutes: 20
    defaults:
      run:
        shell: bash
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
${SETUP[eco](version)}
      - uses: actions/upload-artifact@v6
        if: success()
        with:
          name: revived-build
          if-no-files-found: ignore
          path: |
            dist/
            build/
            target/release/
            target/*.jar
            **/bin/Release/
`;
}
