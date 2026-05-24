const { spawn } = require('child_process')
const path = require('path')

// Electron-vite uses process.env to pass state. Clear the problematic ones.
delete process.env.ELECTRON_RUN_AS_NODE

const cli = path.resolve(__dirname, '..', 'node_modules', 'electron-vite', 'dist', 'cli.js')

const child = spawn(process.execPath, [cli, 'dev'], {
  stdio: 'inherit',
  cwd: path.resolve(__dirname, '..'),
  env: Object.assign({}, process.env, { ELECTRON_RUN_AS_NODE: '' })
})

child.on('exit', (code) => process.exit(code || 0))
child.on('error', (err) => { console.error(err); process.exit(1) })
