const MovieCard = (movie) => {
  return `
    <div class="movie-card">
      <img src="${movie.poster_url}" alt="${movie.title}" class="movie-card-poster">
      <div class="movie-card-overlay">
        <h3 class="movie-card-title">${movie.title}</h3>
        <a href="/movie/${movie.id}" data-navigo class="btn">Book Now</a>
      </div>
    </div>
  `;
};

export default MovieCard;
