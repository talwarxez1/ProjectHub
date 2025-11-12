const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5175;
const SECRET = 'your-secret-key-L2-tech-round';
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());

const readData = () => {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading data.json:', error);
    return { users: [], projects: [] };
  }
};

const writeData = (data) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing data.json:', error);
    return false;
  }
};

let data = readData();
let users = data.users || [];
let projects = data.projects || [];

const reloadData = () => {
  data = readData();
  users = data.users || [];
  projects = data.projects || [];
};


app.use((req, res, next) => {
  const fail = req.query.fail;
  if (fail === '401') {
    return res.status(401).json({ message: 'Unauthorized - Token expired or invalid' });
  }
  if (fail === '403') {
    return res.status(403).json({ message: 'Forbidden - Insufficient permissions' });
  }
  if (fail === '429') {
    return res.status(429).json({ message: 'Too Many Requests - Rate limit exceeded' });
  }
  next();
});


const authMiddleware = (req, res, next) => {
  reloadData(); // Reload users to get latest data
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized - No token provided' });
  }
  
  const token = authHeader.split(' ')[1];
  
  try {
    const decoded = jwt.verify(token, SECRET);
    const user = users.find(u => u.id === decoded.id);
    
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized - User not found' });
    }
    
    req.user = user;
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Forbidden - Invalid or expired token' });
  }
};

app.post('/api/auth/login', (req, res) => {
  reloadData();
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }
  
  const user = users.find(u => u.email === username && u.password === password);
  
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials - Check email and password' });
  }
  
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role }, 
    SECRET, 
    { expiresIn: '24h' }
  );
  
  const { password: _, ...userWithoutPassword } = user;
  
  res.status(200).json({
    accessToken,
    user: userWithoutPassword
  });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const { password, ...userWithoutPassword } = req.user;
  res.status(200).json({ user: userWithoutPassword });
});


app.get('/api/projects', authMiddleware, (req, res) => {
  reloadData(); // Reload projects to get latest data
  const { status, page = 1, pageSize = 10, q } = req.query;
  
  let filtered = [...projects];
  
  if (status) {
    filtered = filtered.filter(p => p.status.toLowerCase() === status.toLowerCase());
  }
  
  // Here , Searching by name or description
  if (q) {
    const query = q.toLowerCase();
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.manager.toLowerCase().includes(query)
    );
  }
  
  // Pagination
  const totalProjects = filtered.length;
  const totalPages = Math.ceil(totalProjects / parseInt(pageSize));
  const currentPage = Math.min(Math.max(1, parseInt(page)), totalPages || 1);
  const startIndex = (currentPage - 1) * parseInt(pageSize);
  const endIndex = startIndex + parseInt(pageSize);
  const paginatedProjects = filtered.slice(startIndex, endIndex);
  
  res.status(200).json({
    projects: paginatedProjects,
    total: totalProjects,
    page: currentPage,
    pageSize: parseInt(pageSize),
    totalPages
  });
});

app.get('/api/projects/:id', authMiddleware, (req, res) => {
  reloadData(); // Reload projects to get latest data
  const projectId = parseInt(req.params.id);
  const project = projects.find(p => p.id === projectId);
  
  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }
  
  res.status(200).json(project);
});

app.post('/api/projects', authMiddleware, (req, res) => {
  if (req.user.role !== 'Manager') {
    return res.status(403).json({ 
      message: 'Forbidden - Only Managers can create projects' 
    });
  }
  
  reloadData();
  const { name, description, status = 'Pending', manager, budget, team = [], priority = 'Medium', deadline, createdAt } = req.body;
  
  if (!name || !description) {
    return res.status(400).json({ message: 'Name and description are required' });
  }

  const newId = projects.length > 0 ? Math.max(...projects.map(p => p.id)) + 1 : 1;
  
  const newProject = {
    id: newId,
    name,
    description,
    status,
    manager: manager || req.user.name,
    createdAt: createdAt || new Date().toISOString().split('T')[0],
    budget: budget || 0,
    team: Array.isArray(team) ? team : [],
    priority,
    deadline: deadline || null
  };
  
  projects.push(newProject);
  
  if (writeData({ users, projects })) {
    res.status(201).json({ 
      message: 'Project created successfully',
      project: newProject 
    });
  } else {
    res.status(500).json({ message: 'Failed to save project' });
  }
});

app.post('/api/projects/:id/approve', authMiddleware, (req, res) => {
  // Check if user is Manager
  if (req.user.role !== 'Manager') {
    return res.status(403).json({ 
      message: 'Forbidden - Only Managers can approve projects' 
    });
  }
  
  reloadData();
  const projectId = parseInt(req.params.id);
  const project = projects.find(p => p.id === projectId);
  
  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }
  
  if (project.status !== 'Pending') {
    return res.status(400).json({ 
      message: `Cannot approve project with status: ${project.status}` 
    });
  }
  
  project.status = 'Active';
  
  if (writeData({ users, projects })) {
    res.status(200).json({ 
      message: 'Project approved successfully',
      project 
    });
  } else {
    res.status(500).json({ message: 'Failed to save project' });
  }
});

//To Start the server: 
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 API Base URL: http://localhost:${PORT}/api`);
  console.log(`\n📝 Test credentials:`);
  console.log(`   Email: vibhor@example.com`);
  console.log(`   Password: LetMeIn1234`);
  console.log(`   Role: Manager\n`);
});