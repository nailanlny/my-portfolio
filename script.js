// Mobile Menu Toggle
const btn = document.getElementById('menu-btn');
const menu = document.getElementById('menu');

if (btn && menu) {
  btn.addEventListener('click', () => {
    menu.classList.toggle('active');
  });
}

// Close mobile menu when a link is clicked
if (menu) {
  const menuLinks = menu.querySelectorAll('a');
  menuLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (menu.classList.contains('active') && window.innerWidth < 768) {
        menu.classList.remove('active');
      }
    });
  });
}

// Sticky Header - Changes style when scrolling past hero section
const navbar = document.getElementById('navbar');
const heroSection = document.getElementById('home');

function updateNavbar() {
  if (!navbar || !heroSection) return;

  const heroBottom = heroSection.offsetTop + heroSection.offsetHeight;

  if (window.scrollY >= heroBottom - 80) {
    navbar.classList.remove('navbar-hero');
    navbar.classList.add('navbar-scrolled');
  } else {
    navbar.classList.remove('navbar-scrolled');
    navbar.classList.add('navbar-hero');
  }
}

window.addEventListener('scroll', updateNavbar);
window.addEventListener('load', updateNavbar);

// Experience Tabs Interaction with smooth transition
const tabs = document.querySelectorAll('.exp-tab');
const panels = document.querySelectorAll('.exp-panel');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    // Remove active from all tabs
    tabs.forEach(t => {
      t.classList.remove('active');
    });

    // Fade out current panel
    panels.forEach(p => {
      if (p.classList.contains('active')) {
        p.style.opacity = '0';
        p.style.transform = 'translateY(10px)';
        setTimeout(() => {
          p.classList.remove('active');
          p.style.opacity = '';
          p.style.transform = '';
        }, 200);
      }
    });

    // Add active to clicked tab
    tab.classList.add('active');

    // Show corresponding panel with animation
    const targetPanel = document.getElementById("exp-" + tab.dataset.exp);
    if (targetPanel) {
      setTimeout(() => {
        targetPanel.classList.add('active');
        targetPanel.style.opacity = '0';
        targetPanel.style.transform = 'translateY(10px)';

        // Trigger reflow
        targetPanel.offsetHeight;

        targetPanel.style.transition = 'all 0.3s ease';
        targetPanel.style.opacity = '1';
        targetPanel.style.transform = 'translateY(0)';
      }, 200);
    }
  });
});

// Enhanced Scroll Reveal Animation with staggered children
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');

      // Stagger animation for project cards within the section
      const projectCards = entry.target.querySelectorAll('.project-card');
      projectCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        setTimeout(() => {
          card.style.transition = 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        }, 100 * index);
      });

      // Stagger animation for about text paragraphs
      const aboutParagraphs = entry.target.querySelectorAll('.about-text p');
      aboutParagraphs.forEach((p, index) => {
        p.style.opacity = '0';
        p.style.transform = 'translateY(20px)';
        setTimeout(() => {
          p.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
          p.style.opacity = '1';
          p.style.transform = 'translateY(0)';
        }, 150 * index);
      });

      observer.unobserve(entry.target);
    }
  });
}, {
  root: null,
  threshold: 0.01,
  rootMargin: "0px"
});

revealElements.forEach(el => revealObserver.observe(el));

// Profile Photo - Smooth grayscale to color transition
const profilePhoto = document.getElementById('profile-photo');
if (profilePhoto) {
  profilePhoto.style.transition = 'filter 0.5s ease';
  profilePhoto.addEventListener('mouseenter', () => {
    profilePhoto.style.filter = 'grayscale(0%)';
  }, { once: true });
}

// Add subtle parallax effect to hero section on mouse move
const heroContent = document.querySelector('.hero-section');
if (heroContent && window.innerWidth > 768) {
  document.addEventListener('mousemove', (e) => {
    const mouseX = (e.clientX / window.innerWidth - 0.5) * 10;
    const mouseY = (e.clientY / window.innerHeight - 0.5) * 10;

    const heroImage = document.querySelector('.hero-image');
    if (heroImage) {
      heroImage.style.transform = `translate(${mouseX * 0.3}px, ${mouseY * 0.3}px)`;
    }
  });
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      const headerOffset = 80;
      const elementPosition = target.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  });
});

// Add loading animation class removal
window.addEventListener('load', () => {
  document.body.classList.add('loaded');
});

// Stagger items inside each section once it is revealed
document.querySelectorAll('.reveal').forEach(sec => {
  sec.querySelectorAll('.about-simple p, .exp-tab, .pj-row, .px-subtitle').forEach((el, i) => {
    el.classList.add('stagger');
    el.style.setProperty('--i', i);
  });
});

