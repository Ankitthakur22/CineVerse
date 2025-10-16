const NotFoundPage = {
  render: async () => {
    return `
      <div class="container text-center">
        <h1>404 - Page Not Found</h1>
        <p>Sorry, the page you were looking for doesn't exist.</p>
        <a href="/" data-navigo class="btn mt-2">Go to Homepage</a>
      </div>
    `;
  },
  afterRender: () => {},
};

export default NotFoundPage;
