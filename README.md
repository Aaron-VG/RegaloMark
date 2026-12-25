# El regalo de Mark

Un cuestionario con ahorcado y minijuegos que destapa, casilla a casilla, los 12 primeros caracteres de un código de regalo. Los 4 últimos los tiene Aaron.

HTML, CSS y JavaScript puros: sin dependencias ni compilación. Para probarlo, abre `index.html` en el navegador.

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html` | Estructura de la página |
| `styles.css` | Aspecto |
| `app.js` | Lógica, gráficos y minijuegos |
| `config.js` | Código ofuscado y preguntas por categorías, con respuestas y pistas |

## Poner el código real

El código que viene puesto es **falso** (`ABCD-EFGH-JKLM`).

1. Ejecuta uno de estos comandos **en tu ordenador**. Te pedirá los 12 primeros caracteres, sin guiones ni espacios. Si no son exactamente 12 letras o números, los rechaza.

   **Mac o Linux** (Terminal):

   ```bash
   bash -c 'read -r -p "12 primeros caracteres: " c; c=$(printf %s "$c" | tr a-z A-Z); if [[ $c =~ ^[A-Z0-9]{12}$ ]]; then printf %s "$c" | base64; else echo "ERROR: tienen que ser exactamente 12 letras o números, sin guiones ni espacios"; exit 1; fi'
   ```

   **Windows** (PowerShell):

   ```powershell
   $c = (Read-Host "12 primeros caracteres").ToUpperInvariant(); if ($c -cmatch '\A[A-Z0-9]{12}\z') { [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes($c)) } else { Write-Host "ERROR: tienen que ser exactamente 12 letras o números, sin guiones ni espacios" }
   ```

2. Copia el resultado (16 letras y números) y pégalo en `config.js`, entre las comillas de esta línea:

   ```js
   codigo: "QUJDREVGR0hKS0xN",
   ```

3. Abre la página y comprueba que el juego arranca.

## Esto no es cifrado

El valor de `config.js` está en base64. Solo evita que los caracteres se lean a simple vista: **cualquiera que abra el repositorio puede descifrarlos en segundos**. Las respuestas también están a la vista en ese archivo.

Lo que protege el regalo son los 4 últimos caracteres. No los escribas nunca en un archivo, un commit, una incidencia ni un mensaje. Git guarda el historial: borrar algo después no lo hace desaparecer.

La página no guarda, envía ni valida esos 4 caracteres. En `localStorage` solo queda por dónde va la partida.

## Publicar en GitHub Pages

En el repositorio: **Settings → Pages → Build and deployment → Deploy from a branch**, elige la rama `main` y la carpeta `/ (root)`, y guarda. En un par de minutos estará en `https://TU-USUARIO.github.io/regalo-mark/`.

La etiqueta `noindex` pide a los buscadores que no muestren la página, pero cualquiera con el enlace puede abrirla.
