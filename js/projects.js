class ProjectsManager {
  constructor() {
    this.projectsContainer = document.getElementById('projectsContainer');
    this.projectsList = document.getElementById('projectsList');
    this.singleProject = document.getElementById('singleProject');
    this.projectContent = document.getElementById('projectContent');

    const urlParams = new URLSearchParams(window.location.search);
    this.currentProject = urlParams.get('project');

    if (this.currentProject) {
      this.loadSingleProject(this.currentProject);
    } else {
      this.loadAllProjects();
    }
  }

  async loadAllProjects() {
    try {
      const projects = await this.fetchProjectsList();

      if (projects.length === 0) {
        this.projectsContainer.innerHTML = `
          <div class="no-projects">
            <p>No projects yet.</p>
            <p>Create folders in content/projects/ to add your work!</p>
          </div>
        `;
        return;
      }

      const projectsHTML = [];
      for (const proj of projects) {
        try {
          const html = await this.renderProjectCard(proj);
          projectsHTML.push(html);
        } catch (error) {
          console.error(`Error rendering project ${proj.folder}:`, error);
          projectsHTML.push(`
            <div class="project-card">
              <h3>${proj.folder}</h3>
              <p class="error" style="color: var(--color1); font-size: 0.9em;">
                Error loading project: ${error.message}
              </p>
            </div>
          `);
        }
      }

      this.projectsContainer.innerHTML = `
        <div class="projects-grid">
          ${projectsHTML.join('')}
        </div>
      `;
    } catch (error) {
      this.projectsContainer.innerHTML = `
        <div class="error">
          Error loading projects: ${error.message}
          <br><br>
          Make sure content/projects/index.json exists!
        </div>
      `;
    }
  }

  async fetchProjectsList() {
    const response = await fetch(CONFIG.paths.content.projects + 'index.json');
    const data = await response.json();
    return data.projects;
  }

  async renderProjectCard(projectInfo) {
    try {
      const meta = await this.fetchProjectMeta(projectInfo.folder);

      const name = meta.name || projectInfo.folder;
      const description = meta.description || 'No description available';
      const language = meta.language || 'Unknown';

      return `
        <div class="project-card ${projectInfo.featured ? 'featured' : ''}">
          ${projectInfo.featured ? '<div class="featured-badge">⭐ featured</div>' : ''}
          <h3><a href="projects.html?project=${projectInfo.folder}">${name}</a></h3>
          <div class="project-language">💻 ${language}</div>
          <p class="project-description">${description}</p>
          ${this.renderTags(meta.tags)}
          <div class="project-links">
            <a href="projects.html?project=${projectInfo.folder}" class="btn-primary">details</a>
            ${meta.github_url ? `<a href="${meta.github_url}" target="_blank" rel="noopener" class="btn-secondary">github</a>` : ''}
            ${meta.homepage_url ? `<a href="${meta.homepage_url}" target="_blank" rel="noopener" class="btn-secondary">homepage</a>` : ''}
          </div>
        </div>
      `;
    } catch (error) {
      throw new Error(`Missing or invalid meta.json for ${projectInfo.folder}`);
    }
  }

  renderTags(tags) {
    if (!tags || tags.length === 0) return '';

    return `
      <div class="project-tags">
        ${tags.map(tag => `<span class="project-tag">${tag}</span>`).join('')}
      </div>
    `;
  }

  async loadSingleProject(projectFolder) {
    try {
      this.projectsList.style.display = 'none';
      this.singleProject.style.display = 'block';

      const meta = await this.fetchProjectMeta(projectFolder);

      const devlogs = await this.fetchAllDevlogs(projectFolder, meta);

      this.projectContent.innerHTML = this.renderFullProject({
        folder: projectFolder,
        meta,
        devlogs
      });

      const projectName = meta.name || projectFolder;
      document.title = `${projectName} - [ digitalCanine ]`;
    } catch (error) {
      console.error('Error loading project:', error);
      this.projectContent.innerHTML = `
        <div class="error">
          <h2>Project not found</h2>
          <p>The project "${projectFolder}" could not be loaded.</p>
          <p>Error: ${error.message}</p>
          <p>Make sure the project folder and meta.json exist in content/projects/</p>
        </div>
      `;
    }
  }

  async fetchAllDevlogs(folder, meta) {
    const devlogs = [];

    if (meta.devlogs && Array.isArray(meta.devlogs)) {
      for (const devlogFile of meta.devlogs) {
        try {
          const content = await this.fetchDevlog(folder, devlogFile);
          devlogs.push({
            filename: devlogFile,
            content: content
          });
        } catch (error) {
          console.warn(`Could not load ${devlogFile}:`, error);
        }
      }
    } else {
      try {
        const content = await this.fetchDevlog(folder, 'devlog.md');
        devlogs.push({
          filename: 'devlog.md',
          content: content
        });
      } catch (error) {
        console.log('No devlog files found');
      }
    }

    return devlogs;
  }

  renderFullProject(data) {
    const { meta, devlogs } = data;
    const name = meta.name || data.folder;

    return `
      <div class="project-header">
        <h1 class="project-title">${name}</h1>
        <div class="project-meta">
          ${meta.language ? `<span>💻 ${meta.language}</span>` : ''}
          ${meta.tags ? meta.tags.map(tag => `<span class="project-meta-tag">${tag}</span>`).join('') : ''}
        </div>
        <p class="project-lead">${meta.description || ''}</p>
        <div class="project-actions">
          ${meta.github_url ? `<a href="${meta.github_url}" target="_blank" rel="noopener" class="btn-primary">view on github</a>` : ''}
          ${meta.homepage_url ? `<a href="${meta.homepage_url}" target="_blank" rel="noopener" class="btn-secondary">project homepage</a>` : ''}
        </div>
      </div>
      
      ${devlogs.length > 0 ? this.renderDevlogs(devlogs) : ''}
    `;
  }

  renderDevlogs(devlogs) {
    const sortedDevlogs = [...devlogs].reverse();

    return sortedDevlogs.map((devlog, index) => {
      const logNumber = sortedDevlogs.length - index;
      return `
        <div class="devlog-section">
          <h2 class="section-title">dev.log(${logNumber})</h2>
          <div class="devlog-content">
            ${marked.parse(devlog.content)}
          </div>
        </div>
      `;
    }).join('');
  }

  async fetchProjectMeta(folder) {
    try {
      const response = await fetch(`${CONFIG.paths.content.projects}${folder}/meta.json`);
      if (!response.ok) {
        throw new Error(`Could not load project metadata (HTTP ${response.status})`);
      }
      return await response.json();
    } catch (error) {
      console.error(`Error loading meta for ${folder}:`, error);
      throw error;
    }
  }

  async fetchDevlog(folder, filename) {
    const response = await fetch(`${CONFIG.paths.content.projects}${folder}/${filename}`);
    if (!response.ok) throw new Error(`${filename} not available`);
    return await response.text();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new ProjectsManager();
});
