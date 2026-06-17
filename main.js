import './style.css';

// Import images for development (Vite will handle them)
// In a real project, we would put these in the public folder or import them
// For now, we will assume we have placeholder images or will set them dynamically.

document.addEventListener('DOMContentLoaded', () => {
  // Navbar Scroll Effect
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Reveal Animations on Scroll
  const revealElements = document.querySelectorAll('.reveal');
  
  const revealOnScroll = () => {
    const windowHeight = window.innerHeight;
    const elementVisible = 100;
    
    revealElements.forEach((el) => {
      const elementTop = el.getBoundingClientRect().top;
      if (elementTop < windowHeight - elementVisible) {
        el.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', revealOnScroll);
  revealOnScroll(); // Trigger on load

  // Numbers Counter Animation
  const statsSection = document.querySelector('.stats');
  const statNumbers = document.querySelectorAll('.stat-number');
  let hasCounted = false;

  const countUp = () => {
    if (!statsSection) return;
    
    const sectionTop = statsSection.getBoundingClientRect().top;
    const windowHeight = window.innerHeight;

    if (sectionTop < windowHeight - 100 && !hasCounted) {
      hasCounted = true;
      statNumbers.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));
        const duration = 2000; // 2 seconds
        const stepTime = 20; // 20ms per step
        const steps = duration / stepTime;
        const increment = target / steps;
        
        let current = 0;
        const timer = setInterval(() => {
          current += increment;
          if (current >= target) {
            stat.innerText = target + (target > 100 ? '+' : '');
            clearInterval(timer);
          } else {
            stat.innerText = Math.floor(current);
          }
        }, stepTime);
      });
    }
  };

  window.addEventListener('scroll', countUp);
  countUp(); // Trigger if already in view

  // Parallax effect for hero
  const heroImg = document.querySelector('.hero-bg');
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (heroImg && scrolled < window.innerHeight) {
      heroImg.style.transform = `translateY(${scrolled * 0.4}px)`;
    }
  });

  // Projects Filtering and Dynamic Loading
  const filterButtons = document.querySelectorAll('.filter-btn');
  const transformationsSection = document.getElementById('transformations-section');
  
  if (transformationsSection) {
    // Fetch projects from backend
    fetch('/api/projects')
      .then(res => res.json())
      .then(projects => {
        // Build sliders
        const slidersContainer = document.createElement('div');
        slidersContainer.id = 'dynamic-sliders';
        
        projects.forEach((project, index) => {
          const sliderHtml = `
            <div class="comparison-slider category-slider ${index === 0 ? 'active' : ''}" id="slider-${project.id}" style="display: ${index === 0 ? 'block' : 'none'};">
              <img src="${project.after_image_url}" alt="After" class="after-img" />
              <img src="${project.before_image_url}" alt="Before" class="before-img" id="before-img-${project.id}" />
              <div class="slider-handle" id="slider-handle-${project.id}"></div>
              <input type="range" min="0" max="100" value="50" class="slider-input" data-category="${project.category}" />
              <div class="slider-label before">Before</div>
              <div class="slider-label after">After</div>
              <div style="position:absolute; bottom:20px; left:50%; transform:translateX(-50%); background:rgba(0,0,0,0.7); color:white; padding:5px 15px; border-radius:20px; z-index:3;">${project.title}</div>
            </div>
          `;
          slidersContainer.innerHTML += sliderHtml;
        });
        
        transformationsSection.appendChild(slidersContainer);

        // Re-initialize slider logic for dynamic elements
        const categorySliders = document.querySelectorAll('.category-slider');
        categorySliders.forEach(slider => {
          const input = slider.querySelector('.slider-input');
          const handle = slider.querySelector('.slider-handle');
          const beforeImg = slider.querySelector('.before-img');
          
          if (input && handle && beforeImg) {
            input.addEventListener('input', (e) => {
              const sliderValue = e.target.value;
              handle.style.left = `${sliderValue}%`;
              beforeImg.style.clipPath = `inset(0 ${100 - sliderValue}% 0 0)`;
            });
          }
        });

        // Filter Logic
        if (filterButtons.length > 0) {
          filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
              // Remove active class
              filterButtons.forEach(b => {
                b.classList.remove('active');
                b.style.color = '#666';
                b.style.borderColor = '#ddd';
              });
              
              btn.classList.add('active');
              btn.style.color = 'var(--color-primary)';
              btn.style.borderColor = 'var(--color-primary)';

              const filterValue = btn.getAttribute('data-filter');

              // Filter Sliders
              let foundFirst = false;
              categorySliders.forEach(slider => {
                const input = slider.querySelector('.slider-input');
                const cat = input.getAttribute('data-category');
                if (filterValue === 'all' || cat === filterValue) {
                  if (!foundFirst) {
                    slider.style.display = 'block';
                    foundFirst = true;
                  } else {
                    slider.style.display = 'none'; // only show one slider at a time
                  }
                } else {
                  slider.style.display = 'none';
                }
              });
              
              // Filter Grid items
              const portfolioItems = document.querySelectorAll('.portfolio-item');
              portfolioItems.forEach(item => {
                if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
                  item.style.display = 'block';
                  setTimeout(() => { item.style.opacity = '1'; item.style.transform = 'scale(1)'; }, 50);
                } else {
                  item.style.opacity = '0';
                  item.style.transform = 'scale(0.8)';
                  setTimeout(() => { item.style.display = 'none'; }, 400);
                }
              });
            });
          });
        }
      })
      .catch(err => console.error('Error loading projects:', err));
  }
});
