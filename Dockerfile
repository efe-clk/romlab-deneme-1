# romlab.dev — statik site, Caddy ile sunulur.
# Derleme adımı yok: site/ klasörü olduğu gibi yayınlanır.
# (theme.js depoda derlenmiş hâlde durur; TypeScript'i değiştirirsen önce `npm run build`.)
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY site /srv
EXPOSE 80
