const CONFIG = {
  siteName: "[ digitalCanine ]",
  github: "digitalcanine",
  contact: {
    email: 'digitalcanine@onionmail.org',
    github: 'https://github.com/digitalcanine',
    discord: '@digitalCanine',
    signal: 'digitalcanine.01',
    pgp: null
  },
  paths: {
    images: {
      homepage: './images/homepage/',
      blog: './images/blog/',
      about: './images/about/',
      archive: './images/archive/',
      misc: './images/misc/'
    },
    content: {
      blog: './content/blog/',
      projects: './content/projects/',
      archive: './content/archive/'
    },
    data: {
      webrings: './data/webrings.json',
      about: './data/about.md'
    }
  },

  homepage: {
    randomImageInterval: 10000,
    showLatestPosts: 3,
    showCurrentProject: true
  },


  blog: {
    postsPerPage: 10,
    excerptLength: 200,
    dateFormat: 'YYYY-MM-DD'
  },

  projects: {
    autoFetchGithub: true,
    cacheTime: 3600000
  },

  features: {
    enableComments: false,
    enableSearch: false,
    enableRSS: false
  }
};

CONFIG.getPath = function (category, subcategory) {
  if (subcategory) {
    return this.paths[category][subcategory];
  }
  return this.paths[category];
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
