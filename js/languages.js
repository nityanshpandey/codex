// js/languages.js — Language definitions, token rules, and default snippets

const LANGUAGES = {
  python: {
    label: 'Python',
    icon: '🐍',
    pistonLang: 'python',
    pistonVersion: '3.10.0',
    ext: '.py',
    comment: '#',
    indent: '    ',
    tokens: [
      [/#.*/g, 'cmt'],
      [/\b(import|from|class|def|return|if|else|elif|for|while|with|as|in|not|and|or|True|False|None|pass|break|continue|raise|try|except|finally|yield|lambda|global|nonlocal|del|assert|is|async|await)\b/g, 'kw'],
      [/\b(int|str|float|bool|list|dict|tuple|set|bytes|type|object|Exception|ValueError|TypeError|KeyError|IndexError|AttributeError|RuntimeError|StopIteration|GeneratorExit|SystemExit|OSError|IOError|FileNotFoundError|PermissionError|NotImplementedError|OverflowError|ZeroDivisionError|MemoryError|RecursionError)\b/g, 'builtin'],
      [/\b([A-Z][a-zA-Z0-9_]*)\b/g, 'cls'],
      [/"""[\s\S]*?"""|'''[\s\S]*?'''/g, 'str'],
      [/"([^"\\]|\\.)*"|'([^'\\]|\\.)*'/g, 'str'],
      [/\b\d+(\.\d+)?\b/g, 'num'],
      [/\b(self|cls)\b/g, 'param'],
      [/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*(?=\()/g, 'fn'],
      [/[=+\-*/<>!&|^%~:]+/g, 'op'],
    ],
    defaultCode: `# Welcome to Claude.IDE — AI-Powered Editor
# Ask Claude anything in the panel on the right!

from typing import List, Dict, Optional
import json


class DataProcessor:
    """Process and transform datasets with AI assistance."""

    def __init__(self, config: Dict):
        self.config = config
        self.results: List[Dict] = []

    def load(self, data: List[Dict]) -> "DataProcessor":
        """Load a list of records."""
        self.results = [r for r in data if self._validate(r)]
        print(f"Loaded {len(self.results)} valid records.")
        return self

    def transform(self) -> List[Dict]:
        """Apply the transformation pipeline."""
        excluded = self.config.get("exclude", [])
        return [{k: v for k, v in r.items() if k not in excluded}
                for r in self.results]

    def _validate(self, record: Dict) -> bool:
        required = self.config.get("required_fields", [])
        return all(k in record for k in required)


def main():
    config = {
        "required_fields": ["id", "name"],
        "exclude": ["__internal", "password"],
    }
    sample = [
        {"id": 1, "name": "Alice", "score": 95},
        {"id": 2, "name": "Bob",   "score": 88, "__internal": True},
        {"name": "Invalid"},  # missing id — filtered out
    ]
    processor = DataProcessor(config)
    output = processor.load(sample).transform()
    print(json.dumps(output, indent=2))


if __name__ == "__main__":
    main()
`,
  },

  javascript: {
    label: 'JavaScript',
    icon: '⚡',
    pistonLang: 'javascript',
    pistonVersion: '18.15.0',
    ext: '.js',
    comment: '//',
    indent: '  ',
    tokens: [
      [/\/\/.*$/gm, 'cmt'],
      [/\/\*[\s\S]*?\*\//g, 'cmt'],
      [/\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|delete|typeof|instanceof|in|of|class|extends|import|export|default|async|await|try|catch|finally|throw|void|yield|this|super|static|get|set|from|as)\b/g, 'kw'],
      [/\b(true|false|null|undefined|NaN|Infinity)\b/g, 'bool'],
      [/\b(Array|Object|String|Number|Boolean|Promise|Map|Set|WeakMap|WeakSet|Symbol|RegExp|Date|Error|Math|JSON|console|process|window|document|setTimeout|clearTimeout|setInterval|clearInterval|fetch|require|module|exports)\b/g, 'builtin'],
      [/`([^`\\]|\\.)*`/g, 'str'],
      [/"([^"\\]|\\.)*"|'([^'\\]|\\.)*'/g, 'str'],
      [/\b\d+(\.\d+)?\b/g, 'num'],
      [/\b([a-zA-Z_$][a-zA-Z0-9_$]*)\s*(?=\()/g, 'fn'],
      [/\b([A-Z][a-zA-Z0-9_$]*)\b/g, 'cls'],
      [/[=+\-*/<>!&|^%~?:]+/g, 'op'],
    ],
    defaultCode: `// Claude.IDE — JavaScript Example
// Run with Node.js 18

class EventEmitter {
  #listeners = new Map();

  on(event, fn) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, []);
    this.#listeners.get(event).push(fn);
    return this;
  }

  emit(event, ...args) {
    this.#listeners.get(event)?.forEach(fn => fn(...args));
    return this;
  }

  off(event, fn) {
    const fns = this.#listeners.get(event) ?? [];
    this.#listeners.set(event, fns.filter(f => f !== fn));
    return this;
  }
}

class TaskQueue extends EventEmitter {
  #queue = [];
  #running = false;

  add(task) {
    this.#queue.push(task);
    this.emit('add', { total: this.#queue.length });
    if (!this.#running) this.#flush();
    return this;
  }

  async #flush() {
    this.#running = true;
    while (this.#queue.length > 0) {
      const task = this.#queue.shift();
      try {
        const result = await task();
        this.emit('done', result);
      } catch (err) {
        this.emit('error', err);
      }
    }
    this.#running = false;
    this.emit('idle');
  }
}

const queue = new TaskQueue();
queue
  .on('add',   ({ total }) => console.log(\`Task added. Queue: \${total}\`))
  .on('done',  (r)        => console.log('Completed:', r))
  .on('error', (e)        => console.error('Error:', e.message))
  .on('idle',  ()         => console.log('All tasks done!'));

queue.add(() => Promise.resolve('Task A'));
queue.add(() => new Promise(r => setTimeout(() => r('Task B'), 50)));
`,
  },

  typescript: {
    label: 'TypeScript',
    icon: '🔷',
    pistonLang: 'typescript',
    pistonVersion: '5.0.3',
    ext: '.ts',
    comment: '//',
    indent: '  ',
    tokens: [
      [/\/\/.*$/gm, 'cmt'],
      [/\/\*[\s\S]*?\*\//g, 'cmt'],
      [/\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|delete|typeof|instanceof|in|of|class|extends|import|export|default|async|await|try|catch|finally|throw|interface|type|enum|implements|namespace|declare|abstract|readonly|public|private|protected|override|satisfies|keyof|infer|never|unknown|any|void|as|is|from)\b/g, 'kw'],
      [/\b(true|false|null|undefined|NaN|Infinity)\b/g, 'bool'],
      [/\b(string|number|boolean|object|symbol|bigint|Array|Promise|Record|Partial|Required|Pick|Omit|Readonly|Map|Set|Date|Error)\b/g, 'type'],
      [/`([^`\\]|\\.)*`/g, 'str'],
      [/"([^"\\]|\\.)*"|'([^'\\]|\\.)*'/g, 'str'],
      [/\b\d+(\.\d+)?\b/g, 'num'],
      [/\b([a-zA-Z_$][a-zA-Z0-9_$]*)\s*(?=\()/g, 'fn'],
      [/\b([A-Z][a-zA-Z0-9_$]*)\b/g, 'cls'],
      [/[=+\-*/<>!&|^%~?:]+/g, 'op'],
    ],
    defaultCode: `// Claude.IDE — TypeScript Example

interface Task<T = void> {
  id: string;
  label: string;
  run: () => Promise<T>;
}

type TaskResult<T> =
  | { status: 'ok';    value: T }
  | { status: 'error'; error: string };

class TaskRunner<T> {
  private queue: Task<T>[] = [];

  add(task: Task<T>): this {
    this.queue.push(task);
    return this;
  }

  async runAll(): Promise<TaskResult<T>[]> {
    return Promise.all(this.queue.map(this.execute));
  }

  private async execute(task: Task<T>): Promise<TaskResult<T>> {
    try {
      const value = await task.run();
      console.log(\`✓ \${task.label}\`);
      return { status: 'ok', value };
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err);
      console.error(\`✗ \${task.label}: \${error}\`);
      return { status: 'error', error };
    }
  }
}

const runner = new TaskRunner<number>();
runner
  .add({ id: 'a', label: 'Fetch user count', run: async () => 42 })
  .add({ id: 'b', label: 'Parse config',     run: async () => { throw new Error('Not found'); } })
  .add({ id: 'c', label: 'Compute score',    run: async () => 99 });

runner.runAll().then(results => {
  const ok = results.filter(r => r.status === 'ok').length;
  console.log(\`\nDone: \${ok}/\${results.length} succeeded.\`);
});
`,
  },

  go: {
    label: 'Go',
    icon: '🐹',
    pistonLang: 'go',
    pistonVersion: '1.20.3',
    ext: '.go',
    comment: '//',
    indent: '\t',
    tokens: [
      [/\/\/.*$/gm, 'cmt'],
      [/\/\*[\s\S]*?\*\//g, 'cmt'],
      [/\b(package|import|func|return|if|else|for|range|switch|case|break|continue|var|const|type|struct|interface|map|chan|go|defer|select|fallthrough|goto)\b/g, 'kw'],
      [/\b(true|false|nil|iota)\b/g, 'bool'],
      [/\b(int|int8|int16|int32|int64|uint|uint8|uint16|uint32|uint64|float32|float64|complex64|complex128|string|bool|byte|rune|error|any|comparable)\b/g, 'type'],
      [/`([^`]*)`/g, 'str'],
      [/"([^"\\]|\\.)*"/g, 'str'],
      [/\b\d+(\.\d+)?\b/g, 'num'],
      [/\b([a-z][a-zA-Z0-9]*)\s*(?=\()/g, 'fn'],
      [/\b([A-Z][a-zA-Z0-9]*)\b/g, 'cls'],
      [/[=+\-*/<>!&|^%~:]+/g, 'op'],
    ],
    defaultCode: `package main

import (
\t"fmt"
\t"sync"
)

type Result[T any] struct {
\tValue T
\tErr   error
}

type WorkerPool[T any] struct {
\twg      sync.WaitGroup
\tjobs    chan func() (T, error)
\tresults chan Result[T]
}

func NewPool[T any](workers, buffer int) *WorkerPool[T] {
\tp := &WorkerPool[T]{
\t\tjobs:    make(chan func() (T, error), buffer),
\t\tresults: make(chan Result[T], buffer),
\t}
\tfor i := 0; i < workers; i++ {
\t\tgo p.worker()
\t}
\treturn p
}

func (p *WorkerPool[T]) worker() {
\tfor job := range p.jobs {
\t\tv, err := job()
\t\tp.results <- Result[T]{Value: v, Err: err}
\t\tp.wg.Done()
\t}
}

func (p *WorkerPool[T]) Submit(job func() (T, error)) {
\tp.wg.Add(1)
\tp.jobs <- job
}

func (p *WorkerPool[T]) Wait() []Result[T] {
\tgo func() { p.wg.Wait(); close(p.results) }()
\tvar out []Result[T]
\tfor r := range p.results {
\t\tout = append(out, r)
\t}
\treturn out
}

func main() {
\tpool := NewPool[string](3, 10)
\tfor i := 1; i <= 5; i++ {
\t\tn := i
\t\tpool.Submit(func() (string, error) {
\t\t\treturn fmt.Sprintf("job %d done", n), nil
\t\t})
\t}
\tfor _, r := range pool.Wait() {
\t\tif r.Err != nil {
\t\t\tfmt.Println("error:", r.Err)
\t\t} else {
\t\t\tfmt.Println(r.Value)
\t\t}
\t}
}
`,
  },

  rust: {
    label: 'Rust',
    icon: '🦀',
    pistonLang: 'rust',
    pistonVersion: '1.68.2',
    ext: '.rs',
    comment: '//',
    indent: '    ',
    tokens: [
      [/\/\/.*$/gm, 'cmt'],
      [/\/\*[\s\S]*?\*\//g, 'cmt'],
      [/\b(fn|let|mut|const|struct|enum|impl|trait|use|pub|mod|crate|super|self|return|if|else|match|for|while|loop|break|continue|in|ref|move|where|type|async|await|dyn|Box|Rc|Arc|Option|Result|Some|None|Ok|Err)\b/g, 'kw'],
      [/\b(true|false)\b/g, 'bool'],
      [/\b(i8|i16|i32|i64|i128|isize|u8|u16|u32|u64|u128|usize|f32|f64|bool|char|str|String|Vec|HashMap|HashSet|BTreeMap|BTreeSet)\b/g, 'type'],
      [/"([^"\\]|\\.)*"/g, 'str'],
      [/'([^'\\]|\\.)*'/g, 'str'],
      [/\b\d+(\.\d+)?(_[a-z0-9]+)?\b/g, 'num'],
      [/\b([a-z_][a-z0-9_]*)\s*(?=\(|!)/g, 'fn'],
      [/\b([A-Z][a-zA-Z0-9]*)\b/g, 'cls'],
      [/[=+\-*/<>!&|^%~?:]+/g, 'op'],
    ],
    defaultCode: `use std::collections::HashMap;

#[derive(Debug)]
struct Counter {
    counts: HashMap<String, usize>,
}

impl Counter {
    fn new() -> Self {
        Self { counts: HashMap::new() }
    }

    fn add(&mut self, word: &str) {
        *self.counts.entry(word.to_string()).or_insert(0) += 1;
    }

    fn top(&self, n: usize) -> Vec<(&String, &usize)> {
        let mut pairs: Vec<_> = self.counts.iter().collect();
        pairs.sort_by(|a, b| b.1.cmp(a.1));
        pairs.into_iter().take(n).collect()
    }
}

fn main() {
    let text = "the quick brown fox jumps over the lazy dog the fox";
    let mut counter = Counter::new();

    for word in text.split_whitespace() {
        counter.add(word);
    }

    println!("Top 5 words:");
    for (word, count) in counter.top(5) {
        println!("  {:>10}: {}", word, count);
    }
}
`,
  },

  cpp: {
    label: 'C++',
    icon: '⚙️',
    pistonLang: 'c++',
    pistonVersion: '10.2.0',
    ext: '.cpp',
    comment: '//',
    indent: '    ',
    tokens: [
      [/\/\/.*$/gm, 'cmt'],
      [/\/\*[\s\S]*?\*\//g, 'cmt'],
      [/\b(include|define|ifdef|ifndef|endif|pragma)\b/g, 'kw'],
      [/\b(auto|const|constexpr|static|inline|virtual|override|final|explicit|namespace|class|struct|enum|template|typename|using|typedef|public|private|protected|return|if|else|for|while|do|switch|case|break|continue|new|delete|nullptr|this|throw|try|catch|operator)\b/g, 'kw'],
      [/\b(true|false|nullptr)\b/g, 'bool'],
      [/\b(int|long|short|char|float|double|bool|void|unsigned|signed|size_t|string|vector|map|set|pair|array|tuple|optional|variant|any)\b/g, 'type'],
      [/"([^"\\]|\\.)*"/g, 'str'],
      [/'([^'\\]|\\.)*'/g, 'str'],
      [/\b\d+(\.\d+)?\b/g, 'num'],
      [/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*(?=\()/g, 'fn'],
      [/\b([A-Z][a-zA-Z0-9_]*)\b/g, 'cls'],
      [/[=+\-*/<>!&|^%~?:]+/g, 'op'],
    ],
    defaultCode: `#include <iostream>
#include <vector>
#include <algorithm>
#include <numeric>

template <typename T>
class Stats {
    std::vector<T> data;
public:
    void add(T val) { data.push_back(val); }

    double mean() const {
        if (data.empty()) return 0.0;
        return static_cast<double>(
            std::accumulate(data.begin(), data.end(), T{})
        ) / data.size();
    }

    T median() {
        auto sorted = data;
        std::sort(sorted.begin(), sorted.end());
        return sorted[sorted.size() / 2];
    }

    T max() const { return *std::max_element(data.begin(), data.end()); }
    T min() const { return *std::min_element(data.begin(), data.end()); }
};

int main() {
    Stats<int> s;
    for (int v : {3, 7, 1, 9, 4, 6, 2, 8, 5}) s.add(v);

    std::cout << "Mean:   " << s.mean()   << "\\n";
    std::cout << "Median: " << s.median() << "\\n";
    std::cout << "Min:    " << s.min()    << "\\n";
    std::cout << "Max:    " << s.max()    << "\\n";
}
`,
  },

  java: {
    label: 'Java',
    icon: '☕',
    pistonLang: 'java',
    pistonVersion: '15.0.2',
    ext: '.java',
    comment: '//',
    indent: '    ',
    tokens: [
      [/\/\/.*$/gm, 'cmt'],
      [/\/\*[\s\S]*?\*\//g, 'cmt'],
      [/\b(public|private|protected|static|final|abstract|class|interface|enum|extends|implements|import|package|new|return|if|else|for|while|do|switch|case|break|continue|try|catch|finally|throw|throws|instanceof|this|super|void|synchronized|volatile|transient|native|default|record|sealed|permits|var)\b/g, 'kw'],
      [/\b(true|false|null)\b/g, 'bool'],
      [/\b(int|long|short|byte|char|float|double|boolean|String|Object|Integer|Long|Double|Boolean|List|Map|Set|ArrayList|HashMap|HashSet|Optional|Stream|Comparable|Iterable)\b/g, 'type'],
      [/"([^"\\]|\\.)*"/g, 'str'],
      [/'([^'\\]|\\.)*'/g, 'str'],
      [/\b\d+(\.\d+)?[lLfFdD]?\b/g, 'num'],
      [/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*(?=\()/g, 'fn'],
      [/\b([A-Z][a-zA-Z0-9_]*)\b/g, 'cls'],
      [/[=+\-*/<>!&|^%~?:]+/g, 'op'],
    ],
    defaultCode: `import java.util.*;
import java.util.stream.*;

public class main {
    record Person(String name, int age, String city) {}

    public static void main(String[] args) {
        var people = List.of(
            new Person("Alice", 30, "NYC"),
            new Person("Bob",   25, "LA"),
            new Person("Carol", 35, "NYC"),
            new Person("Dave",  28, "Chicago"),
            new Person("Eve",   32, "LA")
        );

        System.out.println("Adults by city (sorted by age):");
        people.stream()
            .filter(p -> p.age() >= 28)
            .sorted(Comparator.comparing(Person::age))
            .collect(Collectors.groupingBy(Person::city))
            .forEach((city, group) -> {
                System.out.println("  " + city + ":");
                group.forEach(p ->
                    System.out.printf("    - %s (%d)%n", p.name(), p.age()));
            });

        var avgAge = people.stream()
            .mapToInt(Person::age)
            .average()
            .orElse(0);
        System.out.printf("%nAverage age: %.1f%n", avgAge);
    }
}
`,
  },

  bash: {
    label: 'Bash',
    icon: '🖥️',
    pistonLang: 'bash',
    pistonVersion: '5.2.0',
    ext: '.sh',
    comment: '#',
    indent: '  ',
    tokens: [
      [/#.*/g, 'cmt'],
      [/\b(if|then|else|elif|fi|for|while|do|done|case|esac|in|function|return|exit|break|continue|local|export|readonly|shift|source|trap|set|unset)\b/g, 'kw'],
      [/\b(true|false)\b/g, 'bool'],
      [/"([^"\\$]|\\.|\$[^(]|\$\([^)]*\))*"/g, 'str'],
      [/'[^']*'/g, 'str'],
      [/\$\{?[a-zA-Z_][a-zA-Z0-9_]*\}?/g, 'param'],
      [/\$\([^)]+\)/g, 'fn'],
      [/\b\d+(\.\d+)?\b/g, 'num'],
      [/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*(?=\(|\s+\{)/g, 'fn'],
      [/[=+\-*/<>!&|^%~?:]+/g, 'op'],
    ],
    defaultCode: `#!/usr/bin/env bash
# System info + resource monitor

set -euo pipefail

readonly RED='\\033[0;31m'
readonly GREEN='\\033[0;32m'
readonly YELLOW='\\033[1;33m'
readonly CYAN='\\033[0;36m'
readonly NC='\\033[0m'

log()     { echo -e "${CYAN}[INFO]${NC}  $*"; }
success() { echo -e "${GREEN}[OK]${NC}    $*"; }
warn()    { echo -e "${YELLOW}[WARN]${NC}  $*"; }
error()   { echo -e "${RED}[ERROR]${NC} $*" >&2; }

check_disk() {
  local threshold="${1:-80}"
  log "Checking disk usage (threshold: ${threshold}%)..."
  while IFS= read -r line; do
    local use mount
    use=$(echo "$line"   | awk '{print $5}' | tr -d '%')
    mount=$(echo "$line" | awk '{print $6}')
    if (( use >= threshold )); then
      warn "Disk ${mount} is at ${use}% — above threshold!"
    else
      success "Disk ${mount}: ${use}%"
    fi
  done < <(df -h | tail -n +2)
}

show_memory() {
  log "Memory usage:"
  free -h | awk 'NR==2{printf "  Total: %s  Used: %s  Free: %s\\n",$2,$3,$4}'
}

show_cpu() {
  log "Top 5 CPU processes:"
  ps aux --sort=-%cpu | awk 'NR>1 && NR<=6{printf "  %-20s %s%%\\n",$11,$3}'
}

main() {
  echo "================================"
  echo "  System Health Check"
  echo "================================"
  check_disk 70
  show_memory
  show_cpu
  success "Health check complete."
}

main "$@"
`,
  },
};

// Get icon for a filename
function getFileIcon(filename) {
  const ext = filename.split('.').pop().toLowerCase();
  const icons = {
    py: '🐍', js: '⚡', ts: '🔷', go: '🐹', rs: '🦀',
    cpp: '⚙️', java: '☕', sh: '🖥️', json: '📋',
    md: '📄', txt: '📝', html: '🌐', css: '🎨',
  };
  return icons[ext] || '📄';
}

// Map file extension to language key
function extToLang(filename) {
  const ext = filename.split('.').pop().toLowerCase();
  const map = {
    py: 'python', js: 'javascript', ts: 'typescript',
    go: 'go', rs: 'rust', cpp: 'cpp', cc: 'cpp', cxx: 'cpp',
    java: 'java', sh: 'bash',
  };
  return map[ext] || 'python';
}
