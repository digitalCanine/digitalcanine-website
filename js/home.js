
class ImageRotator {
  constructor(imageFolder, interval) {
    this.imageFolder = imageFolder;
    this.interval = interval;
    this.images = [];
    this.currentIndex = 0;
    this.imgElement = document.getElementById('randomImage');
  }

  async loadImageList() {
    try {
      const response = await fetch(this.imageFolder + 'images.json');
      const data = await response.json();
      this.images = data.images.map(img => this.imageFolder + img);

      this.shuffleArray(this.images);
    } catch (error) {
      console.log('Could not load images.json, using fallback');
    }

    if (this.images.length > 0) {
      this.showImage(0);
      this.startRotation();
    }
  }

  shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  showImage(index) {
    if (this.images.length === 0) return;

    this.imgElement.classList.add('fade');

    setTimeout(() => {
      this.imgElement.src = this.images[index];
      this.imgElement.classList.remove('fade');
    }, 250);
  }

  startRotation() {
    setInterval(() => {
      this.currentIndex = (this.currentIndex + 1) % this.images.length;

      if (this.currentIndex === 0) {
        this.shuffleArray(this.images);
      }

      this.showImage(this.currentIndex);
    }, this.interval);
  }
}

class BlogPreview {
  constructor(container, count) {
    this.container = container;
    this.count = count;
  }

  async loadPosts() {
    try {
      const posts = await this.fetchBlogList();

      if (posts.length === 0) {
        this.container.innerHTML = '<div class="no-posts">No posts yet. Start writing!</div>';
        return;
      }

      const latestPosts = posts.slice(0, this.count);
      const postElements = await Promise.all(
        latestPosts.map(post => this.renderPost(post))
      );

      this.container.innerHTML = postElements.join('');
    } catch (error) {
      this.container.innerHTML = '<div class="error">Error loading posts: ' + error.message + '</div>';
    }
  }

  async fetchBlogList() {
    try {
      const response = await fetch(CONFIG.paths.content.blog + 'index.json');
      const data = await response.json();
      return data.posts.sort((a, b) => new Date(b.date) - new Date(a.date));
    } catch (error) {
      // Fallback for demo
      return [];
    }
  }

  async renderPost(postInfo) {
    const meta = await this.fetchPostMeta(postInfo.folder);

    return `
            <div class="post-preview">
                <h3><a href="blog.html?post=${postInfo.folder}">${meta.title}</a></h3>
                <div class="post-date">${this.formatDate(meta.date)}</div>
                <div class="post-excerpt">${meta.excerpt}</div>
                ${this.renderTags(meta.tags)}
            </div>
        `;
  }

  async fetchPostMeta(folder) {
    const response = await fetch(`${CONFIG.paths.content.blog}${folder}/meta.json`);
    return await response.json();
  }

  renderTags(tags) {
    if (!tags || tags.length === 0) return '';
    return '<div class="post-tags">' +
      tags.map(tag => `<span class="tag">${tag}</span>`).join('') +
      '</div>';
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}

class ProjectPreview {
  constructor(container) {
    this.container = container;
  }

  async loadCurrentProject() {
    try {
      const response = await fetch(CONFIG.paths.content.projects + 'index.json');
      if (!response.ok) {
        this.container.innerHTML = '<div class="no-project">Create content/projects/index.json to add projects</div>';
        return;
      }

      const data = await response.json();
      const featured = data.projects.find(p => p.featured);

      if (!featured) {
        this.container.innerHTML = '<div class="no-project">No featured project yet. Set "featured": true in index.json</div>';
        return;
      }

      const projectData = await this.fetchProjectData(featured.folder);

      if (!projectData) {
        this.container.innerHTML = '<div class="no-project">Could not load project data</div>';
        return;
      }

      this.container.innerHTML = this.renderProject(projectData, featured.folder);
    } catch (error) {
      console.error('Error loading project:', error);
      this.container.innerHTML = '<div class="no-project">Create content/projects/index.json to add projects</div>';
    }
  }

  async fetchProjectData(folder) {
    try {
      const metaResponse = await fetch(`${CONFIG.paths.content.projects}${folder}/meta.json`);
      if (!metaResponse.ok) {
        console.warn('Could not load project meta');
        return null;
      }
      const meta = await metaResponse.json();

      if (CONFIG.projects.autoFetchGithub && meta.github_repo) {
        const githubData = await this.fetchGitHubData(meta.github_repo);
        if (githubData) {
          return { ...meta, ...githubData, folder };
        }
      }

      return { ...meta, folder };
    } catch (error) {
      console.warn('Error loading project data:', error);
      return null;
    }
  }

  async fetchGitHubData(repo) {
    try {
      const response = await fetch(`https://api.github.com/repos/${CONFIG.github}/${repo}`);
      if (!response.ok) {
        console.warn('GitHub API error:', response.status);
        return null;
      }
      return await response.json();
    } catch (error) {
      console.warn('Could not fetch GitHub data:', error);
      return null;
    }
  }

  renderProject(project, folder) {
    const name = project.name || project.github_repo || folder;
    const description = project.custom_description || project.description || 'No description available';

    return `
            <div class="project-preview">
                <h3><a href="projects.html?project=${folder}">${name}</a></h3>
                <div class="project-meta">
                    ${project.language ? `Language: ${project.language}` : ''}
                </div>
                <div class="project-description">${description}</div>
                ${this.renderStats(project)}
                <div class="project-links">
                    <a href="projects.html?project=${folder}">view details</a>
                    ${project.html_url ? `<a href="${project.html_url}" target="_blank" rel="noopener">github repo</a>` : ''}
                </div>
            </div>
        `;
  }

  renderStats(project) {
    if (!project.stargazers_count) return '';

    return `
            <div class="project-stats">
                <div class="project-stat">⭐ ${project.stargazers_count}</div>
                <div class="project-stat">🍴 ${project.forks_count}</div>
            </div>
        `;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const rotator = new ImageRotator(
    CONFIG.paths.images.homepage,
    CONFIG.homepage.randomImageInterval
  );
  rotator.loadImageList();

  const blogPreview = new BlogPreview(
    document.getElementById('latestPosts'),
    CONFIG.homepage.showLatestPosts
  );
  blogPreview.loadPosts();

  if (CONFIG.homepage.showCurrentProject) {
    const projectPreview = new ProjectPreview(
      document.getElementById('currentProject')
    );
    projectPreview.loadCurrentProject();
  }
});