// Project gallery: filter, search, show all, and a detail dialog
const gItems = [...document.querySelectorAll('.g-item')];
const projectDialog = document.getElementById('project-dialog');
if (gItems.length && projectDialog) {
  const LIMIT = 6;
  const chips = [...document.querySelectorAll('.g-chip')];
  const search = document.getElementById('g-search');
  const count = document.getElementById('g-count');
  const toggle = document.getElementById('g-toggle');
  const empty = document.querySelector('.g-empty');
  let filter = 'all';
  let expanded = false;
  let matches = gItems;

  const render = () => {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    matches = gItems.filter(item =>
      (filter === 'all' || item.dataset.cat.split(' ').includes(filter)) &&
      words.every(w => (item.textContent + ' ' + item.dataset.cat).toLowerCase().includes(w)));
    const browsing = filter === 'all' && !words.length;
    const shown = browsing && !expanded ? matches.slice(0, LIMIT) : matches;
    gItems.forEach(item => { item.hidden = !shown.includes(item); });
    count.textContent = `${shown.length} of ${gItems.length} projects`;
    toggle.hidden = !browsing;
    toggle.textContent = expanded ? 'Show fewer −' : 'Show all projects +';
    empty.hidden = matches.length > 0;
  };

  chips.forEach(chip => chip.addEventListener('click', () => {
    filter = chip.dataset.filter;
    chips.forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
    render();
  }));
  search.addEventListener('input', render);
  toggle.addEventListener('click', () => { expanded = !expanded; render(); });
  render();

  const dialogImg = projectDialog.querySelector('.g-dialog-img');
  let current = 0;
  const showProject = (index) => {
    current = (index + matches.length) % matches.length;
    const item = matches[current];
    const img = item.querySelector('.g-img');
    const shots = [{ src: img.getAttribute('src'), alt: img.alt }];
    if (item.dataset.shots) {
      item.dataset.shots.split(';').forEach(s => { const [src, alt] = s.split('|'); shots.push({ src, alt }); });
    }
    const thumbs = projectDialog.querySelector('.g-thumbs');
    const pick = (n) => {
      dialogImg.src = shots[n].src;
      dialogImg.alt = shots[n].alt;
      [...thumbs.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    };
    thumbs.hidden = shots.length < 2;
    thumbs.replaceChildren(...(shots.length < 2 ? [] : shots.map((shot, n) => {
      const b = document.createElement('button');
      const t = document.createElement('img');
      b.type = 'button';
      b.setAttribute('aria-label', shot.alt);
      t.src = shot.src;
      t.alt = '';
      b.append(t);
      b.addEventListener('click', () => pick(n));
      return b;
    })));
    pick(0);
    projectDialog.querySelector('#g-dialog-title').textContent = item.querySelector('.g-t').textContent;
    projectDialog.querySelector('.g-tags').innerHTML = item.querySelector('.g-tags').innerHTML;
    const more = projectDialog.querySelector('.g-dialog-more');
    more.innerHTML = item.querySelector('.g-more').innerHTML;
    const links = item.querySelector('.g-links').cloneNode(true);
    links.querySelector('.g-open').remove();
    if (links.children.length) more.append(links);
    projectDialog.scrollTop = 0;
  };

  gItems.forEach(item => item.querySelectorAll('.g-card, .g-open').forEach(btn => btn.addEventListener('click', () => {
    showProject(matches.indexOf(item));
    projectDialog.showModal();
  })));
  projectDialog.querySelector('.g-close').addEventListener('click', () => projectDialog.close());
  projectDialog.querySelector('.g-prev').addEventListener('click', () => showProject(current - 1));
  projectDialog.querySelector('.g-next').addEventListener('click', () => showProject(current + 1));
  projectDialog.addEventListener('click', (e) => { if (e.target === projectDialog) projectDialog.close(); });
  projectDialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') showProject(current - 1);
    if (e.key === 'ArrowRight') showProject(current + 1);
  });
}

// CV preview: opens the page image first, the PDF downloads only on request
const cvDialog = document.getElementById('cv-dialog');
if (cvDialog) {
  document.querySelectorAll('[data-cv-preview]').forEach(link => link.addEventListener('click', (e) => {
    e.preventDefault();
    const img = cvDialog.querySelector('img');
    if (!img.src) img.src = img.dataset.src;
    cvDialog.showModal();
    cvDialog.scrollTop = 0;
  }));
  cvDialog.querySelector('.g-close').addEventListener('click', () => cvDialog.close());
  cvDialog.addEventListener('click', (e) => { if (e.target === cvDialog) cvDialog.close(); });
}

// Music: one click plays the official YouTube video in a small bar; Details enlarges it
const music = document.getElementById('music');
if (music) {
  const MUSIC_ID = 'XUGvHFKbnJ4';
  const musicBtn = document.getElementById('music-btn');
  const musicMore = document.getElementById('music-more');
  const setMusic = (state) => {
    const frame = music.querySelector('.music-frame');
    if (state === 'off') {
      frame.replaceChildren();
    } else if (!frame.firstChild) {
      const iframe = document.createElement('iframe');
      iframe.title = 'Mai Kuraki music video on YouTube';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.src = `https://www.youtube-nocookie.com/embed/${MUSIC_ID}?autoplay=1&loop=1&playlist=${MUSIC_ID}&playsinline=1`;
      frame.append(iframe);
    }
    music.dataset.state = state;
    music.querySelector('.music-drawer').inert = state !== 'full';
    musicBtn.setAttribute('aria-label', state === 'off' ? 'Play music' : 'Stop music');
    musicBtn.querySelector('span').textContent = state === 'off' ? 'Music' : 'Stop';
    musicMore.setAttribute('aria-expanded', String(state === 'full'));
    musicMore.textContent = state === 'full' ? 'Minimize' : 'Details';
  };
  music.querySelector('.music-drawer').inert = true;
  // Phone browsers block autoplay with sound inside embeds, so show the player there: it can be tapped directly
  const phone = window.matchMedia('(max-width: 640px)');
  musicBtn.addEventListener('click', () => setMusic(music.dataset.state !== 'off' ? 'off' : phone.matches ? 'full' : 'mini'));
  musicMore.addEventListener('click', () => setMusic(music.dataset.state === 'full' ? 'mini' : 'full'));
}
