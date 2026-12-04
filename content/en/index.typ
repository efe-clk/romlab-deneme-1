#metadata((
  title: "Republic of Makers",
  summary: "A community of people who build things with software and hardware. Our projects, news and links, all in one place.",
  template: "home.html",
  translation_key: "home",
))<frontmatter>

#import "@tfw/web:0.1.0": class

// The home page's "Principles" section; the template places it in its own section.
#class("principles")[
  + *Learn by making* \ Reading is good, building is better. Every project is a lesson.
  + *Open source* \ We share what we make. The code is open to everyone.
  + *Self-hosted* \ Our data stays with us. We host our own services.
  + *Keep it simple* \ A little that works beats a lot that's half-done.
]
