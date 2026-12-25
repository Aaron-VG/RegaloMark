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
          texto: "¿Cuántos jugadores caben como máximo en una partida normal de Battle Royale de Fortnite?",
          opciones: ["10", "50", "100", "1000"],
          correcta: "100",
          pista: "Es un número de tres cifras."
        },
        {
          texto: "¿Desde qué vehículo colgado de un globo saltas al empezar una partida de Fortnite?",
          respuestas: ["Autobús", "autobús de batalla", "autobús volador", "autobús de la batalla", "bus", "bus de batalla", "bus volador", "battle bus"],
          pista: "Algunos niños van en uno al cole."
        },
        {
          texto: "En Minecraft, ¿qué bicho verde se acerca en silencio y explota?",
          respuestas: ["Creeper", "creepers", "creper", "cripper", "criper", "kreeper", "kriper", "kripper"],
          pista: "Empieza por C y hace «sssss…»"
        },
        {
          texto: "En Fortnite, ¿qué te obliga a ir hacia la zona segura?",
          opciones: ["La marea", "La tormenta", "Un volcán", "La hora de cenar"],
          correcta: "La tormenta",
          pista: "Suele traer rayos y truenos."
        }
      ]
    },
    {
      nombre: "Acertijos",
      tema: "cueva",
      entrada: "Aquí no gana el más rápido. Gana el que piensa.",
      preguntas: [
        {
          texto: "Tengo agujas, pero no sé coser. ¿Qué soy?",
          respuestas: ["Reloj", "reloj de agujas", "reloj de pared", "reloj de pulsera"],
          pista: "Me miras para no llegar tarde."
        },
        {
          texto: "Cuanto más le quitas, más grande se hace. ¿Qué es?",
          respuestas: ["Agujero", "hoyo", "hueco"],
          pista: "Se hace con una pala."
        },
        {
          texto: "¿Qué pesa más?",
          opciones: ["Un kilo de hierro", "Un kilo de plumas", "Pesan lo mismo", "Depende del pájaro"],
          correcta: "Pesan lo mismo",
          pista: "Fíjate bien en la palabra «kilo»."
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
          pista: "Hace temblar el suelo y empieza por T."
        },
        {
          texto: "¿Cómo de fuerte es Mark?",
          opciones: ["Flojillo", "Normalito", "Fuertecillo", "Fuertísimo"],
          correcta: "Fuertísimo",
          pista: "Piensa a lo grande."
        },
        {
          texto: "¿En qué deporte ya casi le ganas a Aaron?",
          respuestas: ["BJJ", "jiu-jitsu", "jiu-jitsu brasileño", "brazilian jiu-jitsu", "jujitsu", "ju-jitsu", "jiu-jitzu", "yiu-yitsu"],
          pista: "Se lucha en un tatami. Son tres letras: B _ J."
        },
        {
          texto: "Última pregunta: ¿qué tienes que hacer un poquito más para subir de nivel?",
          opciones: ["Dormir 23 horas", "Comer chuches", "Estudiar", "Discutir con el despertador"],
          correcta: "Estudiar",
          pista: "Se hace con libros… ¡y tú puedes!"
        }
      ]
    }
  ]
};
