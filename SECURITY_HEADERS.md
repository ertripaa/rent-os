# Cabeceras y despliegue seguro de RENT//OS

RENT//OS es una app estática: `index.html`, `style.css`, `app.js` e `imagenes/`.
La CSP básica va en `<meta>` para que también funcione abriendo el archivo en
local. Las directivas que solo aplica el servidor (`frame-ancestors`, HSTS,
`Permissions-Policy`, etc.) deben añadirse como cabeceras HTTP al publicar por
HTTPS.

> Nota: si algún día se publica con cabeceras HTTP de servidor, `Cross-Origin-Opener-Policy` debe ser `same-origin-allow-popups` (no `same-origin`) para no bloquear la ventana de inicio de sesión de Google Drive.

## CSP de referencia

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'
```

No hay JavaScript de terceros ni fuentes remotas: todo lo que carga la app es
local. La música/la cámara/la geolocalización no se usan.

## Cabeceras recomendadas

```http
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), interest-cohort=()
Cross-Origin-Opener-Policy: same-origin-allow-popups
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Resource-Policy: same-origin
Cache-Control: no-store
X-Robots-Tag: noindex, nofollow, noarchive
```

`Strict-Transport-Security` con `preload` solo debe activarse si todos los
subdominios van a funcionar siempre por HTTPS.

## Caddy (`Caddyfile`)

```caddyfile
midominio.example {
    root * /var/www/rentos
    file_server

    encode gzip

    header {
        Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
        X-Frame-Options "DENY"
        X-Content-Type-Options "nosniff"
        Referrer-Policy "no-referrer"
        Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), interest-cohort=()"
        Cross-Origin-Opener-Policy "same-origin-allow-popups"
        Cross-Origin-Embedder-Policy "require-corp"
        Cross-Origin-Resource-Policy "same-origin"
        Cache-Control "no-store"
        X-Robots-Tag "noindex, nofollow, noarchive"
        Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
    }

    # Segunda barrera de acceso. Cambia el usuario y usa un hash real:
    # caddy hash-password --plaintext 'TU_CONTRASEÑA'
    basic_auth {
        rentos $2a$14$REEMPLAZA_POR_UN_HASH_REAL
    }

    tls {
        protocols tls1.3
    }
}
```

## Nginx

```nginx
server {
    listen 443 ssl http2;
    server_name midominio.example;
    root /var/www/rentos;
    index index.html;

    ssl_certificate     /etc/letsencrypt/live/midominio.example/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/midominio.example/privkey.pem;
    ssl_protocols TLSv1.3;
    ssl_prefer_server_ciphers off;

    # Segunda barrera: htpasswd -c /etc/nginx/rentos.htpasswd rentos
    auth_basic "RENT//OS";
    auth_basic_user_file /etc/nginx/rentos.htpasswd;

    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), interest-cohort=()" always;
    add_header Cross-Origin-Opener-Policy "same-origin-allow-popups" always;
    add_header Cross-Origin-Embedder-Policy "require-corp" always;
    add_header Cross-Origin-Resource-Policy "same-origin" always;
    add_header Cache-Control "no-store" always;
    add_header X-Robots-Tag "noindex, nofollow, noarchive" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'" always;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## Apache / Hostinger (`.htaccess`)

```apache
<IfModule mod_headers.c>
  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
  Header always set X-Frame-Options "DENY"
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "no-referrer"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), interest-cohort=()"
  Header always set Cross-Origin-Opener-Policy "same-origin-allow-popups"
  Header always set Cross-Origin-Embedder-Policy "require-corp"
  Header always set Cross-Origin-Resource-Policy "same-origin"
  Header always set Cache-Control "no-store"
  Header always set X-Robots-Tag "noindex, nofollow, noarchive"
  Header always set Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
</IfModule>

# Segunda barrera de acceso (Hostinger permite proteger directorios desde el panel)
AuthType Basic
AuthName "RENT//OS"
AuthUserFile /home/USUARIO/.htpasswd-rentos
Require valid-user
```

## TLS y Fail2ban

- Fuerza **TLS 1.3** (y 1.2 solo si necesitas navegadores antiguos) y renueva el
  certificado automáticamente (Let's Encrypt / Caddy).
- Añade un *jail* de Fail2ban para los 401 de `basic_auth` y, si expones paneles
  de administración, para sus intentos fallidos.
- No publiques nunca el `.htpasswd`, la clave TLS ni copias `.json` de la app en
  el directorio público.

## Notas

- **`file://`**: abrir `index.html` en local no aplica cabeceras HTTP. La CSP del
  `<meta>` sí se aplica en navegadores modernos; por eso incluye `file:` en las
  directivas de recursos (algunos navegadores no consideran `'self'` equivalente
  al esquema `file:`). En un servidor HTTPS ese esquema no aporta nada y puede
  omitirse.
- **IndexedDB**: la app no usa IndexedDB. Si en el futuro añades una base de
  datos local, debe cifrarse con la misma DEK antes de escribir nada.
- **Cifrado local**: la contraseña de protección es opcional. Con protección
  activa, los datos y copias usan AES-256-GCM con una DEK aleatoria protegida por
  una KEK derivada con PBKDF2-HMAC-SHA256 (600.000 iteraciones por defecto). La
  contraseña no se guarda. Si se pierde y no hay código de recuperación, los
  datos cifrados no se pueden recuperar.
- **WebAuthn**: solo es una verificación de presencia del dispositivo. Sin un
  servidor que valide la firma, no sustituye a la contraseña ni desbloquea la DEK.
- **Basic Auth** no cifra nada por sí misma: es una barrera adicional sobre HTTPS.
- **GitHub Pages** no permite cabeceras HTTP personalizadas. Si lo usas, pon
  Cloudflare (u otro proxy) delante o sirve la app desde Caddy, Nginx o Apache
  para poder aplicar la CSP de cabecera y `frame-ancestors`.
