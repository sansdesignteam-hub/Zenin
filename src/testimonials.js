const PEOPLE = [
  {
    quote: '"transformed our online store completely. Sales increased 300% in just three months with their intelligent recommendation system."',
    name: 'Jaydon Siphron', role: 'CTO, Sound Horeg',
    avatar: '/assets/testi/avatar-1.png', logo: '/assets/testi/logo-boltshift.svg', logoW: 13.7, alt: 'Boltshift',
  },
  {
    quote: '"The seamless integration with our existing systems and exceptional customer support made the transition effortless. Best decision we made."',
    name: 'Dulce Carder', role: 'CEO & Co-Founder, Menyala Abangku',
    avatar: '/assets/testi/avatar-2.png', logo: '/assets/testi/logo-lightbox.svg', logoW: 13.4, alt: 'Lightbox', light: true,
  },
  {
    quote: '"Managing inventory across multiple channels used to be a nightmare. Now everything is automated and synchronized perfectly."',
    name: 'Brandon Vetrov', role: 'CEO & Co-Founder, Horeg',
    avatar: '/assets/testi/avatar-3.png', logo: '/assets/testi/logo-spherule.svg', logoW: 13.5, alt: 'Spherule',
  },
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function renderTestimonials(wrapper) {
  // three copies so the centered loop always has cards on both sides
  const list = [...PEOPLE, ...PEOPLE, ...PEOPLE];
  wrapper.innerHTML = list
    .map(
      (p, i) => `
    <div class="swiper-slide" style="width:auto"${i >= PEOPLE.length ? ' aria-hidden="true"' : ''}>
      <article class="t-card">
        <div class="t-card__pattern"><img src="/assets/testi/pattern.svg" alt="" /></div>
        <div class="t-card__top">
          <span class="t-card__avatar"${p.light ? ' style="background:#fff"' : ''}><img src="${p.avatar}" alt="" style="object-position:${p.light ? 'center' : 'bottom'}" /></span>
          <img class="t-card__logo" src="${p.logo}" alt="${p.alt}" style="width:${p.logoW}rem" />
        </div>
        <div class="t-card__body">
          <p class="t-card__quote">${esc(p.quote)}</p>
          <div><p class="t-card__name">${esc(p.name)}</p><p class="t-card__role">${esc(p.role)}</p></div>
        </div>
      </article>
    </div>`,
    )
    .join('');
}
