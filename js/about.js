
class AboutManager {
  constructor() {
    this.aboutContent = document.getElementById('aboutContent');
    this.galleryContainer = document.getElementById('galleryContainer');
    this.contactLinks = document.getElementById('contactLinks');

    this.loadContent();
    this.loadGallery();
    this.loadContactLinks();
  }

  async loadContent() {
    try {
      const response = await fetch('./data/about.md');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const markdown = await response.text();

      if (!markdown || markdown.trim().length === 0) {
        throw new Error('Empty content');
      }

      this.aboutContent.innerHTML = marked.parse(markdown);
    } catch (error) {
      console.error('Error loading about content:', error);
      this.aboutContent.innerHTML = `
                <div class="error">
                    <h2>Could not load about content</h2>
                    <p>Make sure <code>data/about.md</code> exists in the correct location!</p>
                    <p>Error details: ${error.message}</p>
                    <br>
                    <p>Expected path: <code>${window.location.origin}/data/about.md</code></p>
                </div>
            `;
    }
  }

  async loadGallery() {
    try {
      const response = await fetch('./images/about/images.json');
      if (!response.ok) throw new Error('No gallery');

      const data = await response.json();

      if (!data.images || data.images.length === 0) {
        this.galleryContainer.innerHTML = '<div class="no-gallery">No images yet. Add some to images/about/</div>';
        return;
      }

      this.createLightbox();

      this.galleryContainer.innerHTML = data.images.map((img, index) => `
                <div class="gallery-item" data-index="${index}">
                    <img src="./images/about/${img}" alt="${img}">
                </div>
            `).join('');
      document.querySelectorAll('.gallery-item').forEach(item => {
        item.addEventListener('click', (e) => {
          const index = parseInt(item.dataset.index);
          this.openLightbox(data.images[index]);
        });
      });
    } catch (error) {
      this.galleryContainer.innerHTML = '<div class="no-gallery">No images configured. Create images/about/images.json to add some!</div>';
    }
  }

  createLightbox() {
    if (document.getElementById('lightbox')) return;

    const lightbox = document.createElement('div');
    lightbox.id = 'lightbox';
    lightbox.className = 'lightbox';
    lightbox.innerHTML = `
            <span class="lightbox-close">&times;</span>
            <img src="" alt="">
        `;
    document.body.appendChild(lightbox);

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.className === 'lightbox-close') {
        this.closeLightbox();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeLightbox();
    });
  }

  openLightbox(imageName) {
    const lightbox = document.getElementById('lightbox');
    const img = lightbox.querySelector('img');
    img.src = './images/about/' + imageName;
    img.alt = imageName;
    lightbox.classList.add('active');
  }

  closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.remove('active');
  }

  loadContactLinks() {
    const links = CONFIG.contact || {
      email: 'your@email.com',
      github: 'https://github.com/digitalcanine',
      discord: '@yourusername',
      signal: 'username.01'
    };

    const linkItems = [];

    if (links.email) {
      linkItems.push(`
                <div class="contact-item">
                    <span class="icon">📧</span>
                    <a href="mailto:${links.email}">${links.email}</a>
                </div>
            `);
    }

    if (links.github) {
      linkItems.push(`
                <div class="contact-item">
                    <span class="icon">💻</span>
                    <a href="${links.github}" target="_blank">${links.github}</a>
                </div>
            `);
    }

    if (links.discord) {
      linkItems.push(`
                <div class="contact-item">
                    <span class="icon">💬</span>
                    <span>${links.discord}</span>
                </div>
            `);
    }

    if (links.signal) {
      linkItems.push(`
                <div class="contact-item">
                    <span class="icon">🔒</span>
                    <span>${links.signal}</span>
                </div>
            `);
    }

    if (links.pgp) {
      linkItems.push(`
                <div class="contact-item">
                    <span class="icon">🔑</span>
                    <a href="${links.pgp}" target="_blank">PGP Key</a>
                </div>
            `);
    }

    this.contactLinks.innerHTML = `
            <div class="contact-grid">
                ${linkItems.join('')}
            </div>
        `;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new AboutManager();
});
