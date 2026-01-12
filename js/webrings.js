
class WebringsManager {
  constructor() {
    this.container = document.getElementById('webringsContainer');
    this.loadWebrings();
  }

  async loadWebrings() {
    try {
      const response = await fetch('./data/webrings.json');
      if (!response.ok) throw new Error('Could not load webrings');

      const data = await response.json();

      if (!data.webrings || data.webrings.length === 0) {
        this.container.innerHTML = `
                    <div class="no-webrings">
                        <p>No webrings yet.</p>
                        <p>Add some to data/webrings.json to join the indie web!</p>
                    </div>
                `;
        return;
      }

      const webringsHTML = await Promise.all(
        data.webrings.map(ring => this.loadWebring(ring))
      );

      this.container.innerHTML = webringsHTML.join('');
    } catch (error) {
      this.container.innerHTML = `
                <div class="error">
                    <p>Error loading webrings: ${error.message}</p>
                    <p>Make sure data/webrings.json exists!</p>
                </div>
            `;
    }
  }

  async loadWebring(ring) {
    try {
      if (ring.dataFile) {
        const response = await fetch(ring.dataFile);
        if (!response.ok) throw new Error('Could not load webring data');

        const sites = await response.json();
        return this.renderWebring(ring, sites);
      } else {
        return this.renderWebring(ring, ring.sites || []);
      }
    } catch (error) {
      return `
        <div class="webring">
          <div class="webring-header">
            <h2 class="webring-name">${ring.name}</h2>
          </div>
          <div class="error">Could not load sites for this webring</div>
        </div>
      `;
    }
  }

  renderWebring(ring, sites) {
    const sitesHTML = sites && sites.length > 0
      ? `<div class="sites-grid">
                ${sites.map(site => `
                    <a href="${site.url}" target="_blank" class="site-card" rel="noopener" title="${site.url}">
                        <img src="${site.thumb}" alt="${site.url}" loading="lazy" />
                    </a>
                `).join('')}
               </div>`
      : '<p style="color: var(--subtle); font-style: italic;">No sites listed yet</p>';

    return `
            <div class="webring">
                <div class="webring-header">
                    <h2 class="webring-name">${ring.name}</h2>
                    ${ring.url ? `<a href="${ring.url}" target="_blank" class="webring-link" rel="noopener">visit webring</a>` : ''}
                </div>
                
                ${ring.description ? `<div class="webring-description">${ring.description}</div>` : ''}
                
                <div class="sites-count">${sites.length} sites in this ring</div>
                
                ${sitesHTML}
            </div>
        `;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new WebringsManager();
});
