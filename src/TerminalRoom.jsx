import React, { useState, useEffect, useRef } from 'react';

const TerminalRoom = () => {
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState('');
  const [currentPath, setCurrentPath] = useState('/home/user');
  const [currentTask, setCurrentTask] = useState(0);
  const [completedTasks, setCompletedTasks] = useState(new Set());
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef(null);
  const terminalRef = useRef(null);

  // Simulated filesystem
  const [filesystem, setFilesystem] = useState({
    '/': { type: 'dir', children: ['home', 'etc', 'var', 'tmp'] },
    '/home': { type: 'dir', children: ['user'] },
    '/home/user': { type: 'dir', children: ['documents', 'downloads', 'secret.txt', '.hidden_file'] },
    '/home/user/documents': { type: 'dir', children: ['readme.txt', 'notes.txt', 'project'] },
    '/home/user/documents/project': { type: 'dir', children: ['config.json', 'data.csv'] },
    '/home/user/downloads': { type: 'dir', children: ['image.png', 'installer.sh'] },
    '/home/user/secret.txt': { type: 'file', content: 'FLAG{you_found_the_secret}' },
    '/home/user/.hidden_file': { type: 'file', content: 'This file is hidden! Use ls -a to see hidden files.' },
    '/home/user/documents/readme.txt': { type: 'file', content: 'Welcome to Linux Terminal Training!\n\nThis is a simulated environment to learn basic commands.\nType "help" to see available commands.\n\nGood luck, and have fun exploring!' },
    '/home/user/documents/notes.txt': { type: 'file', content: 'Meeting notes:\n- Learn Linux basics\n- Practice terminal commands\n- Complete all tasks' },
    '/home/user/documents/project/config.json': { type: 'file', content: '{\n  "name": "my-project",\n  "version": "1.0.0",\n  "debug": true\n}' },
    '/home/user/documents/project/data.csv': { type: 'file', content: 'id,name,value\n1,alpha,100\n2,beta,200\n3,gamma,300' },
    '/home/user/downloads/installer.sh': { type: 'file', content: '#!/bin/bash\necho "Installing..."\nsleep 2\necho "Done!"' },
    '/etc': { type: 'dir', children: ['passwd', 'hosts'] },
    '/etc/passwd': { type: 'file', content: 'root:x:0:0:root:/root:/bin/bash\nuser:x:1000:1000:user:/home/user:/bin/bash' },
    '/etc/hosts': { type: 'file', content: '127.0.0.1   localhost\n192.168.1.1 router' },
    '/var': { type: 'dir', children: ['log'] },
    '/var/log': { type: 'dir', children: ['syslog', 'auth.log'] },
    '/var/log/syslog': { type: 'file', content: 'Jan 28 10:00:01 server kernel: Linux started\nJan 28 10:00:02 server systemd: Started services' },
    '/var/log/auth.log': { type: 'file', content: 'Jan 28 09:55:00 server sshd: Accepted password for user\nJan 28 10:00:00 server sudo: user executed command' },
    '/tmp': { type: 'dir', children: [] },
  });

  // Tasks/Challenges
  const tasks = [
    {
      id: 0,
      title: 'Where Am I?',
      description: 'Use the pwd command to see your current directory.',
      hint: 'Type: pwd',
      check: (cmd) => cmd.trim() === 'pwd',
    },
    {
      id: 1,
      title: 'Look Around',
      description: 'Use the ls command to list files in the current directory.',
      hint: 'Type: ls',
      check: (cmd) => cmd.trim() === 'ls' || cmd.startsWith('ls '),
    },
    {
      id: 2,
      title: 'Hidden Files',
      description: 'Some files are hidden (start with a dot). Use ls -a to see them all.',
      hint: 'Type: ls -a',
      check: (cmd) => cmd.includes('ls') && cmd.includes('-a'),
    },
    {
      id: 3,
      title: 'Read a File',
      description: 'Use cat to read the contents of readme.txt in the documents folder.',
      hint: 'Type: cat documents/readme.txt',
      check: (cmd) => cmd.includes('cat') && cmd.includes('readme'),
    },
    {
      id: 4,
      title: 'Change Directory',
      description: 'Navigate into the documents folder using cd.',
      hint: 'Type: cd documents',
      check: (cmd) => cmd.startsWith('cd ') && cmd.includes('documents'),
    },
    {
      id: 5,
      title: 'Go Back',
      description: 'Go back to the parent directory using cd ..',
      hint: 'Type: cd ..',
      check: (cmd) => cmd.trim() === 'cd ..' || cmd.trim() === 'cd ../',
    },
    {
      id: 6,
      title: 'Create a Directory',
      description: 'Create a new directory called "mytest" using mkdir.',
      hint: 'Type: mkdir mytest',
      check: (cmd) => cmd.startsWith('mkdir ') && cmd.includes('mytest'),
    },
    {
      id: 7,
      title: 'Create a File',
      description: 'Create an empty file called "hello.txt" using touch.',
      hint: 'Type: touch hello.txt',
      check: (cmd) => cmd.startsWith('touch ') && cmd.includes('hello'),
    },
    {
      id: 8,
      title: 'Find the Secret',
      description: 'There is a secret.txt file somewhere. Find and read it to get the flag!',
      hint: 'Look in your home directory, use cat to read it',
      check: (cmd, output) => output && output.includes('FLAG{'),
    },
    {
      id: 9,
      title: 'Explore the System',
      description: 'Check what users exist by reading /etc/passwd.',
      hint: 'Type: cat /etc/passwd',
      check: (cmd) => cmd.includes('cat') && cmd.includes('/etc/passwd'),
    },
  ];

  // Welcome message
  useEffect(() => {
    const welcome = [
      { type: 'system', text: '╔════════════════════════════════════════════════════════════╗' },
      { type: 'system', text: '║                                                            ║' },
      { type: 'system', text: '║   ████████╗███████╗██████╗ ███╗   ███╗██╗███╗   ██╗ █████╗ ██╗     ║' },
      { type: 'system', text: '║   ╚══██╔══╝██╔════╝██╔══██╗████╗ ████║██║████╗  ██║██╔══██╗██║     ║' },
      { type: 'system', text: '║      ██║   █████╗  ██████╔╝██╔████╔██║██║██╔██╗ ██║███████║██║     ║' },
      { type: 'system', text: '║      ██║   ██╔══╝  ██╔══██╗██║╚██╔╝██║██║██║╚██╗██║██╔══██║██║     ║' },
      { type: 'system', text: '║      ██║   ███████╗██║  ██║██║ ╚═╝ ██║██║██║ ╚████║██║  ██║███████╗║' },
      { type: 'system', text: '║      ╚═╝   ╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝╚══════╝║' },
      { type: 'system', text: '║                                                            ║' },
      { type: 'system', text: '║            Linux Terminal Training Room                    ║' },
      { type: 'system', text: '║                                                            ║' },
      { type: 'system', text: '╚════════════════════════════════════════════════════════════╝' },
      { type: 'output', text: '' },
      { type: 'success', text: 'Welcome, trainee! This is your Linux terminal training environment.' },
      { type: 'output', text: 'Type "help" to see available commands, or "tasks" to see your objectives.' },
      { type: 'output', text: '' },
    ];
    setHistory(welcome);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [history]);

  // Focus input on click
  const focusInput = () => inputRef.current?.focus();

  // Resolve path (handle . .. and relative paths)
  const resolvePath = (path) => {
    if (path.startsWith('/')) {
      return normalizePath(path);
    }
    return normalizePath(currentPath + '/' + path);
  };

  const normalizePath = (path) => {
    const parts = path.split('/').filter(p => p && p !== '.');
    const result = [];
    for (const part of parts) {
      if (part === '..') {
        result.pop();
      } else {
        result.push(part);
      }
    }
    return '/' + result.join('/');
  };

  // Execute command
  const executeCommand = (cmd) => {
    const trimmedCmd = cmd.trim();
    if (!trimmedCmd) return;

    // Add to command history
    setCommandHistory(prev => [...prev, trimmedCmd]);
    setHistoryIndex(-1);

    const parts = trimmedCmd.split(/\s+/);
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    let output = [];
    let outputText = '';

    // Add the command to history
    output.push({ type: 'command', text: `${currentPath} $ ${trimmedCmd}` });

    switch (command) {
      case 'help':
        output.push({ type: 'output', text: 'Available commands:' });
        output.push({ type: 'help', text: '  pwd          - Print working directory' });
        output.push({ type: 'help', text: '  ls [-a]      - List directory contents (-a shows hidden)' });
        output.push({ type: 'help', text: '  cd <dir>     - Change directory' });
        output.push({ type: 'help', text: '  cat <file>   - Display file contents' });
        output.push({ type: 'help', text: '  mkdir <dir>  - Create a directory' });
        output.push({ type: 'help', text: '  touch <file> - Create an empty file' });
        output.push({ type: 'help', text: '  rm <file>    - Remove a file' });
        output.push({ type: 'help', text: '  clear        - Clear the terminal' });
        output.push({ type: 'help', text: '  tasks        - Show current tasks' });
        output.push({ type: 'help', text: '  whoami       - Display current user' });
        output.push({ type: 'help', text: '  echo <text>  - Print text' });
        output.push({ type: 'help', text: '  history      - Show command history' });
        break;

      case 'pwd':
        output.push({ type: 'output', text: currentPath });
        outputText = currentPath;
        break;

      case 'whoami':
        output.push({ type: 'output', text: 'user' });
        break;

      case 'echo':
        output.push({ type: 'output', text: args.join(' ') });
        break;

      case 'history':
        commandHistory.forEach((cmd, i) => {
          output.push({ type: 'output', text: `  ${i + 1}  ${cmd}` });
        });
        break;

      case 'clear':
        setHistory([]);
        return;

      case 'tasks':
        output.push({ type: 'output', text: '' });
        output.push({ type: 'system', text: '═══ TRAINING TASKS ═══' });
        tasks.forEach((task, idx) => {
          const status = completedTasks.has(idx) ? '✓' : idx === currentTask ? '→' : ' ';
          const color = completedTasks.has(idx) ? 'success' : idx === currentTask ? 'highlight' : 'output';
          output.push({ type: color, text: `  [${status}] Task ${idx + 1}: ${task.title}` });
          if (idx === currentTask && !completedTasks.has(idx)) {
            output.push({ type: 'hint', text: `      ${task.description}` });
          }
        });
        output.push({ type: 'output', text: '' });
        output.push({ type: 'output', text: `Progress: ${completedTasks.size}/${tasks.length} tasks completed` });
        break;

      case 'ls': {
        const showHidden = args.includes('-a') || args.includes('-la') || args.includes('-al');
        const targetPath = args.find(a => !a.startsWith('-')) || currentPath;
        const resolvedPath = resolvePath(targetPath);
        const node = filesystem[resolvedPath];

        if (!node) {
          output.push({ type: 'error', text: `ls: cannot access '${targetPath}': No such file or directory` });
        } else if (node.type === 'file') {
          output.push({ type: 'output', text: targetPath });
        } else {
          const items = node.children.filter(item => showHidden || !item.startsWith('.'));
          const formatted = items.map(item => {
            const itemPath = resolvedPath === '/' ? `/${item}` : `${resolvedPath}/${item}`;
            const itemNode = filesystem[itemPath];
            if (itemNode?.type === 'dir') {
              return { name: item, isDir: true };
            }
            return { name: item, isDir: false };
          });

          if (showHidden && resolvedPath !== '/') {
            output.push({ type: 'dir', text: '.  ..' });
          }

          formatted.forEach(item => {
            output.push({ type: item.isDir ? 'dir' : 'file', text: item.name });
          });
        }
        break;
      }

      case 'cd': {
        if (args.length === 0 || args[0] === '~') {
          setCurrentPath('/home/user');
          break;
        }
        const targetPath = resolvePath(args[0]);
        const node = filesystem[targetPath];

        if (!node) {
          output.push({ type: 'error', text: `cd: ${args[0]}: No such file or directory` });
        } else if (node.type === 'file') {
          output.push({ type: 'error', text: `cd: ${args[0]}: Not a directory` });
        } else {
          setCurrentPath(targetPath);
        }
        break;
      }

      case 'cat': {
        if (args.length === 0) {
          output.push({ type: 'error', text: 'cat: missing file operand' });
          break;
        }
        const targetPath = resolvePath(args[0]);
        const node = filesystem[targetPath];

        if (!node) {
          output.push({ type: 'error', text: `cat: ${args[0]}: No such file or directory` });
        } else if (node.type === 'dir') {
          output.push({ type: 'error', text: `cat: ${args[0]}: Is a directory` });
        } else {
          node.content.split('\n').forEach(line => {
            output.push({ type: 'output', text: line });
          });
          outputText = node.content;
        }
        break;
      }

      case 'mkdir': {
        if (args.length === 0) {
          output.push({ type: 'error', text: 'mkdir: missing operand' });
          break;
        }
        const targetPath = resolvePath(args[0]);
        const parentPath = targetPath.substring(0, targetPath.lastIndexOf('/')) || '/';
        const dirName = targetPath.substring(targetPath.lastIndexOf('/') + 1);

        if (filesystem[targetPath]) {
          output.push({ type: 'error', text: `mkdir: cannot create directory '${args[0]}': File exists` });
        } else if (!filesystem[parentPath]) {
          output.push({ type: 'error', text: `mkdir: cannot create directory '${args[0]}': No such file or directory` });
        } else {
          setFilesystem(prev => ({
            ...prev,
            [targetPath]: { type: 'dir', children: [] },
            [parentPath]: { ...prev[parentPath], children: [...prev[parentPath].children, dirName] }
          }));
          output.push({ type: 'success', text: `Created directory: ${dirName}` });
        }
        break;
      }

      case 'touch': {
        if (args.length === 0) {
          output.push({ type: 'error', text: 'touch: missing file operand' });
          break;
        }
        const targetPath = resolvePath(args[0]);
        const parentPath = targetPath.substring(0, targetPath.lastIndexOf('/')) || '/';
        const fileName = targetPath.substring(targetPath.lastIndexOf('/') + 1);

        if (!filesystem[parentPath]) {
          output.push({ type: 'error', text: `touch: cannot touch '${args[0]}': No such file or directory` });
        } else if (!filesystem[targetPath]) {
          setFilesystem(prev => ({
            ...prev,
            [targetPath]: { type: 'file', content: '' },
            [parentPath]: { ...prev[parentPath], children: [...prev[parentPath].children, fileName] }
          }));
          output.push({ type: 'success', text: `Created file: ${fileName}` });
        }
        break;
      }

      case 'rm': {
        if (args.length === 0) {
          output.push({ type: 'error', text: 'rm: missing operand' });
          break;
        }
        const targetPath = resolvePath(args[0]);
        const parentPath = targetPath.substring(0, targetPath.lastIndexOf('/')) || '/';
        const fileName = targetPath.substring(targetPath.lastIndexOf('/') + 1);
        const node = filesystem[targetPath];

        if (!node) {
          output.push({ type: 'error', text: `rm: cannot remove '${args[0]}': No such file or directory` });
        } else if (node.type === 'dir') {
          output.push({ type: 'error', text: `rm: cannot remove '${args[0]}': Is a directory` });
        } else {
          setFilesystem(prev => {
            const newFs = { ...prev };
            delete newFs[targetPath];
            newFs[parentPath] = {
              ...newFs[parentPath],
              children: newFs[parentPath].children.filter(c => c !== fileName)
            };
            return newFs;
          });
          output.push({ type: 'success', text: `Removed: ${fileName}` });
        }
        break;
      }

      default:
        output.push({ type: 'error', text: `${command}: command not found` });
        output.push({ type: 'hint', text: 'Type "help" for available commands' });
    }

    // Check task completion
    const task = tasks[currentTask];
    if (task && !completedTasks.has(currentTask) && task.check(trimmedCmd, outputText)) {
      output.push({ type: 'output', text: '' });
      output.push({ type: 'success', text: `✓ Task completed: ${task.title}` });
      setCompletedTasks(prev => new Set([...prev, currentTask]));

      if (currentTask < tasks.length - 1) {
        const nextTask = tasks[currentTask + 1];
        output.push({ type: 'highlight', text: `→ Next task: ${nextTask.title}` });
        output.push({ type: 'hint', text: `  ${nextTask.description}` });
        setCurrentTask(currentTask + 1);
      } else {
        output.push({ type: 'output', text: '' });
        output.push({ type: 'system', text: '╔════════════════════════════════════════════╗' });
        output.push({ type: 'system', text: '║                                            ║' });
        output.push({ type: 'success', text: '║   🎉 CONGRATULATIONS! ALL TASKS COMPLETE! ║' });
        output.push({ type: 'system', text: '║                                            ║' });
        output.push({ type: 'system', text: '║   You have completed Linux Terminal        ║' });
        output.push({ type: 'system', text: '║   Training. You are now ready for more     ║' });
        output.push({ type: 'system', text: '║   advanced challenges!                     ║' });
        output.push({ type: 'system', text: '║                                            ║' });
        output.push({ type: 'system', text: '╚════════════════════════════════════════════╝' });
      }
    }

    setHistory(prev => [...prev, ...output]);
  };

  // Handle input
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      executeCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex] || '');
      } else {
        setHistoryIndex(-1);
        setInput('');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Simple tab completion for files/dirs
      const parts = input.split(' ');
      const lastPart = parts[parts.length - 1];
      if (lastPart) {
        const targetDir = lastPart.includes('/')
          ? resolvePath(lastPart.substring(0, lastPart.lastIndexOf('/')))
          : currentPath;
        const prefix = lastPart.includes('/')
          ? lastPart.substring(lastPart.lastIndexOf('/') + 1)
          : lastPart;

        const node = filesystem[targetDir];
        if (node?.children) {
          const matches = node.children.filter(c => c.startsWith(prefix));
          if (matches.length === 1) {
            parts[parts.length - 1] = lastPart.includes('/')
              ? lastPart.substring(0, lastPart.lastIndexOf('/') + 1) + matches[0]
              : matches[0];
            setInput(parts.join(' '));
          }
        }
      }
    }
  };

  // Get line color
  const getLineClass = (type) => {
    switch (type) {
      case 'command': return 'text-white';
      case 'output': return 'text-gray-300';
      case 'error': return 'text-red-400';
      case 'success': return 'text-[#88cc14]';
      case 'hint': return 'text-yellow-400 opacity-80';
      case 'highlight': return 'text-cyan-400';
      case 'system': return 'text-[#88cc14]';
      case 'help': return 'text-gray-400';
      case 'dir': return 'text-blue-400 font-bold';
      case 'file': return 'text-gray-300';
      default: return 'text-gray-300';
    }
  };

  const progress = (completedTasks.size / tasks.length) * 100;

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col" onClick={focusInput}>
      {/* Header */}
      <header className="bg-[#161b22] border-b border-[#30363d] px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <div className="w-3 h-3 rounded-full bg-green-500" />
            </div>
            <span className="text-gray-400 text-sm font-mono">user@linux-training: ~</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-500 text-sm">Tasks: {completedTasks.size}/{tasks.length}</span>
            <div className="w-32 h-2 bg-[#30363d] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#88cc14] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Terminal */}
      <div className="flex-1 flex max-w-6xl mx-auto w-full p-4 gap-4">
        {/* Main Terminal */}
        <div className="flex-1 bg-[#0d1117] border border-[#30363d] rounded-lg overflow-hidden flex flex-col">
          <div
            ref={terminalRef}
            className="flex-1 p-4 overflow-y-auto font-mono text-sm leading-relaxed"
            style={{ minHeight: '400px' }}
          >
            {history.map((line, i) => (
              <div key={i} className={`${getLineClass(line.type)} whitespace-pre-wrap`}>
                {line.text}
              </div>
            ))}

            {/* Input line */}
            <div className="flex items-center text-white mt-1">
              <span className="text-[#88cc14]">{currentPath}</span>
              <span className="text-gray-500 mx-1">$</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-transparent outline-none text-white font-mono"
                autoFocus
                spellCheck={false}
              />
              <span className="w-2 h-5 bg-[#88cc14] animate-pulse" />
            </div>
          </div>
        </div>

        {/* Task Panel */}
        <div className="w-80 bg-[#161b22] border border-[#30363d] rounded-lg p-4 overflow-y-auto">
          <h2 className="text-[#88cc14] font-bold text-lg mb-4 font-mono">TASKS</h2>

          <div className="space-y-3">
            {tasks.map((task, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg border transition-all ${
                  completedTasks.has(idx)
                    ? 'bg-[#88cc14]/10 border-[#88cc14]/30'
                    : idx === currentTask
                    ? 'bg-cyan-500/10 border-cyan-500/30'
                    : 'bg-[#0d1117] border-[#30363d] opacity-50'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-mono ${
                    completedTasks.has(idx) ? 'text-[#88cc14]' :
                    idx === currentTask ? 'text-cyan-400' : 'text-gray-500'
                  }`}>
                    {completedTasks.has(idx) ? '✓' : idx === currentTask ? '→' : '○'}
                  </span>
                  <span className={`text-sm font-bold ${
                    completedTasks.has(idx) ? 'text-[#88cc14]' :
                    idx === currentTask ? 'text-white' : 'text-gray-500'
                  }`}>
                    {task.title}
                  </span>
                </div>

                {idx === currentTask && !completedTasks.has(idx) && (
                  <>
                    <p className="text-gray-400 text-xs mb-2">{task.description}</p>
                    <p className="text-yellow-500/80 text-xs font-mono">💡 {task.hint}</p>
                  </>
                )}
              </div>
            ))}
          </div>

          {completedTasks.size === tasks.length && (
            <div className="mt-6 p-4 bg-[#88cc14]/20 border border-[#88cc14] rounded-lg text-center">
              <p className="text-[#88cc14] font-bold">🎉 All Complete!</p>
              <p className="text-gray-400 text-xs mt-1">You've mastered the basics!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TerminalRoom;
