
class BlogManager {
  constructor() {
    this.postsContainer = document.getElementById('postsContainer');
    this.blogList = document.getElementById('blogList');
    this.singlePost = document.getElementById('singlePost');
    this.postContent = document.getElementById('postContent');

    const urlParams = new URLSearchParams(window.location.search);
    this.currentPost = urlParams.get('post');

    if (this.currentPost) {
      this.loadSinglePost(this.currentPost);
    } else {
      this.loadAllPosts();
    }
  }

  async loadAllPosts() {
    try {
      const posts = await this.fetchPostsList();

      if (posts.length === 0) {
        this.postsContainer.innerHTML = `
                    <div class="no-posts">
                        <p>No blog posts yet.</p>
                        <p>Create a folder in content/blog/ to get started!</p>
                    </div>
                `;
        return;
      }

      const postsHTML = await Promise.all(
        posts.map(post => this.renderPostPreview(post))
      );

      this.postsContainer.innerHTML = postsHTML.join('');
    } catch (error) {
      this.postsContainer.innerHTML = `
                <div class="error">Error loading posts: ${error.message}</div>
            `;
    }
  }

  async fetchPostsList() {
    const response = await fetch(CONFIG.paths.content.blog + 'index.json');
    const data = await response.json();

    return data.posts.sort((a, b) => {
      return new Date(b.date) - new Date(a.date);
    });
  }

  async renderPostPreview(postInfo) {
    const meta = await this.fetchPostMeta(postInfo.folder);

    return `
            <div class="blog-post-item">
                <h2><a href="blog.html?post=${postInfo.folder}">${meta.title}</a></h2>
                <div class="post-meta">
                    <span class="post-date">📅 ${this.formatDate(meta.date)}</span>
                    ${meta.tags ? `<span class="post-tag-count">🏷️ ${meta.tags.length} tags</span>` : ''}
                </div>
                <div class="post-excerpt">${meta.excerpt}</div>
                ${this.renderTags(meta.tags)}
                <a href="blog.html?post=${postInfo.folder}" class="read-more">read more →</a>
            </div>
        `;
  }

  async loadSinglePost(postFolder) {
    try {
      // Hide list, show single post
      this.blogList.style.display = 'none';
      this.singlePost.style.display = 'block';

      const meta = await this.fetchPostMeta(postFolder);
      const content = await this.fetchPostContent(postFolder);

      const headerImage = `${CONFIG.paths.content.blog}${postFolder}/header.jpg`;

      this.postContent.innerHTML = `
                <img src="${headerImage}" alt="${meta.title}" class="post-header-image" 
                     onerror="this.style.display='none'">
                <div class="post-header">
                    <h1 class="post-title">${meta.title}</h1>
                    <div class="post-full-meta">
                        <span>📅 ${this.formatDate(meta.date)}</span>
                    </div>
                    ${this.renderTags(meta.tags)}
                </div>
                <div class="post-content">
                    ${marked.parse(content)}
                </div>
            `;

      document.title = `${meta.title} - [ digitalCanine ]`;
    } catch (error) {
      this.postContent.innerHTML = `
                <div class="error">
                    <h2>Post not found</h2>
                    <p>The blog post "${postFolder}" could not be loaded.</p>
                    <p>Error: ${error.message}</p>
                </div>
            `;
    }
  }

  async fetchPostMeta(folder) {
    const response = await fetch(`${CONFIG.paths.content.blog}${folder}/meta.json`);
    if (!response.ok) throw new Error('Could not load post metadata');
    return await response.json();
  }

  async fetchPostContent(folder) {
    const response = await fetch(`${CONFIG.paths.content.blog}${folder}/post.md`);
    if (!response.ok) throw new Error('Could not load post content');
    return await response.text();
  }

  renderTags(tags) {
    if (!tags || tags.length === 0) return '';

    return `
            <div class="post-tags">
                ${tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
            </div>
        `;
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new BlogManager();
});
