/*
 * Configuración del regalo: código, preguntas, respuestas y pistas.
 */
window.REGALO = {
  /*
   * LOS 12 PRIMEROS CARACTERES, ofuscados en base64.
   * Ahora mismo es un código FALSO. El README explica cómo generar el valor real.
   * Ojo: base64 no es cifrado, solo evita que se lean a simple vista.
   * Los 4 últimos caracteres NO se escriben aquí ni en ningún otro archivo.
   */
  codigo: "QUJDREVGR0hKS0xN",

  /*
   * PREGUNTAS POR CATEGORÍAS. Cada categoría es un mundo de 4 preguntas.
   *
   * Opción múltiple: "opciones" + "correcta" (igual que una de las opciones).
   * Escrita:         "respuestas" (la primera es la que se enseña; todas valen).
   *                  No importan mayúsculas, tildes, espacios, guiones,
   *                  ni empezar por "un", "una", "el", "la"...
   */
  categorias: [
    {
      nombre: "Videojuegos",
      tema: "arcade",
      entrada: "Cuatro preguntas para un gamer de verdad.",
      preguntas: [
        {
          texto: "En Fortnite, ¿cuál es el orden de las armas, de peor a mejor?",
          opciones: ["Gris, azul, verde, morado, dorado", "Gris, verde, morado, azul, dorado", "Gris, verde, azul, morado, dorado", "Verde, gris, morado, azul, dorado"],
          correcta: "Gris, verde, azul, morado, dorado",
          pista: "El azul va justo en medio."
        },
        {
          texto: "En Fortnite se construye con tres materiales. ¿Cuál aguanta más daño cuando está terminado?",
          respuestas: ["Metal", "el de metal", "acero", "hierro"],
          pista: "También es el que más tarda en construirse."
        },
        {
          texto: "En Minecraft, ¿de qué tiene que ser tu pico, como mínimo, para conseguir obsidiana?",
          respuestas: ["Diamante", "diamantes", "de diamante", "pico de diamante"],
          pista: "Es azul clarito y está muy, muy abajo."
        },
        {
          texto: "En Minecraft, ¿cuál es el mínimo de bloques de obsidiana para hacer un portal al Nether?",
          opciones: ["8", "10", "12", "14"],
          correcta: "10",
          pista: "Las esquinas no hacen falta."
        }
      ]
    },
    {
      nombre: "Acertijos",
      tema: "cueva",
      entrada: "Aquí no gana el más rápido. Gana el que piensa.",
      preguntas: [
        {
          texto: "Tengo ciudades sin casas, ríos sin agua y bosques sin árboles. ¿Qué soy?",
          respuestas: ["Mapa", "mapas", "mapamundi", "mapa del mundo", "plano"],
          pista: "Los piratas marcan una X en mí."
        },
        {
          texto: "Cuanto más le quitas, más grande se hace. ¿Qué es?",
          respuestas: ["Agujero", "hoyo", "hueco"],
          pista: "Un topo hace muchos."
        },
        {
          texto: "Un caracol sube por un pozo de 5 metros. De día sube 3 y de noche resbala 2. ¿Qué día llega arriba?",
          opciones: ["El día 2", "El día 3", "El día 4", "El día 5"],
          correcta: "El día 3",
          pista: "El día que llega arriba ya no resbala."
        },
        {
          texto: "En una carrera adelantas al que va segundo. ¿En qué puesto te pones?",
          opciones: ["Primero", "Segundo", "Tercero", "Último"],
          correcta: "Segundo",
          pista: "Ocupas su sitio, y aún queda alguien delante."
        }
      ]
    },
    {
      nombre: "Cosas nuestras",
      tema: "dojo",
      entrada: "Esto solo lo sabe alguien como tú.",
      preguntas: [
        {
          texto: "¿Qué fenómeno de la naturaleza eres cuando entras en una habitación?",
          respuestas: ["Terremoto", "terremotos", "seísmo", "sismo"],
          pista: "Hace temblar el suelo."
        },
        {
          texto: "Ordena estas letras y descubre cómo es Mark: S O M I T R E F I U",
          respuestas: ["Fuertísimo"],
          pista: "Es una sola palabra y empieza por FUER…"
        },
        {
          texto: "Ya casi le ganas a Aaron en BJJ. ¿Qué país se esconde en la B?",
          opciones: ["Bélgica", "Bolivia", "Brasil", "Bulgaria"],
          correcta: "Brasil",
          pista: "Su bandera es verde y amarilla."
        },
        {
          texto: "Última pregunta. Descifra qué tienes que hacer un poquito más para subir de nivel: R A I D U T S E",
          respuestas: ["Estudiar", "estudiar más", "estudiar un poquito más", "estudiar un poco más"],
          pista: "Léelo de derecha a izquierda."
        }
      ]
    }
  ]
};
