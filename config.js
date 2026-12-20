const config = {
  region: "US",
  community: { Facebook: "", Telegram: "", Discord: "" },
  adUrl: "https://www.google.com/",
  templates: {
    movie: "https://web.nxsha.app/embed/movie/{id}",
    tv: "https://web.nxsha.app/embed/tv/{id}/{season}/{episode}",
  },
  servers: Array.from({ length: 6 }, () => ({})),
  contact: "",
};
