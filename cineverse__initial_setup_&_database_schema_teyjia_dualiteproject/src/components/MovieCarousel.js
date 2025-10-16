import Swiper from 'swiper';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import MovieCard from './MovieCard';

const MovieCarousel = {
  render: (id, title) => {
    return `
      <section class="movie-carousel">
        <h2 class="section-title">${title}</h2>
        <div id="swiper-${id}" class="swiper-container">
          <div class="swiper-wrapper">
            <!-- Movie cards will be injected here -->
          </div>
          <div class="swiper-button-next"></div>
          <div class="swiper-button-prev"></div>
        </div>
      </section>
    `;
  },
  afterRender: async (id, movies) => {
    const swiperWrapper = document.querySelector(`#swiper-${id} .swiper-wrapper`);
    if (swiperWrapper) {
      swiperWrapper.innerHTML = movies.map(movie => `
        <div class="swiper-slide">${MovieCard(movie)}</div>
      `).join('');
    }

    new Swiper(`#swiper-${id}`, {
      modules: [Navigation],
      slidesPerView: 'auto',
      spaceBetween: 20,
      navigation: {
        nextEl: `#swiper-${id} .swiper-button-next`,
        prevEl: `#swiper-${id} .swiper-button-prev`,
      },
      breakpoints: {
        640: {
          slidesPerView: 2,
          spaceBetween: 20,
        },
        768: {
          slidesPerView: 3,
          spaceBetween: 30,
        },
        1024: {
          slidesPerView: 4,
          spaceBetween: 30,
        },
        1200: {
          slidesPerView: 5,
          spaceBetween: 30,
        },
      }
    });
  }
};

export default MovieCarousel;
