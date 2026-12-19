import { readFileSync } from 'node:fs';
import { availableParallelism, totalmem } from 'node:os';

// Each command runs in a new Docker container. Read only numeric counters.
// Counters are cumulative so a dropped log line does not lose the interval.
function read({ file }) {
  try {
    return readFileSync(file, 'utf8').trim();
  } catch {
    return '';
  }
}

function cgroup({ name }) {
  return read({ file: '/sys/fs/cgroup/' + name });
}

function count({ value }) {
  return /^\d+$/.test(value) ? Number(value) : undefined;
}

function fields({ name }) {
  return Object.fromEntries(cgroup({ name }).split('\n').map(line => {
    const [key, value] = line.split(' ');
    return [key, count({ value })];
  }));
}

function pressure({ name }) {
  const total = cgroup({ name }).match(/^some .*total=(\d+)$/m)?.[1];
  return count({ value: total });
}

function io() {
  const stats = cgroup({ name: 'io.stat' });
  if (!stats) {
    return {};
  }
  let readBytes = 0, writtenBytes = 0;
  for (const [, key, bytes] of stats.matchAll(/\b([rw])bytes=(\d+)/g)) {
    if (key === 'r') {
      readBytes += Number(bytes);
    } else {
      writtenBytes += Number(bytes);
    }
  }
  return { readBytes, writtenBytes };
}

function network() {
  const stats = read({ file: '/proc/net/dev' });
  if (!stats) {
    return {};
  }
  let rxBytes = 0, txBytes = 0;
  for (const line of stats.split('\n').slice(2)) {
    const [device, counters] = line.split(':');
    if (!counters || device.trim() === 'lo') {
      continue;
    }
    const values = counters.trim().split(/\s+/);
    rxBytes += Number(values[0]);
    txBytes += Number(values[8]);
  }
  return { rxBytes, txBytes };
}

const phase = process.argv[2];
const [quota, period] = cgroup({ name: 'cpu.max' }).split(' ');
const limits = {
  node: process.version,
  cores: availableParallelism(),
  quotaCores: count({ value: quota }) && Number(period) ? Number(quota) / Number(period) : undefined,
  hostBytes: totalmem(),
  limitBytes: count({ value: cgroup({ name: 'memory.max' }) }),
};

function snapshot({ event }) {
  const cpu = fields({ name: 'cpu.stat' });
  const memory = fields({ name: 'memory.stat' });
  const events = fields({ name: 'memory.events' });
  const observer = process.cpuUsage();
  console.error('[ci-timing]', JSON.stringify({
    kind: 'resources', phase, event, atMs: Date.now(),
    limits: event === 'start' ? limits : undefined,
    cpuUs: cpu.usage_usec, throttledUs: cpu.throttled_usec,
    cpuWaitUs: pressure({ name: 'cpu.pressure' }),
    memoryWaitUs: pressure({ name: 'memory.pressure' }),
    ioWaitUs: pressure({ name: 'io.pressure' }),
    memoryBytes: count({ value: cgroup({ name: 'memory.current' }) }),
    peakBytes: count({ value: cgroup({ name: 'memory.peak' }) }),
    anonBytes: memory.anon, fileBytes: memory.file, oomKills: events.oom_kill,
    ...io(), ...network(),
    monitorCpuUs: observer.user + observer.system, monitorRssBytes: process.memoryUsage.rss(),
  }));
}

const timer = setInterval(() => snapshot({ event: 'sample' }), 10_000);
process.stdin.once('end', () => {
  clearInterval(timer);
  snapshot({ event: 'end' });
});
snapshot({ event: 'start' });
process.stdin.resume();
