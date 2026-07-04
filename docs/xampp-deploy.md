# Probar Oraculo Web con XAMPP

Este proyecto es Next.js, no PHP estatico. XAMPP/Apache no puede ejecutar las rutas
`app/`, las APIs de `app/api/` ni las sesiones por si solo. Para probarlo en internet,
usa Apache como proxy hacia el servidor Next.js.

## Backup frontend

Backup creado en:

```text
C:\Users\Facundo\Desktop\oraculo-web-main\backups
```

Cada backup queda como carpeta y como `.zip`.

## Opcion recomendada: Apache proxy a Next.js

1. Instalar dependencias si faltan:

```powershell
npm.cmd install
```

2. Levantar Next.js localmente:

```powershell
npm.cmd run dev
```

Para modo produccion:

```powershell
npm.cmd run build
npm.cmd run start -- -p 3000
```

3. Activar modulos de Apache en XAMPP.

En `C:\xampp\apache\conf\httpd.conf`, verificar que estas lineas no tengan `#`:

```apache
LoadModule proxy_module modules/mod_proxy.so
LoadModule proxy_http_module modules/mod_proxy_http.so
LoadModule headers_module modules/mod_headers.so
```

4. Agregar un VirtualHost o bloque proxy.

Ejemplo para un dominio apuntando a tu PC/servidor:

```apache
<VirtualHost *:80>
    ServerName oraculoprueba.local

    ProxyPreserveHost On
    ProxyPass / http://127.0.0.1:3000/
    ProxyPassReverse / http://127.0.0.1:3000/

    RequestHeader set X-Forwarded-Proto "http"
</VirtualHost>
```

5. Reiniciar Apache desde XAMPP Control Panel.

6. Abrir:

```text
http://oraculoprueba.local
```

Si no usas dominio local, puedes entrar por:

```text
http://localhost
```

si el proxy esta montado sobre el VirtualHost principal.

## Para probar desde internet

Necesitas una de estas opciones:

- Abrir/reenviar el puerto 80 o 443 del router hacia la PC donde corre XAMPP.
- Usar un tunel como Cloudflare Tunnel, ngrok o similar.
- Subirlo a un VPS y correr Next.js con Apache/Nginx como reverse proxy.

## Copiar a htdocs

Puedes copiar el proyecto a:

```text
C:\xampp\htdocs\oraculo-web-main
```

Pero eso solo organiza los archivos. La app sigue necesitando Node.js ejecutando Next.
Apache debe apuntar/proxyear a `http://127.0.0.1:3000`.

## Rutas importantes para probar

```text
/
/mapa
/garaje
/garage
/skins
/patreon
/admin
/admin/login
/admin/skins
```
