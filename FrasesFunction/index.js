
module.exports = async function (context, req) {
  try {
    const frasesPorCategoria = {
      motivacion: [
        { frase: "No sueñes tu vida, vive tu sueño.", autor: "Anonimo" },
        { frase: "El éxito es la suma de pequeños esfuerzos repetidos día a día.", autor: "Robert Collier" },
        { frase: "La mejor manera de predecir el futuro es crearlo.", autor: "Peter Drucker" }
      ],
      amor_propio: [
        { frase: "Ámate lo suficiente como para marcar límites.", autor: "Brené Brown" },
        { frase: "Eres suficiente tal como eres.", autor: "Anonimo" },
        { frase: "Quiérete a ti mismo primero.", autor: "Lucille Ball" }
      ],
      estudio: [
        { frase: "No dejes para mañana lo que puedas aprender hoy.", autor: "Anonimo" },
        { frase: "La educación es el arma más poderosa.", autor: "Nelson Mandela" },
        { frase: "Estudia con disciplina, triunfa con constancia.", autor: "Anonimo" }
      ],
      superacion: [
        { frase: "Caerse está permitido, levantarse es obligatorio.", autor: "Anonimo" },
        { frase: "Los límites solo existen en tu mente.", autor: "Anonimo" },
        { frase: "Si te caes siete veces, levántate ocho.", autor: "Proverbio japonés" }
      ],
      gym: [
        { frase: "El dolor de hoy será la fuerza de mañana.", autor: "Anonimo" },
        { frase: "Más peso, menos excusas.", autor: "Anonimo" },
        { frase: "Hazlo por la versión futura de ti.", autor: "Anonimo" }
      ]
    };

    // Obtener categoría: query string o body JSON
    const categoriaQuery = (req.query && req.query.categoria) || (req.body && req.body.categoria) || 'motivacion';
    const categoria = categoriaQuery.toLowerCase();

    // Seleccionar array válido o fallback
    const lista = frasesPorCategoria[categoria] || frasesPorCategoria['motivacion'];

    // Elegir frase aleatoria
    const seleccion = lista[Math.floor(Math.random() * lista.length)];

    context.res = {
      status: 200,
      headers: { "Content-Type": "application/json" },
      body: {
        categoria,
        frase: seleccion.frase,
        autor: seleccion.autor
      }
    };
  } catch (err) {
    context.log.error(err);
    context.res = {
      status: 500,
      body: { error: 'Error interno en la función' }
    };
  }
};